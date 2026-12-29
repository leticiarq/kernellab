import { freeze } from '../types';
import type { ProcessState, VirtualProcess, EventDraft } from './types';
export const PROCESS_LIMITS = Object.freeze({
  records: 100,
  births: 1000,
  threads: 8,
  actions: 20000,
});
export const stateLabels = [
  'novo',
  'pronto',
  'executando',
  'bloqueado',
  'suspenso',
  'terminado',
] as const;
export const transitions = Object.freeze({
  novo: ['pronto', 'terminado'],
  pronto: ['executando', 'bloqueado', 'suspenso', 'terminado'],
  executando: ['pronto', 'bloqueado', 'suspenso', 'terminado'],
  bloqueado: ['pronto', 'suspenso', 'terminado'],
  suspenso: ['pronto', 'bloqueado', 'terminado'],
  terminado: [],
});
export function initialProcesses(): ProcessState {
  return freeze({
    items: [
      {
        pid: 1,
        ppid: 0,
        name: 'init virtual',
        owner: 'system',
        state: 'bloqueado',
        memoryKiB: 0,
        priority: 0,
        cpuTicks: 0,
        threads: [
          { tid: 1, state: 'bloqueado', cpuTicks: 0, event: 'init-service' },
        ],
        descriptors: null,
        orphaned: false,
      },
    ],
    ready: [],
    running: null,
    nextPid: 2,
    nextTid: 2,
    collected: [],
  });
}
export function reconcile(state: ProcessState) {
  for (const p of state.items) {
    if (
      p.pid === 1 ||
      p.state === 'novo' ||
      p.state === 'terminado' ||
      p.state === 'suspenso'
    )
      continue;
    p.state = p.threads.some((t) => t.state === 'executando')
      ? 'executando'
      : p.threads.some((t) => t.state === 'pronto')
        ? 'pronto'
        : 'bloqueado';
  }
  state.ready = state.ready.filter((pid) =>
    state.items.some(
      (p) => p.pid === pid && p.pid !== 1 && p.state === 'pronto',
    ),
  );
  for (const p of state.items)
    if (p.pid !== 1 && p.state === 'pronto' && !state.ready.includes(p.pid))
      state.ready.push(p.pid);
  state.running =
    state.items.find((p) => p.state === 'executando')?.pid ?? null;
}
export function collect(
  state: ProcessState,
  parent: VirtualProcess,
  child: VirtualProcess,
  events: EventDraft[],
) {
  state.collected.push({
    pid: child.pid,
    ppid: parent.pid,
    code: child.exitCode ?? 0,
    cpuTicks: child.cpuTicks,
  });
  state.items = state.items.filter((p) => p.pid !== child.pid);
  events.push({
    type: 'process.collected',
    pid: child.pid,
    message: `PID ${parent.pid} coletou o status ${child.exitCode ?? 0} do filho ${child.pid}.`,
  });
}

/** Internal snapshots are deeply sealed; skip already-sealed branches during replay. */
export function seal<T>(value: T): T {
  if (value && typeof value === 'object' && !Object.isFrozen(value)) {
    Object.values(value).forEach(seal);
    Object.freeze(value);
  }
  return value;
}
