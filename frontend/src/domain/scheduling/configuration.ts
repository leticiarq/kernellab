import { fail, success, type Result } from '../types';
import { record, integer, validateSettings } from './validation';
import type { Settings } from './types';
export interface ConfigureScheduler {
  type: 'scheduler.configure';
  settings: Settings;
  defaultBurstTicks: number;
  bursts: { pid: number; burstTicks: number }[];
}
export function parseConfigure(raw: unknown): Result<ConfigureScheduler> {
  if (
    !record(raw) ||
    Object.keys(raw).sort().join(',') !==
      'bursts,defaultBurstTicks,settings,type' ||
    raw.type !== 'scheduler.configure' ||
    !integer(raw.defaultBurstTicks, 1, 10000) ||
    !Array.isArray(raw.bursts) ||
    raw.bursts.length > 99
  )
    return fail(
      'SCHEDULER_CONFIG',
      'Configuração do scheduler inválida; burst padrão inteiro de 1 a 10000.',
    );
  const settings = validateSettings(raw.settings);
  if (!settings.ok) return settings;
  const bursts: ConfigureScheduler['bursts'] = [],
    ids = new Set<number>();
  for (const b of raw.bursts) {
    if (
      !record(b) ||
      Object.keys(b).sort().join(',') !== 'burstTicks,pid' ||
      !integer(b.pid, 2, 1000) ||
      !integer(b.burstTicks, 1, 10000) ||
      ids.has(b.pid)
    )
      return fail(
        'BURST',
        'Orçamentos exigem PIDs únicos e bursts inteiros positivos.',
      );
    ids.add(b.pid);
    bursts.push({ pid: b.pid, burstTicks: b.burstTicks });
  }
  return success({
    type: 'scheduler.configure',
    settings: settings.value,
    defaultBurstTicks: raw.defaultBurstTicks,
    bursts,
  });
}
