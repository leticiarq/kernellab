import { fail, success, type Result } from '../types';
import type { ProcessState } from './types';
import { invariants } from './queries';
import { seal, stateLabels } from './state';
const obj = (v: unknown): v is Record<string, unknown> =>
  !!v && typeof v === 'object' && !Array.isArray(v);
const num = (v: unknown, min = 0, max = Number.MAX_SAFE_INTEGER) =>
  typeof v === 'number' && Number.isSafeInteger(v) && v >= min && v <= max;
export function validateProcesses(raw: unknown): Result<ProcessState> {
  if (
    !obj(raw) ||
    !Array.isArray(raw.items) ||
    !Array.isArray(raw.ready) ||
    !Array.isArray(raw.collected) ||
    !num(raw.nextPid, 2, 1001) ||
    !num(raw.nextTid, 2, 8001) ||
    (raw.running !== null && !num(raw.running, 2, 1000)) ||
    !raw.ready.every((v) => num(v, 2, 1000))
  )
    return fail('PROCESS_STATE', 'Estado do Process Manager inválido.');
  for (const p of raw.items) {
    if (
      !obj(p) ||
      !num(p.pid, 1, 1000) ||
      !num(p.ppid, 0, 1000) ||
      typeof p.name !== 'string' ||
      !p.name.trim() ||
      p.name.length > 40 ||
      typeof p.owner !== 'string' ||
      !p.owner.trim() ||
      p.owner.length > 40 ||
      !num(p.memoryKiB, 0, 1048576) ||
      !num(p.priority, -20, 19) ||
      !num(p.cpuTicks) ||
      !Array.isArray(p.threads) ||
      p.descriptors !== null ||
      typeof p.orphaned !== 'boolean' ||
      !stateLabels.includes(p.state as never) ||
      (p.exitCode !== undefined && !num(p.exitCode, 0, 255))
    )
      return fail('PROCESS_STATE', 'Registro de processo inválido.');
    for (const t of p.threads) {
      if (
        !obj(t) ||
        !num(t.tid, 1, 8000) ||
        !num(t.cpuTicks) ||
        !stateLabels.includes(t.state as never) ||
        (t.event !== undefined &&
          (typeof t.event !== 'string' ||
            !t.event.trim() ||
            t.event.length > 80)) ||
        (t.waitChild !== undefined && !num(t.waitChild, 2, 1000)) ||
        (t.resumeState !== undefined &&
          !['pronto', 'bloqueado'].includes(t.resumeState as string))
      )
        return fail('THREAD_STATE', 'Registro de thread inválido.');
    }
  }
  for (const c of raw.collected)
    if (
      !obj(c) ||
      !num(c.pid, 2, 1000) ||
      !num(c.ppid, 1, 1000) ||
      !num(c.code, 0, 255) ||
      !num(c.cpuTicks)
    )
      return fail('STATUS_STATE', 'Status coletado inválido.');
  const state = raw as unknown as ProcessState;
  const errors = invariants(state);
  if (errors.length) return fail('PROCESS_INVARIANT', errors.join(' '));
  return success(seal(JSON.parse(JSON.stringify(state)) as ProcessState));
}
