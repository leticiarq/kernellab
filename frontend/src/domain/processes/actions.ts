import { parseConfigure } from '../scheduling/configuration';
import { fail, success, type Result } from '../types';
import type { ComputerAction } from './types';
const record = (v: unknown): v is Record<string, unknown> =>
  v !== null && typeof v === 'object' && !Array.isArray(v);
const integer = (v: unknown, min: number, max: number): v is number =>
  typeof v === 'number' && Number.isSafeInteger(v) && v >= min && v <= max;
const label = (v: unknown, max = 40): v is string =>
  typeof v === 'string' &&
  v.trim().length > 0 &&
  v.length <= max &&
  ![...v].some((c) => c.charCodeAt(0) < 32);
export function parseAction(raw: unknown): Result<ComputerAction> {
  if (!record(raw) || typeof raw.type !== 'string')
    return fail('UNKNOWN_ACTION', 'Ação desconhecida.');
  if (raw.type === 'scheduler.configure') return parseConfigure(raw);
  const shapes: Record<string, string[]> = {
    tick: ['type'],
    'process.create': [
      'type',
      'ppid',
      'name',
      'owner',
      'memoryKiB',
      'priority',
      'threads',
    ],
    'process.start': ['type', 'pid'],
    'process.block': [
      'type',
      'pid',
      'event',
      ...(raw.tid === undefined ? [] : ['tid']),
    ],
    'process.wake': ['type', 'pid', 'event'],
    'process.suspend': ['type', 'pid'],
    'process.resume': ['type', 'pid'],
    'process.terminate': ['type', 'pid', 'code'],
    'process.wait': ['type', 'pid', 'child'],
  };
  const fields = Object.hasOwn(shapes, raw.type) ? shapes[raw.type] : undefined;
  if (!fields) return fail('UNKNOWN_ACTION', 'Ação desconhecida.');
  if (Object.keys(raw).sort().join(',') !== fields.sort().join(','))
    return fail('ACTION_FIELDS', 'Campos de ação inválidos.');
  if (raw.type === 'tick') return success({ type: 'tick' });
  if (raw.type === 'process.create') {
    if (
      !integer(raw.ppid, 1, 1000) ||
      !label(raw.name) ||
      !label(raw.owner) ||
      !integer(raw.memoryKiB, 0, 1048576) ||
      !integer(raw.priority, -20, 19) ||
      !integer(raw.threads, 1, 8)
    )
      return fail(
        'CREATE_PARAMS',
        'Use nome/proprietário de 1–40 caracteres, memória 0–1048576 KiB, prioridade -20–19 e 1–8 threads.',
      );
    return success({
      type: 'process.create',
      ppid: raw.ppid,
      name: raw.name.trim(),
      owner: raw.owner.trim(),
      memoryKiB: raw.memoryKiB,
      priority: raw.priority,
      threads: raw.threads,
    });
  }
  if (!integer(raw.pid, 1, 1000)) return fail('PID', 'PID inválido.');
  if (
    raw.type === 'process.block' &&
    (!label(raw.event, 80) ||
      (raw.tid !== undefined && !integer(raw.tid, 1, 8000)))
  )
    return fail('BLOCK_PARAMS', 'Evento ou TID inválido.');
  if (raw.type === 'process.wake' && !label(raw.event, 80))
    return fail('WAKE_PARAMS', 'Informe o evento de despertar.');
  if (raw.type === 'process.terminate' && !integer(raw.code, 0, 255))
    return fail('EXIT_STATUS', 'Status deve ser inteiro entre 0 e 255.');
  if (raw.type === 'process.wait' && !integer(raw.child, 2, 1000))
    return fail('CHILD', 'PID do filho inválido.');
  return success({ ...raw } as ComputerAction);
}
