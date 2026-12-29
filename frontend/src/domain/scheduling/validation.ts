import { fail, success, type Result } from '../types';
import {
  policies,
  type Settings,
  type Task,
  type ScheduleConfig,
} from './types';
export const SCHEDULING_LIMITS = Object.freeze({ tasks: 100, ticks: 10000 });
export const record = (v: unknown): v is Record<string, unknown> =>
  !!v && typeof v === 'object' && !Array.isArray(v);
export const integer = (v: unknown, min: number, max: number): v is number =>
  typeof v === 'number' && Number.isSafeInteger(v) && v >= min && v <= max;
export function validateSettings(raw: unknown): Result<Settings> {
  if (
    !record(raw) ||
    Object.keys(raw).some((k) => !['policy', 'quantum'].includes(k)) ||
    !policies.includes(raw.policy as never)
  )
    return fail('POLICY', 'Escolha uma das seis políticas disponíveis.');
  if (
    raw.policy === 'rr'
      ? !integer(raw.quantum, 1, 10000)
      : raw.quantum !== undefined
  )
    return fail(
      'QUANTUM',
      'Round Robin exige quantum inteiro de 1 a 10000; outras políticas não usam quantum.',
    );
  return success({
    policy: raw.policy as Settings['policy'],
    ...(raw.policy === 'rr' ? { quantum: raw.quantum as number } : {}),
  });
}
export function validateConfig(raw: unknown): Result<ScheduleConfig> {
  if (
    !record(raw) ||
    Object.keys(raw).some(
      (k) => !['tasks', 'policy', 'quantum', 'maxTicks'].includes(k),
    ) ||
    !Array.isArray(raw.tasks) ||
    raw.tasks.length < 1 ||
    raw.tasks.length > 100
  )
    return fail(
      'WORKLOAD',
      'Informe de 1 a 100 tarefas; configurações extras não são suportadas.',
    );
  const settings = validateSettings({
    policy: raw.policy,
    ...(raw.quantum === undefined ? {} : { quantum: raw.quantum }),
  });
  if (!settings.ok) return settings;
  const maxTicks = raw.maxTicks === undefined ? 10000 : raw.maxTicks;
  if (!integer(maxTicks, 1, 10000))
    return fail('TICKS', 'Limite de ticks deve ser inteiro de 1 a 10000.');
  const tasks: Task[] = [];
  const ids = new Set<string>();
  for (const p of raw.tasks) {
    if (
      !record(p) ||
      Object.keys(p).sort().join(',') !==
        'arrivalTick,burstTicks,id,priority' ||
      typeof p.id !== 'string' ||
      !/^[a-zA-Z0-9_-]{1,32}$/.test(p.id) ||
      ids.has(p.id) ||
      !integer(p.arrivalTick, 0, 9999) ||
      !integer(p.burstTicks, 1, 10000) ||
      !integer(p.priority, -20, 19)
    )
      return fail(
        'TASK',
        'IDs únicos de 1–32 caracteres ASCII (letras, números, _ ou -), chegada 0–9999, burst 1–10000 e prioridade -20–19, todos inteiros.',
      );
    ids.add(p.id);
    tasks.push({
      id: p.id,
      arrivalTick: p.arrivalTick,
      burstTicks: p.burstTicks,
      priority: p.priority,
    });
  }
  return success({ ...settings.value, tasks, maxTicks });
}
