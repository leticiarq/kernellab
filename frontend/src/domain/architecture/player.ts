import { freeze, fail, success, type Result } from '../types';
import { buildTrace, scenarioIds, scenarios } from './scenarios';
import type {
  Params,
  ScenarioId,
  ExplorerState,
  ExplorerAction,
} from './types';
export const MAX_STEPS = 32;
export function createExplorer(
  scenario: string,
  input: unknown,
): Result<ExplorerState> {
  if (
    !scenarioIds.includes(scenario as ScenarioId) ||
    !input ||
    typeof input !== 'object'
  )
    return fail('INVALID_SCENARIO', 'Cenário ou parâmetros inválidos.');
  const p = input as Partial<Params>;
  if (
    !['available', 'missing', 'denied'].includes(p.condition ?? '') ||
    !['warm', 'cold'].includes(p.cache ?? '') ||
    !Number.isSafeInteger(p.amount) ||
    p.amount! < 1 ||
    p.amount! > 4096
  )
    return fail(
      'INVALID_PARAMS',
      'Use condições conhecidas e quantidade inteira de 1 a 4096.',
    );
  if (p.condition === 'missing' && !scenarios[scenario as ScenarioId].file)
    return fail(
      'INVALID_PARAMS',
      'Arquivo ausente não se aplica a esta operação.',
    );
  if (scenario === 'exit' && p.condition !== 'available')
    return fail(
      'INVALID_PARAMS',
      'Encerramento não modela uma negação normal de _exit.',
    );
  const trace = buildTrace(scenario as ScenarioId, {
    condition: p.condition!,
    cache: p.cache!,
    amount: p.amount!,
  });
  if (trace.steps.length > MAX_STEPS)
    return fail('STEP_LIMIT', 'Trace acima do limite de passos.');
  return success(
    freeze({ trace, cursor: -1, status: 'paused', speed: 1000, history: [] }),
  );
}
export const currentStep = (state: ExplorerState) =>
  state.trace.steps[state.cursor] ?? null;
export function transition(
  state: ExplorerState,
  action: ExplorerAction,
): ExplorerState {
  switch (action.type) {
    case 'configure': {
      const result = createExplorer(action.scenario, action.params);
      return result.ok
        ? freeze({ ...result.value, speed: state.speed })
        : state;
    }
    case 'reset': {
      const result = createExplorer(state.trace.scenario, state.trace.params);
      return result.ok
        ? freeze({ ...result.value, speed: state.speed })
        : state;
    }
    case 'pause':
      return state.status === 'playing'
        ? freeze({ ...state, status: 'paused' })
        : state;
    case 'play':
      return state.status === 'complete'
        ? state
        : freeze({ ...state, status: 'playing' });
    case 'speed':
      return [500, 1000, 2000].includes(action.value)
        ? freeze({ ...state, speed: action.value })
        : state;
    case 'back': {
      const previous = state.history.at(-1);
      return previous
        ? freeze({
            ...state,
            cursor: previous.cursor,
            status: 'paused',
            history: state.history.slice(0, -1),
          })
        : state;
    }
    case 'advance':
      if (state.status !== 'playing') return state;
      return forward(state, true);
    case 'step':
      return forward(state, false);
    default:
      return state;
  }
}
function forward(state: ExplorerState, playing: boolean): ExplorerState {
  if (
    state.cursor >= state.trace.steps.length - 1 ||
    state.history.length >= MAX_STEPS
  )
    return state;
  const cursor = state.cursor + 1;
  return freeze({
    ...state,
    cursor,
    status:
      cursor === state.trace.steps.length - 1
        ? 'complete'
        : playing
          ? 'playing'
          : 'paused',
    history: [...state.history, { cursor: state.cursor }],
  });
}
