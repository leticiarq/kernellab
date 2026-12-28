import type { ProcessState, VirtualProcess, EventDraft } from './types';
import { collect } from './state';
export function terminate(
  state: ProcessState,
  p: VirtualProcess,
  code: number,
  events: EventDraft[],
) {
  p.state = 'terminado';
  p.exitCode = code;
  for (const t of p.threads) {
    t.state = 'terminado';
    delete t.event;
    delete t.waitChild;
    delete t.resumeState;
  }
  events.push({
    type: 'process.terminated',
    pid: p.pid,
    message: `PID ${p.pid} terminou com status ${code}; não está executando.`,
  });
  for (const child of state.items.filter((x) => x.ppid === p.pid)) {
    child.ppid = 1;
    if (child.state !== 'terminado') child.orphaned = true;
    events.push({
      type: 'process.reparented',
      pid: child.pid,
      message: `PID ${child.pid} adotado pelo init virtual após término do pai ${p.pid}${child.state === 'terminado' ? ' (status pendente, não órfão vivo)' : ''}.`,
    });
  }
  const parent = state.items.find((x) => x.pid === p.ppid)!;
  let waited = false;
  for (const t of parent.threads)
    if (t.waitChild === p.pid) {
      waited = true;
      delete t.waitChild;
      if (t.state === 'suspenso') t.resumeState = 'pronto';
      else t.state = 'pronto';
      events.push({
        type: 'thread.woken',
        pid: parent.pid,
        tid: t.tid,
        message: `Thread ${t.tid} do pai liberada pela conclusão do filho ${p.pid}.`,
      });
    }
  if (waited) collect(state, parent, p, events);
}
