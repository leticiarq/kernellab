import { fail, success, type Result } from '../types';
import { seal } from '../types';
import { validateConfig, validateSettings } from './validation';
import { decide, byArrivalId } from './decision';
import type {
  ScheduleRun,
  ScheduleEvent,
  ScheduleView,
  TaskMetrics,
  DispatchMemory,
  Slice,
} from './types';
export function simulate(raw: unknown): Result<ScheduleRun> {
  const valid = validateConfig(raw);
  if (!valid.ok) return valid;
  const config = valid.value;
  const remaining = config.tasks.map((t) => ({
    ...t,
    remaining: t.burstTicks,
  }));
  let memory: DispatchMemory = { running: null, ready: [], used: 0 };
  const ticks: ScheduleRun['ticks'] = [],
    events: ScheduleEvent[] = [];
  const emit = (at: number, type: ScheduleEvent['type'], task?: string) =>
    events.push({
      id: `schedule:${events.length + 1}`,
      sequence: events.length + 1,
      at,
      type,
      ...(task === undefined ? {} : { task }),
    });
  for (
    let clock = 0;
    clock < config.maxTicks && remaining.some((t) => t.remaining > 0);
    clock++
  ) {
    const arrivals = remaining
      .filter((t) => t.arrivalTick === clock)
      .sort(byArrivalId)
      .map((t) => t.id);
    arrivals.forEach((id) => emit(clock, 'arrived', id));
    const decision = decide(
      config,
      remaining.filter((t) => t.arrivalTick <= clock && t.remaining > 0),
      memory,
    );
    if (decision.expired) emit(clock, 'quantum-expired', memory.running!);
    if (decision.preempted) emit(clock, 'preempted', decision.preempted);
    if (
      decision.running !== memory.running ||
      decision.expired ||
      !decision.running
    )
      emit(
        clock,
        decision.running ? 'selected' : 'idle',
        decision.running ?? undefined,
      );
    ticks.push({
      start: clock,
      end: clock + 1,
      running: decision.running,
      ready: decision.ready,
      arrivals,
      reason: decision.reason,
    });
    memory = {
      running: decision.running,
      ready: decision.ready,
      used: decision.used,
    };
    const task = remaining.find((t) => t.id === decision.running);
    if (task) {
      task.remaining--;
      if (task.remaining === 0) {
        emit(clock + 1, 'completed', task.id);
        memory = { ...memory, running: null, used: 0 };
      }
    }
  }
  return success(
    seal({
      config,
      ticks,
      events,
      status: remaining.every((t) => t.remaining === 0)
        ? 'complete'
        : 'limited',
    }),
  );
}
export function slicesOf(ticks: ScheduleRun['ticks']): Slice[] {
  const slices: Slice[] = [];
  for (const tick of ticks) {
    const last = slices.at(-1);
    if (last && last.running === tick.running && last.end === tick.start)
      last.end = tick.end;
    else
      slices.push({ start: tick.start, end: tick.end, running: tick.running });
  }
  return slices;
}
export function project(run: ScheduleRun, cursor: number): ScheduleView {
  if (!Number.isSafeInteger(cursor) || cursor < 0)
    throw Error('Cursor inválido.');
  const ticks = run.ticks.slice(0, Math.min(cursor, run.ticks.length));
  const tasks: TaskMetrics[] = run.config.tasks.map((p) => {
    const service = ticks.filter((t) => t.running === p.id),
      consumed = service.length,
      firstRun = service[0]?.start ?? null,
      completion = consumed === p.burstTicks ? service.at(-1)!.end : null;
    const turnaround = completion === null ? null : completion - p.arrivalTick;
    return {
      ...p,
      consumed,
      firstRun,
      completion,
      turnaround,
      response: firstRun === null ? null : firstRun - p.arrivalTick,
      waiting: turnaround === null ? null : turnaround - p.burstTicks,
    };
  });
  const done = tasks.filter((t) => t.completion !== null),
    clock = ticks.length,
    useful = ticks.filter((t) => t.running !== null).length;
  const average = (key: 'waiting' | 'response' | 'turnaround') =>
    done.length
      ? done.reduce((sum, p) => sum + p[key]!, 0) / done.length
      : null;
  return seal({
    clock,
    last: ticks.at(-1) ?? null,
    slices: slicesOf(ticks),
    tasks,
    completed: done.length,
    useful,
    utilization: clock ? useful / clock : null,
    throughput: clock ? done.length / clock : null,
    averageWaiting: average('waiting'),
    averageTurnaround: average('turnaround'),
    averageResponse: average('response'),
    status:
      cursor >= run.ticks.length
        ? run.status
        : cursor === 0
          ? 'ready'
          : 'running',
  });
}
export function compare(
  raw: unknown,
  settings: unknown,
): Result<{ primary: ScheduleRun; comparison: ScheduleRun | null }> {
  const primary = simulate(raw);
  if (!primary.ok) return primary;
  if (settings === undefined)
    return success({ primary: primary.value, comparison: null });
  const validSettings = validateSettings(settings);
  if (!validSettings.ok) return fail('COMPARISON', validSettings.error.message);
  const comparison = simulate({
    ...primary.value.config,
    quantum: undefined,
    ...validSettings.value,
  });
  return comparison.ok
    ? success({ primary: primary.value, comparison: comparison.value })
    : comparison;
}
