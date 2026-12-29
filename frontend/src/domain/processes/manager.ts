import { validateProcesses } from './validation';
import { parseAction } from './actions';
import { fail, success, type Result } from '../types';
import {
  PROCESS_LIMITS,
  initialProcesses,
  reconcile,
  collect,
  seal,
} from './state';
import { invariants } from './queries';
import { terminate } from './lifecycle';
import { provisionalFIFO } from './scheduler';
import type {
  ComputerAction,
  ProcessState,
  EventDraft,
  SchedulingPolicy,
  VirtualThread,
} from './types';
export function processStep(
  previous: ProcessState,
  action: ComputerAction,
  policy: SchedulingPolicy = provisionalFIFO,
): Result<{ state: ProcessState; events: EventDraft[] }> {
  if (action.type === 'scheduler.configure')
    return fail(
      'COMPOSITION_ONLY',
      'Configure o scheduler pela composição do computador.',
    );
  const state: ProcessState = {
    ...previous,
    items: previous.items.map((p) => ({
      ...p,
      threads: p.threads.map((t) => ({ ...t })),
    })),
    ready: [...previous.ready],
    collected: [...previous.collected],
  };
  const events: EventDraft[] = [];
  const emit = (type: string, pid: number, message: string, tid?: number) =>
    events.push({ type, pid, message, ...(tid === undefined ? {} : { tid }) });
  if (action.type === 'process.create') {
    const parent = state.items.find((p) => p.pid === action.ppid);
    if (!parent || parent.state === 'terminado')
      return fail('PARENT', 'O pai precisa existir e estar vivo.');
    if (
      state.items.length >= PROCESS_LIMITS.records ||
      state.nextPid > PROCESS_LIMITS.births
    )
      return fail(
        'PROCESS_LIMIT',
        'Limite de registros (100) ou nascimentos (1000 incluindo init) atingido. Colete status ou reinicie explicitamente.',
      );
    const pid = state.nextPid++;
    const threads = Array.from({ length: action.threads }, () => ({
      tid: state.nextTid++,
      state: 'novo' as const,
      cpuTicks: 0,
    }));
    state.items.push({
      pid,
      ppid: action.ppid,
      name: action.name,
      owner: action.owner,
      state: 'novo',
      memoryKiB: action.memoryKiB,
      priority: action.priority,
      cpuTicks: 0,
      threads,
      descriptors: null,
      orphaned: false,
    });
    emit(
      'process.created',
      pid,
      `PID ${pid} criado, pai ${action.ppid}; memória é demanda, sem alocação física.`,
    );
  } else if (action.type === 'tick') {
    const pid = policy.select(previous);
    if (pid === null) {
      events.push({
        type: 'cpu.idle',
        message: 'CPU ociosa: nenhum processo elegível.',
      });
    } else {
      const p = state.items.find((p) => p.pid === pid);
      if (!p || pid === 1 || !['pronto', 'executando'].includes(p.state))
        return fail('SCHEDULER', 'A política escolheu um processo inelegível.');
      const thread =
        p.threads.find((t) => t.state === 'executando') ??
        p.threads.find((t) => t.state === 'pronto');
      if (!thread) return fail('SCHEDULER_THREAD', 'Nenhuma thread elegível.');
      const previousRunner = state.items.find(
        (item) => item.state === 'executando' && item.pid !== pid,
      );
      if (previousRunner) {
        previousRunner.state = 'pronto';
        previousRunner.threads.forEach((t) => {
          if (t.state === 'executando') t.state = 'pronto';
        });
        emit(
          'cpu.preempted',
          previousRunner.pid,
          `PID ${previousRunner.pid} devolveu a CPU e permanece pronto.`,
        );
      }
      p.state = 'executando';
      thread.state = 'executando';
      p.cpuTicks++;
      thread.cpuTicks++;
      emit(
        'cpu.executed',
        pid,
        `PID ${pid} / TID ${thread.tid} consumiu um tick lógico de CPU.`,
        thread.tid,
      );
    }
  } else {
    const p = state.items.find((p) => p.pid === action.pid);
    if (!p)
      return fail('NOT_FOUND', 'Processo não encontrado (talvez já coletado).');
    if (p.pid === 1 && action.type !== 'process.wait')
      return fail(
        'INIT_PROTECTED',
        'Init virtual é protegido e só coleta filhos terminados.',
      );
    if (p.state === 'terminado')
      return fail(
        'TERMINATED',
        'Processo terminado não volta a executar; o pai pode coletar seu status.',
      );
    const caller = (): VirtualThread | undefined =>
      p.threads.find((t) => t.state === 'executando') ??
      p.threads.find((t) => t.state === 'pronto');
    switch (action.type) {
      case 'process.start':
        if (p.state !== 'novo')
          return fail('TRANSITION', 'Somente novo pode ser iniciado.');
        p.state = 'pronto';
        p.threads.forEach((t) => {
          t.state = 'pronto';
        });
        emit('process.started', p.pid, `PID ${p.pid} admitido na fila pronta.`);
        break;
      case 'process.block': {
        if (!['pronto', 'executando'].includes(p.state))
          return fail(
            'TRANSITION',
            'Bloqueio requer thread pronta ou executando.',
          );
        const t =
          action.tid === undefined
            ? caller()
            : p.threads.find((t) => t.tid === action.tid);
        if (!t || !['pronto', 'executando'].includes(t.state))
          return fail(
            'THREAD_STATE',
            'TID não pertence ao processo ou não está elegível.',
          );
        t.state = 'bloqueado';
        t.event = action.event;
        emit(
          'thread.blocked',
          p.pid,
          `TID ${t.tid} aguarda evento: ${action.event}.`,
          t.tid,
        );
        break;
      }
      case 'process.wake': {
        const matches = p.threads.filter(
          (t) =>
            (t.state === 'bloqueado' ||
              (t.state === 'suspenso' && t.resumeState === 'bloqueado')) &&
            t.event === action.event &&
            !t.waitChild,
        );
        if (!matches.length)
          return fail('EVENT', 'Nenhuma thread aguarda esse evento externo.');
        for (const t of matches) {
          delete t.event;
          if (t.state === 'suspenso') t.resumeState = 'pronto';
          else t.state = 'pronto';
          emit(
            'thread.woken',
            p.pid,
            `Evento ${action.event} liberou TID ${t.tid}${p.state === 'suspenso' ? ', ainda sob suspensão do processo' : ''}.`,
            t.tid,
          );
        }
        break;
      }
      case 'process.suspend':
        if (!['pronto', 'executando', 'bloqueado'].includes(p.state))
          return fail(
            'TRANSITION',
            'Suspensão requer processo admitido e não suspenso.',
          );
        for (const t of p.threads) {
          t.resumeState = t.state === 'bloqueado' ? 'bloqueado' : 'pronto';
          t.state = 'suspenso';
        }
        p.state = 'suspenso';
        emit(
          'process.suspended',
          p.pid,
          `PID ${p.pid} suspenso; causas de bloqueio preservadas.`,
        );
        break;
      case 'process.resume':
        if (p.state !== 'suspenso')
          return fail('TRANSITION', 'Somente suspenso pode retomar.');
        for (const t of p.threads) {
          t.state = t.resumeState ?? 'pronto';
          delete t.resumeState;
        }
        p.state = 'bloqueado';
        emit(
          'process.resumed',
          p.pid,
          `PID ${p.pid} retomado conforme estados salvos das threads.`,
        );
        break;
      case 'process.terminate':
        terminate(state, p, action.code, events);
        break;
      case 'process.wait': {
        const child = state.items.find(
          (c) => c.pid === action.child && c.ppid === p.pid,
        );
        if (!child)
          return fail(
            'NOT_CHILD',
            'Só o pai atual pode esperar/coletar esse filho.',
          );
        if (p.pid !== 1 && !['pronto', 'executando'].includes(p.state))
          return fail(
            'TRANSITION',
            'O pai deve ter uma thread elegível para chamar wait.',
          );
        if (p.threads.some((t) => t.waitChild === child.pid))
          return fail(
            'WAIT_PENDING',
            'Já existe uma thread esperando esse filho neste modelo.',
          );
        if (child.state === 'terminado') {
          collect(state, p, child, events);
          break;
        }
        if (p.pid === 1)
          return fail(
            'INIT_WAIT',
            'Init só coleta filhos já terminados neste modelo.',
          );
        const t = caller();
        if (!t) return fail('WAIT_THREAD', 'Sem thread disponível.');
        t.state = 'bloqueado';
        t.waitChild = child.pid;
        emit(
          'process.waiting',
          p.pid,
          `TID ${t.tid} do pai aguarda o filho ${child.pid}.`,
          t.tid,
        );
        break;
      }
    }
  }
  reconcile(state);
  const errors = invariants(state);
  return errors.length
    ? fail('INVARIANT', errors.join(' '))
    : success(seal({ state, events }));
}
export const processManager: import('../subsystems').Subsystem<
  ProcessState,
  ComputerAction
> = {
  name: 'processes',
  version: 1,
  initialize: () => success(initialProcesses()),
  validate: validateProcesses,
  step: (state, action) => {
    const valid = validateProcesses(state);
    if (!valid.ok) return valid;
    const parsed = parseAction(action);
    if (!parsed.ok) return parsed;
    const result = processStep(valid.value, parsed.value);
    return result.ok ? success(result.value.state) : result;
  },
};
