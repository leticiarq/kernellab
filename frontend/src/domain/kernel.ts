import {
  type Action,
  type Config,
  type Snapshot,
  type Result,
  fail,
  success,
  freeze,
} from './types';
export const LIMITS = Object.freeze({
  maxTicks: 10000,
  eventLimit: 1000,
  importBytes: 1048576,
});
const record = (value: unknown): value is Record<string, unknown> =>
  value !== null && typeof value === 'object' && !Array.isArray(value);
const integer = (value: unknown, max: number): value is number =>
  typeof value === 'number' &&
  Number.isSafeInteger(value) &&
  value >= 1 &&
  value <= max;
export function initialize(input: unknown): Result<Snapshot> {
  if (
    !record(input) ||
    Object.keys(input).sort().join(',') !== 'eventLimit,id,maxTicks' ||
    typeof input.id !== 'string' ||
    !/^[a-zA-Z0-9_-]{1,64}$/.test(input.id) ||
    !integer(input.maxTicks, LIMITS.maxTicks) ||
    !integer(input.eventLimit, LIMITS.eventLimit)
  )
    return fail(
      'INVALID_CONFIG',
      'Configuração inválida ou acima dos limites.',
    );
  return success(
    freeze({
      config: {
        id: input.id,
        maxTicks: input.maxTicks,
        eventLimit: input.eventLimit,
      },
      clock: 0,
      events: [],
    }),
  );
}
function at(config: Config, clock: number): Snapshot {
  const events = Array.from(
    { length: Math.min(clock, config.eventLimit) },
    (_, index) => {
      const sequence = Math.max(1, clock - config.eventLimit + 1) + index;
      return {
        id: `${config.id}:${sequence}`,
        sequence,
        clock: sequence,
        type: 'clock.advanced' as const,
      };
    },
  );
  return freeze({ config: { ...config }, clock, events });
}
export function validateSnapshot(input: unknown): Result<Snapshot> {
  if (!record(input)) return fail('INVALID_STATE', 'Estado inválido.');
  const base = initialize(input.config);
  if (!base.ok) return base;
  if (
    typeof input.clock !== 'number' ||
    !Number.isSafeInteger(input.clock) ||
    input.clock < 0 ||
    input.clock > base.value.config.maxTicks
  )
    return fail('INVALID_STATE', 'Relógio inválido.');
  const canonical = at(base.value.config, input.clock);
  if (
    !Array.isArray(input.events) ||
    input.events.length !== canonical.events.length ||
    Array.from(input.events).some((event: unknown, index: number) => {
      if (!record(event)) return true;
      const expected = canonical.events[index];
      return (
        event.id !== expected.id ||
        event.sequence !== expected.sequence ||
        event.clock !== expected.clock ||
        event.type !== expected.type ||
        Object.keys(event).length !== 4
      );
    })
  )
    return fail('INVALID_STATE', 'Linha do tempo inconsistente.');
  return success(canonical);
}
export function step(state: Snapshot, action: Action): Result<Snapshot> {
  const valid = validateSnapshot(state);
  if (!valid.ok) return valid;
  if (
    !record(action) ||
    action.type !== 'tick' ||
    Object.keys(action).length !== 1
  )
    return fail(
      'UNKNOWN_ACTION',
      'Ação desconhecida. Apenas tick está implementado.',
    );
  if (state.clock >= state.config.maxTicks)
    return fail('TICK_LIMIT', 'Limite de passos atingido. Reinicie a sessão.');
  return success(at(valid.value.config, valid.value.clock + 1));
}
export function replay(
  config: Config,
  actions: readonly Action[],
): Result<Snapshot> {
  const initial = initialize(config);
  if (!initial.ok) return initial;
  if (!Array.isArray(actions))
    return fail('UNKNOWN_ACTION', 'Lista de ações inválida.');
  if (actions.length > initial.value.config.maxTicks)
    return fail('TICK_LIMIT', 'Replay acima do limite.');
  for (const action of actions) {
    if (
      !record(action) ||
      action.type !== 'tick' ||
      Object.keys(action).length !== 1
    )
      return fail('UNKNOWN_ACTION', 'Ação desconhecida no replay.');
  }
  // In v1 all actions are identical ticks: reconstruct the final retained window once.
  return success(at(initial.value.config, actions.length));
}
export const inspect = (state: Snapshot) => ({
  clock: state.clock,
  retained: state.events.length,
  dropped: state.clock - state.events.length,
});
