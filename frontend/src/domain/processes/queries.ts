import type { ProcessState, VirtualProcess } from './types';
import { stateLabels, PROCESS_LIMITS } from './state';
export const isZombie = (p: VirtualProcess) => p.state === 'terminado';
export const isOrphan = (p: VirtualProcess) =>
  p.orphaned && p.state !== 'terminado';
export function invariants(state: ProcessState): string[] {
  const errors: string[] = [];
  const byId = new Map(state.items.map((p) => [p.pid, p]));
  const ids = state.items.map((p) => p.pid);
  const tids = state.items.flatMap((p) => p.threads.map((t) => t.tid));
  if (new Set(ids).size !== ids.length || new Set(tids).size !== tids.length)
    errors.push('Identificadores duplicados.');
  if (
    !state.items.some(
      (p) => p.pid === 1 && p.ppid === 0 && p.state === 'bloqueado',
    )
  )
    errors.push('Init inválido.');
  if (
    state.items.length > PROCESS_LIMITS.records ||
    state.nextPid > PROCESS_LIMITS.births + 1
  )
    errors.push('Limite excedido.');
  if (
    state.items.filter((p) => p.state === 'executando').length > 1 ||
    state.items
      .flatMap((p) => p.threads)
      .filter((t) => t.state === 'executando').length > 1
  )
    errors.push('CPU única violada.');
  const historical = state.collected.map((c) => c.pid);
  if (
    new Set([...ids, ...historical]).size !== ids.length + historical.length ||
    historical.some((pid) => pid >= state.nextPid)
  )
    errors.push('Status ou PID reutilizado.');
  if (
    new Set(state.ready).size !== state.ready.length ||
    state.ready.some(
      (id) =>
        !state.items.some(
          (p) => p.pid === id && p.state === 'pronto' && id !== 1,
        ),
    )
  )
    errors.push('Fila inválida.');
  for (const p of state.items) {
    if (
      !stateLabels.includes(p.state) ||
      p.pid >= state.nextPid ||
      p.threads.length < 1 ||
      p.threads.length > PROCESS_LIMITS.threads ||
      p.cpuTicks !== p.threads.reduce((sum, t) => sum + t.cpuTicks, 0)
    )
      errors.push('Processo ou contador inválido.');
    if (p.pid !== 1) {
      const parent = byId.get(p.ppid);
      if (!parent || parent.state === 'terminado')
        errors.push('PPID inválido.');
    }
    const seen = new Set<number>();
    let current: VirtualProcess | undefined = p;
    while (current && current.pid !== 1) {
      if (seen.has(current.pid)) {
        errors.push('Árvore cíclica.');
        break;
      }
      seen.add(current.pid);
      current = byId.get(current.ppid);
    }
    if (
      p.state === 'executando' &&
      p.threads.filter((t) => t.state === 'executando').length !== 1
    )
      errors.push('Thread executando inconsistente.');
    if (p.state === 'pronto' && !state.ready.includes(p.pid))
      errors.push('Processo pronto fora da fila.');
    const aggregate = p.threads.some((t) => t.state === 'executando')
      ? 'executando'
      : p.threads.some((t) => t.state === 'pronto')
        ? 'pronto'
        : 'bloqueado';
    if (
      ['pronto', 'executando', 'bloqueado'].includes(p.state) &&
      (aggregate !== p.state ||
        p.threads.some(
          (t) => !['pronto', 'executando', 'bloqueado'].includes(t.state),
        ))
    )
      errors.push('Estado agregado inconsistente.');
    if (p.state === 'novo' && p.threads.some((t) => t.state !== 'novo'))
      errors.push('Admissão inconsistente.');
    if ((p.state === 'terminado') !== (p.exitCode !== undefined))
      errors.push('Status de saída inconsistente.');
    for (const t of p.threads) {
      if (
        !stateLabels.includes(t.state) ||
        t.tid >= state.nextTid ||
        !Number.isSafeInteger(t.cpuTicks) ||
        t.cpuTicks < 0
      )
        errors.push('Thread inválida.');
      if (t.state === 'executando' && p.state !== 'executando')
        errors.push('Thread sem CPU do processo.');
      if (
        t.waitChild &&
        (!state.items.some(
          (c) =>
            c.pid === t.waitChild &&
            c.ppid === p.pid &&
            c.state !== 'terminado',
        ) ||
          t.event)
      )
        errors.push('Espera de filho inválida.');
      const waiting =
        t.state === 'bloqueado' ||
        (t.state === 'suspenso' && t.resumeState === 'bloqueado');
      if (!waiting && (t.event || t.waitChild))
        errors.push('Espera fora do bloqueio.');
      if (t.state !== 'suspenso' && t.resumeState)
        errors.push('Retomada fora de suspensão.');
      if (waiting && !t.event && !t.waitChild)
        errors.push('Bloqueio sem causa.');
      if (p.state === 'suspenso' && (t.state !== 'suspenso' || !t.resumeState))
        errors.push('Suspensão inconsistente.');
      if (p.state === 'terminado' && t.state !== 'terminado')
        errors.push('Término inconsistente.');
    }
  }
  const running =
    state.items.find((p) => p.state === 'executando')?.pid ?? null;
  if (running !== state.running) errors.push('CPU inconsistente.');
  return errors;
}
export function diagnostics(state: ProcessState): string {
  const running = state.items.find((p) => p.pid === state.running);
  if (running && state.ready.length && running.cpuTicks >= 2)
    return `PID ${running.pid} mantém a CPU e há ${state.ready.length} processo(s) pronto(s). A política FIFO não preemptiva não alterna automaticamente; prioridade é apenas metadado.`;
  if (
    !running &&
    state.items.some((p) => p.pid !== 1 && p.state === 'bloqueado')
  )
    return 'Há processos bloqueados: verifique o evento ou o filho aguardado. Bloqueio não implica consumo de CPU.';
  if (state.items.some(isZombie))
    return 'Há status pendentes de coleta. Zumbis retêm registros, mas não executam nem consomem ticks de CPU.';
  return 'Avance ticks e observe estados, CPU e eventos; nenhuma medição do hospedeiro é realizada.';
}
