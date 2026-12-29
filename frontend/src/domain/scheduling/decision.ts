import {
  policyNames,
  type Candidate,
  type Settings,
  type DispatchMemory,
  type Decision,
} from './types';
/** Code-unit order, independent of locale; arrivals are admitted before expired RR reinsertion. */
export const byArrivalId = (a: Candidate, b: Candidate) =>
  a.arrivalTick - b.arrivalTick || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0);
export function decide(
  settings: Settings,
  candidates: readonly Candidate[],
  previous: DispatchMemory,
): Decision {
  const find = (id: string | null) => candidates.find((c) => c.id === id);
  let running = find(previous.running)?.id ?? null;
  let ready = previous.ready.filter(
    (id, i, all) => find(id) && id !== running && all.indexOf(id) === i,
  );
  for (const p of [...candidates].sort(byArrivalId))
    if (p.id !== running && !ready.includes(p.id)) ready.push(p.id);
  const expired =
    settings.policy === 'rr' &&
    running !== null &&
    previous.used >= settings.quantum!;
  if (expired) {
    ready.push(running!);
    running = null;
  }
  const nonpreemptive = ['fcfs', 'sjf', 'priority'].includes(settings.policy);
  if (!running || (!nonpreemptive && settings.policy !== 'rr')) {
    const pool = [...(running ? [running] : []), ...ready].map((id) =>
      find(id)!,
    );
    const rank = (a: Candidate, b: Candidate) =>
      settings.policy === 'sjf'
        ? a.burstTicks - b.burstTicks || byArrivalId(a, b)
        : settings.policy === 'srtf'
          ? a.remaining - b.remaining || byArrivalId(a, b)
          : settings.policy.startsWith('priority')
            ? a.priority - b.priority || byArrivalId(a, b)
            : 0;
    if (settings.policy !== 'rr' && settings.policy !== 'fcfs') pool.sort(rank);
    const chosen = pool[0]?.id ?? null;
    if (running && chosen !== running) ready.push(running);
    running = chosen;
    ready = ready.filter((id) => id !== running);
  }
  const selected = find(running);
  const preempted =
    previous.running && find(previous.running) && previous.running !== running
      ? previous.running
      : null;
  const continuation = running === previous.running && !expired;
  const reason = !selected
    ? 'CPU ociosa: nenhuma tarefa elegível.'
    : `${policyNames[settings.policy]}: ${selected.id} ${continuation ? 'continua' : 'recebe a CPU'}; ${selected.remaining} tick(s) restantes, prioridade ${selected.priority}.${expired ? ' Quantum anterior esgotado; novas chegadas entram antes da reinserção.' : nonpreemptive && continuation ? ' A política não interrompe uma tarefa elegível.' : ''}`;
  return {
    running,
    ready,
    used: running ? (continuation ? previous.used + 1 : 1) : 0,
    reason,
    expired,
    preempted,
  };
}
