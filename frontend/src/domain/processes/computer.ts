import {
  configureIntegrated,
  integratedTick,
  syncEligibility,
} from '../scheduling/integrated';
import {
  COMPUTER_IMPORT_BYTES,
  utf8Bytes,
  serializeComputer,
} from './serialization';
import { initialize, step as clockStep } from '../kernel';
import { fail, success, type Result } from '../types';
import type {
  ComputerState,
  ComputerConfig,
  ComputerAction,
  SchedulingPolicy,
} from './types';
import { initialProcesses, PROCESS_LIMITS, seal } from './state';
import { parseAction } from './actions';
import { processStep } from './manager';
import { provisionalFIFO } from './scheduler';
export function initializeComputer(
  config: ComputerConfig,
): Result<ComputerState> {
  const kernel = initialize(config);
  return kernel.ok
    ? success(
        seal({
          kernel: kernel.value,
          processes: initialProcesses(),
          events: [],
          nextEvent: 1,
          journal: [],
          journalBytes: utf8Bytes(serializeComputer(kernel.value.config, [])),
        }),
      )
    : kernel;
}
export function stepComputer(
  state: ComputerState,
  input: unknown,
  policy: SchedulingPolicy = provisionalFIFO,
): Result<ComputerState> {
  const action = parseAction(input);
  if (!action.ok) return action;
  if (state.journal.length >= PROCESS_LIMITS.actions)
    return fail('ACTION_LIMIT', 'Limite de 20000 ações por sessão atingido.');
  const journalBytes =
    state.journalBytes +
    utf8Bytes(JSON.stringify(action.value)) +
    (state.journal.length ? 1 : 0);
  if (journalBytes > COMPUTER_IMPORT_BYTES)
    return fail(
      'JOURNAL_SIZE',
      'Journal chegou ao limite de 1 MiB; exporte ou reinicie a sessão.',
    );
  const kernel =
    action.value.type === 'tick'
      ? clockStep(state.kernel, { type: 'tick' })
      : success(state.kernel);
  if (!kernel.ok) return kernel;
  let scheduling = state.scheduling;
  let processes;
  if (action.value.type === 'scheduler.configure') {
    const configured = configureIntegrated(state, action.value);
    if (!configured.ok) return configured;
    scheduling = configured.value;
    processes = success({
      state: state.processes,
      events: [
        {
          type: 'scheduler.configured',
          message:
            'Scheduler configurado; novos orçamentos adicionais, sem alterar estados ou CPU acumulada.',
        },
      ],
    });
  } else if (scheduling && action.value.type === 'tick') {
    const scheduled = integratedTick(state);
    if (!scheduled.ok) return scheduled;
    scheduling = scheduled.value.scheduling;
    processes = success({
      state: scheduled.value.state,
      events: scheduled.value.events,
    });
  } else processes = processStep(state.processes, action.value, policy);
  if (!processes.ok) return processes;
  if (
    scheduling &&
    action.value.type !== 'tick' &&
    action.value.type !== 'scheduler.configure'
  )
    scheduling = syncEligibility(scheduling, processes.value.state);
  const drafts =
    action.value.type === 'tick'
      ? [
          {
            type: 'clock.advanced',
            message: `Relógio avançou para ${kernel.value.clock}.`,
          },
          ...processes.value.events,
        ]
      : processes.value.events;
  let sequence = state.nextEvent;
  const appended = drafts.map((d) => ({
    ...d,
    id: `${state.kernel.config.id}:process:${sequence}`,
    sequence: sequence++,
    clock: kernel.value.clock,
    source: 'virtual-computer' as const,
  }));
  return success(
    seal({
      kernel: kernel.value,
      processes: processes.value.state,
      events: [...state.events, ...appended].slice(
        -state.kernel.config.eventLimit,
      ),
      nextEvent: sequence,
      journal: [...state.journal, action.value],
      journalBytes,
      ...(scheduling ? { scheduling } : {}),
    }),
  );
}
export function replayComputer(
  config: ComputerConfig,
  actions: readonly ComputerAction[],
): Result<ComputerState> {
  let result = initializeComputer(config);
  if (!result.ok) return result;
  if (!Array.isArray(actions) || actions.length > PROCESS_LIMITS.actions)
    return fail('REPLAY_LIMIT', 'Lista de ações inválida.');
  for (const action of actions) {
    result = stepComputer(result.value, action);
    if (!result.ok) return result;
  }
  return result;
}
