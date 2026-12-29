import { describe, it, expect } from 'vitest';
import { simulate, project } from '../domain/scheduling/engine';
import { SchedulingStore } from '../simulators/SchedulingStore';
import type { Policy, ScheduleRun } from '../domain/scheduling/types';
const tasks = [
  { id: 'P1', arrivalTick: 0, burstTicks: 5, priority: 3 },
  { id: 'P2', arrivalTick: 1, burstTicks: 3, priority: 2 },
  { id: 'P3', arrivalTick: 2, burstTicks: 1, priority: 1 },
];
function run(policy: Policy, workload = tasks, quantum?: number) {
  const result = simulate({
    tasks: workload,
    policy,
    ...(quantum === undefined ? {} : { quantum }),
  });
  expect(result.ok).toBe(true);
  if (!result.ok) throw Error(result.error.message);
  return result.value;
}
const completions = (value: ScheduleRun) =>
  project(value, value.ticks.length).tasks.map((t) => t.completion);
describe('single CPU scheduling, independent hand-calculated oracles', () => {
  it.each([
    ['fcfs', [5, 8, 9], 'P1 P1 P1 P1 P1 P2 P2 P2 P3'],
    ['sjf', [5, 9, 6], 'P1 P1 P1 P1 P1 P3 P2 P2 P2'],
    ['srtf', [9, 5, 3], 'P1 P2 P3 P2 P2 P1 P1 P1 P1'],
    ['priority', [5, 9, 6], 'P1 P1 P1 P1 P1 P3 P2 P2 P2'],
    ['priority-preemptive', [9, 5, 3], 'P1 P2 P3 P2 P2 P1 P1 P1 P1'],
    ['rr', [9, 8, 5], 'P1 P1 P2 P2 P3 P1 P1 P2 P1'],
  ] as const)('%s follows the reference timeline', (policy, ends, sequence) => {
    const result = run(policy, tasks, policy === 'rr' ? 2 : undefined);
    expect(completions(result)).toEqual(ends);
    expect(result.ticks.map((t) => t.running).join(' ')).toBe(sequence);
    for (const task of tasks)
      expect(result.ticks.filter((t) => t.running === task.id)).toHaveLength(
        task.burstTicks,
      );
    expect(
      result.ticks.every(
        (t) =>
          t.running === null ||
          tasks.find((p) => p.id === t.running)!.arrivalTick <= t.start,
      ),
    ).toBe(true);
  });
  it('derives metrics and half-open slices only from the displayed prefix', () => {
    const value = run('fcfs');
    const m = project(value, 9);
    expect(m.tasks.map((p) => [p.turnaround, p.response, p.waiting])).toEqual([
      [5, 0, 0],
      [7, 4, 4],
      [7, 6, 6],
    ]);
    expect(m.utilization).toBe(1);
    expect(m.throughput).toBe(3 / 9);
    expect(m.slices).toEqual([
      { start: 0, end: 5, running: 'P1' },
      { start: 5, end: 8, running: 'P2' },
      { start: 8, end: 9, running: 'P3' },
    ]);
    expect(project(value, 0).utilization).toBeNull();
    expect(project(value, 2).tasks[0]).toMatchObject({
      consumed: 2,
      completion: null,
      waiting: null,
      response: 0,
    });
    expect(project(value, 2).tasks[1]).toMatchObject({
      firstRun: null,
      response: null,
    });
  });
  it('handles idle, simultaneous arrivals and ID ties independently of input order', () => {
    const workload = [
      { id: 'B', arrivalTick: 2, burstTicks: 1, priority: 0 },
      { id: 'A', arrivalTick: 2, burstTicks: 1, priority: 0 },
    ];
    for (const policy of [
      'fcfs',
      'sjf',
      'srtf',
      'rr',
      'priority',
      'priority-preemptive',
    ] as Policy[]) {
      const value = run(policy, workload, policy === 'rr' ? 1 : undefined);
      expect(value.ticks.map((t) => t.running)).toEqual([null, null, 'A', 'B']);
      expect(project(value, 4).utilization).toBe(0.5);
    }
  });
  it('admits arrivals at quantum boundary before reinserting the expired task', () => {
    const value = run(
      'rr',
      [
        { id: 'A', arrivalTick: 0, burstTicks: 4, priority: 0 },
        { id: 'B', arrivalTick: 2, burstTicks: 1, priority: 0 },
      ],
      2,
    );
    expect(value.ticks.map((t) => t.running)).toEqual([
      'A',
      'A',
      'B',
      'A',
      'A',
    ]);
    expect(value.ticks[2]).toMatchObject({ arrivals: ['B'], ready: ['A'] });
    const completed = run(
      'rr',
      [
        { id: 'A', arrivalTick: 0, burstTicks: 2, priority: 0 },
        { id: 'B', arrivalTick: 2, burstTicks: 1, priority: 0 },
      ],
      2,
    );
    expect(
      completed.events.filter((e) => e.at === 2).map((e) => e.type),
    ).toEqual(['completed', 'arrived', 'selected']);
  });
  it('preempts on better remaining/priority and uses arrival then stable ID on ties', () => {
    const equal = run('srtf', [
      { id: 'Z', arrivalTick: 0, burstTicks: 3, priority: 0 },
      { id: 'A', arrivalTick: 1, burstTicks: 2, priority: 0 },
    ]);
    expect(equal.ticks[1].running).toBe('Z');
    expect(run('srtf').events.some((e) => e.type === 'preempted')).toBe(true);
  });
  it('rejects invalid data without allocating an unbounded trace', () => {
    for (const input of [
      null,
      { tasks: [], policy: 'fcfs' },
      { tasks, policy: 'mlfq' },
      { tasks, policy: 'rr', quantum: 0 },
      { tasks, policy: 'rr', quantum: 1.5 },
      { tasks, policy: 'fcfs', contextSwitchTicks: 1 },
      { tasks: [...tasks, tasks[0]], policy: 'fcfs' },
      { tasks: [{ ...tasks[0], burstTicks: 0 }], policy: 'fcfs' },
      { tasks: [{ ...tasks[0], arrivalTick: -1 }], policy: 'fcfs' },
      { tasks, policy: 'fcfs', maxTicks: 10001 },
    ])
      expect(simulate(input).ok).toBe(false);
    const result = simulate({ tasks, policy: 'fcfs', maxTicks: 2 });
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.value.status).toBe('limited');
      expect(
        project(result.value, 2).tasks.every((t) => t.completion === null),
      ).toBe(true);
    }
  });
  it('keeps comparisons immutable, atomic and resets cursor on scenario changes', () => {
    const store = new SchedulingStore();
    expect(
      store.load({ tasks, policy: 'fcfs' }, { policy: 'rr', quantum: 2 }).ok,
    ).toBe(true);
    store.complete();
    const before = store.getSnapshot();
    expect(before.primary?.config.tasks).toEqual(tasks);
    expect(before.comparison?.config.tasks).toEqual(tasks);
    expect(() => {
      before.primary!.config.tasks[0].burstTicks = 99;
    }).toThrow();
    expect(
      store.load({ tasks, policy: 'fcfs' }, { policy: 'rr', quantum: 0 }).ok,
    ).toBe(false);
    expect(store.getSnapshot()).toBe(before);
    store.reset();
    expect(store.getSnapshot().cursor).toBe(0);
    store.step();
    store.back();
    expect(store.getSnapshot().cursor).toBe(0);
    expect(store.load({ tasks: [tasks[2]], policy: 'sjf' }).ok).toBe(true);
    expect(store.getSnapshot().comparison).toBeNull();
    expect(store.getSnapshot().cursor).toBe(0);
  });
});
it('conserves useful CPU and equals observed queue waiting for multiple deterministic workloads', () => {
  const workloads = [
    [{ id: 'A', arrivalTick: 0, burstTicks: 1, priority: -2 }],
    [
      { id: 'A', arrivalTick: 1, burstTicks: 3, priority: 2 },
      { id: 'B', arrivalTick: 1, burstTicks: 2, priority: -1 },
      { id: 'C', arrivalTick: 3, burstTicks: 4, priority: 0 },
    ],
    [
      { id: 'Z', arrivalTick: 0, burstTicks: 4, priority: 1 },
      { id: 'X', arrivalTick: 5, burstTicks: 1, priority: 1 },
    ],
  ];
  for (const workload of workloads)
    for (const policy of [
      'fcfs',
      'sjf',
      'srtf',
      'rr',
      'priority',
      'priority-preemptive',
    ] as Policy[]) {
      const value = run(policy, workload, policy === 'rr' ? 1 : undefined),
        view = project(value, value.ticks.length);
      expect(view.useful).toBe(
        workload.reduce((sum, p) => sum + p.burstTicks, 0),
      );
      for (const p of view.tasks) {
        expect(p.consumed).toBe(p.burstTicks);
        expect(p.waiting).toBe(
          value.ticks.filter((t) => t.ready.includes(p.id)).length,
        );
        expect(p.response).toBeGreaterThanOrEqual(0);
      }
      expect(value.events.map((e) => e.sequence)).toEqual(
        value.events.map((_, i) => i + 1),
      );
      expect(new Set(value.events.map((e) => e.id)).size).toBe(
        value.events.length,
      );
      expect(simulate(value.config)).toEqual({ ok: true, value });
    }
});
it('bounds task count and forbids comparison from replacing the workload', () => {
  expect(
    simulate({
      tasks: Array.from({ length: 101 }, (_, i) => ({
        ...tasks[0],
        id: `T${i}`,
      })),
      policy: 'fcfs',
    }).ok,
  ).toBe(false);
  const store = new SchedulingStore();
  expect(
    store.load(
      { tasks, policy: 'fcfs' },
      { policy: 'rr', quantum: 2, tasks: [] },
    ).ok,
  ).toBe(false);
});
it('caps an extreme workload at 10000 intervals and leaves unfinished metrics unavailable', () => {
  const result = simulate({
    tasks: Array.from({ length: 100 }, (_, i) => ({
      id: `T${i}`,
      arrivalTick: 0,
      burstTicks: 10000,
      priority: 0,
    })),
    policy: 'fcfs',
  });
  expect(result.ok).toBe(true);
  if (!result.ok) return;
  expect(result.value.ticks).toHaveLength(10000);
  expect(result.value.status).toBe('limited');
  const view = project(result.value, 10000);
  expect(view.useful).toBe(10000);
  expect(view.completed).toBe(1);
  expect(view.tasks.filter((t) => t.completion === null)).toHaveLength(99);
}, 10000);
