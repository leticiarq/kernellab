import { fail, success, type Result } from '../types';
import type {
  ComputerState,
  ProcessState,
  EventDraft,
} from '../processes/types';
import { processStep } from '../processes/manager';
import { seal } from '../types';
import { decide } from './decision';
import type { ConfigureScheduler } from './configuration';
import type { Settings, DispatchMemory, Tick, Candidate } from './types';
interface Budget {
  pid: number;
  burstTicks: number;
  remaining: number;
  arrivalTick: number | null;
}
export interface IntegratedSchedule {
  settings: Settings;
  defaultBurstTicks: number;
  budgets: Budget[];
  memory: DispatchMemory;
  trace: Tick[];
  epochStart: number;
}
export function configureIntegrated(
  state: ComputerState,
  action: ConfigureScheduler,
): Result<IntegratedSchedule> {
  if (
    action.bursts.some(
      (b) =>
        !state.processes.items.some(
          (p) => p.pid === b.pid && p.state !== 'terminado',
        ),
    )
  )
    return fail(
      'BURST_PID',
      'Só configure orçamentos de processos vivos existentes.',
    );
  return success(
    seal({
      settings: action.settings,
      defaultBurstTicks: action.defaultBurstTicks,
      budgets: state.processes.items
        .filter((p) => p.pid !== 1 && p.state !== 'terminado')
        .map((p) => {
          const n =
            action.bursts.find((b) => b.pid === p.pid)?.burstTicks ??
            action.defaultBurstTicks;
          return { pid: p.pid, burstTicks: n, remaining: n, arrivalTick: null };
        }),
      memory: { running: null, ready: [], used: 0 },
      trace: [],
      epochStart: state.kernel.clock,
    }),
  );
}
export function integratedTick(state: ComputerState): Result<{
  state: ProcessState;
  events: EventDraft[];
  scheduling: IntegratedSchedule;
}> {
  const old = state.scheduling!;
  const budgets = old.budgets
    .filter((b) =>
      state.processes.items.some(
        (p) => p.pid === b.pid && p.state !== 'terminado',
      ),
    )
    .map((b) => ({ ...b }));
  for (const p of state.processes.items.filter(
    (p) => p.pid !== 1 && p.state !== 'terminado',
  ))
    if (!budgets.some((b) => b.pid === p.pid))
      budgets.push({
        pid: p.pid,
        burstTicks: old.defaultBurstTicks,
        remaining: old.defaultBurstTicks,
        arrivalTick: null,
      });
  const candidates: Candidate[] = [];
  for (const p of state.processes.items) {
    const b = budgets.find((b) => b.pid === p.pid);
    if (b && b.remaining > 0 && ['pronto', 'executando'].includes(p.state)) {
      b.arrivalTick ??= state.kernel.clock;
      candidates.push({
        id: `P${p.pid}`,
        arrivalTick: b.arrivalTick,
        burstTicks: b.remaining,
        remaining: b.remaining,
        priority: p.priority,
      });
    }
  }
  const running =
    state.processes.running === null ? null : `P${state.processes.running}`;
  const decision = decide(old.settings, candidates, {
    ...old.memory,
    running,
    used: running === old.memory.running ? old.memory.used : 0,
  });
  const pid =
    decision.running === null ? null : Number(decision.running.slice(1));
  let result = processStep(
    state.processes,
    { type: 'tick' },
    { id: old.settings.policy, select: () => pid },
  );
  if (!result.ok) return result;
  const events: EventDraft[] = [
    { type: 'scheduler.selected', message: decision.reason },
    ...result.value.events,
  ];
  const b = budgets.find((b) => b.pid === pid);
  if (b) {
    b.remaining--;
    if (b.remaining === 0) {
      const ended = processStep(result.value.state, {
        type: 'process.terminate',
        pid: b.pid,
        code: 0,
      });
      if (!ended.ok) return ended;
      events.push(
        {
          type: 'scheduler.completed',
          pid: b.pid,
          message: `PID ${b.pid} concluiu o orçamento adicional de ${b.burstTicks} ticks; término simulado.`,
        },
        ...ended.value.events,
      );
      result = ended;
    }
  }
  const memory = {
    running: b?.remaining === 0 ? null : decision.running,
    ready: decision.ready,
    used: b?.remaining === 0 ? 0 : decision.used,
  };
  const tick: Tick = {
    start: state.kernel.clock,
    end: state.kernel.clock + 1,
    running: decision.running,
    ready: decision.ready,
    arrivals: candidates
      .filter((c) => c.arrivalTick === state.kernel.clock)
      .map((c) => c.id),
    reason: decision.reason,
  };
  return success(
    seal({
      state: result.value.state,
      events,
      scheduling: {
        ...old,
        budgets,
        memory,
        trace: [...old.trace, tick].slice(-200),
      },
    }),
  );
}
/** Remove ineligible entries on every action, so block/resume between ticks still requeues correctly. */
export function syncEligibility(
  schedule: IntegratedSchedule,
  processes: ProcessState,
): IntegratedSchedule {
  const eligible = new Set(
    processes.items.filter((p) => p.state === 'pronto').map((p) => `P${p.pid}`),
  );
  const running = processes.running === null ? null : `P${processes.running}`;
  return {
    ...schedule,
    memory: {
      running,
      used: running === schedule.memory.running ? schedule.memory.used : 0,
      ready: schedule.memory.ready.filter((id) => eligible.has(id)),
    },
  };
}
