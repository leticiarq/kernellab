import { it, expect } from 'vitest';
import { ComputerStore } from '../simulators/ComputerStore';
import { invariants } from '../domain/processes/queries';
import { SchedulingStore } from '../simulators/SchedulingStore';
const config = { id: 'integrated-scheduler', maxTicks: 100, eventLimit: 100 };
function prepare() {
  const s = new ComputerStore(config);
  for (const name of ['A', 'B']) {
    s.dispatch({
      type: 'process.create',
      ppid: 1,
      name,
      owner: 'u',
      memoryKiB: 4,
      threads: 2,
      priority: 0,
    });
    s.dispatch({ type: 'process.start', pid: name === 'A' ? 2 : 3 });
  }
  return s;
}
const setup = {
  type: 'scheduler.configure' as const,
  settings: { policy: 'rr' as const, quantum: 1 },
  defaultBurstTicks: 3,
  bursts: [],
};
it('rotates processes with one executing thread, finishes finite work and leaves the playground independent', () => {
  const s = prepare();
  expect(s.dispatch(setup).ok).toBe(true);
  const playground = new SchedulingStore();
  playground.load({
    tasks: [{ id: 'X', arrivalTick: 0, burstTicks: 1, priority: 0 }],
    policy: 'fcfs',
  });
  for (const expected of [2, 3, 2, 3, 2, 3]) {
    expect(s.dispatch({ type: 'tick' }).ok).toBe(true);
    expect(s.getSnapshot().scheduling?.trace.at(-1)?.running).toBe(
      `P${expected}`,
    );
    expect(invariants(s.getSnapshot().processes)).toEqual([]);
  }
  expect(
    s
      .getSnapshot()
      .processes.items.filter((p) => p.pid !== 1)
      .every((p) => p.state === 'terminado' && p.cpuTicks === 3),
  ).toBe(true);
  expect(playground.getSnapshot().cursor).toBe(0);
});
it('preserves blocked and suspended thread states and budgets until they become eligible', () => {
  const s = prepare();
  s.dispatch({ type: 'process.block', pid: 2, tid: 2, event: 'disk' });
  s.dispatch({ type: 'process.block', pid: 2, tid: 3, event: 'disk' });
  s.dispatch({ type: 'process.suspend', pid: 3 });
  const processes = s.getSnapshot().processes;
  expect(s.dispatch(setup).ok).toBe(true);
  expect(s.getSnapshot().processes).toBe(processes);
  s.dispatch({ type: 'tick' });
  expect(s.getSnapshot().scheduling?.trace.at(-1)?.running).toBeNull();
  expect(
    s.getSnapshot().scheduling?.budgets.every((b) => b.remaining === 3),
  ).toBe(true);
  s.dispatch({ type: 'process.wake', pid: 2, event: 'disk' });
  s.dispatch({ type: 'tick' });
  expect(s.getSnapshot().scheduling?.trace.at(-1)?.running).toBe('P2');
  expect(s.getSnapshot().processes.items.find((p) => p.pid === 3)?.state).toBe(
    'suspenso',
  );
});
it('composes completion, pending child wait and collection atomically', () => {
  const s = new ComputerStore(config);
  for (const [pid, ppid] of [
    [2, 1],
    [3, 2],
  ]) {
    s.dispatch({
      type: 'process.create',
      ppid,
      name: 'job',
      owner: 'u',
      memoryKiB: 0,
      threads: 1,
      priority: 0,
    });
    s.dispatch({ type: 'process.start', pid });
  }
  s.dispatch({ type: 'process.wait', pid: 2, child: 3 });
  expect(
    s.dispatch({
      ...setup,
      settings: { policy: 'srtf' },
      bursts: [{ pid: 3, burstTicks: 1 }],
    }).ok,
  ).toBe(true);
  s.dispatch({ type: 'tick' });
  expect(s.getSnapshot().processes.collected[0]).toMatchObject({
    pid: 3,
    ppid: 2,
    code: 0,
    cpuTicks: 1,
  });
  expect(s.getSnapshot().processes.items.find((p) => p.pid === 2)?.state).toBe(
    'pronto',
  );
  expect(invariants(s.getSnapshot().processes)).toEqual([]);
});
it('versions configured replay, preserves v2 and rejects invalid config atomically', () => {
  const s = prepare(),
    legacy = s.export();
  expect(JSON.parse(legacy).version).toBe(2);
  expect(
    s.dispatch({ ...setup, settings: { policy: 'rr', quantum: 0 } }).ok,
  ).toBe(false);
  s.dispatch(setup);
  s.dispatch({ type: 'tick' });
  s.dispatch({ type: 'tick' });
  expect(JSON.parse(s.export()).version).toBe(3);
  const clone = new ComputerStore(config);
  expect(clone.import(s.export()).ok).toBe(true);
  expect(clone.getSnapshot()).toEqual(s.getSnapshot());
  const before = clone.getSnapshot();
  expect(
    clone.import(JSON.stringify({ ...JSON.parse(s.export()), version: 2 })).ok,
  ).toBe(false);
  expect(clone.getSnapshot()).toBe(before);
  expect(clone.import(legacy).ok).toBe(true);
  expect(clone.getSnapshot().scheduling).toBeUndefined();
  clone.dispatch({ type: 'tick' });
  expect(clone.getSnapshot().processes.running).toBe(2);
  s.reset();
  expect(s.getSnapshot().scheduling).toBeUndefined();
});
it('rejects absent/duplicate budgets and cannot auto-admit new processes', () => {
  const s = prepare(),
    before = s.getSnapshot();
  for (const bursts of [
    [{ pid: 99, burstTicks: 2 }],
    [
      { pid: 2, burstTicks: 1 },
      { pid: 2, burstTicks: 2 },
    ],
  ]) {
    expect(s.dispatch({ ...setup, bursts }).ok).toBe(false);
    expect(s.getSnapshot()).toBe(before);
  }
  s.dispatch({
    type: 'process.create',
    ppid: 1,
    name: 'new',
    owner: 'u',
    memoryKiB: 0,
    threads: 1,
    priority: 0,
  });
  s.dispatch(setup);
  s.dispatch({ type: 'tick' });
  expect(s.getSnapshot().processes.items.find((p) => p.pid === 4)?.state).toBe(
    'novo',
  );
});
it('adds finite CPU after prior legacy service without resetting accumulated CPU', () => {
  const s = prepare();
  s.dispatch({ type: 'tick' });
  s.dispatch({ type: 'tick' });
  expect(s.getSnapshot().processes.items[1].cpuTicks).toBe(2);
  s.dispatch({
    ...setup,
    settings: { policy: 'fcfs' },
    bursts: [{ pid: 2, burstTicks: 1 }],
  });
  expect(s.getSnapshot().processes.items[1].cpuTicks).toBe(2);
  s.dispatch({ type: 'tick' });
  expect(s.getSnapshot().processes.items[1]).toMatchObject({
    pid: 2,
    state: 'terminado',
    cpuTicks: 3,
  });
  const clone = new ComputerStore(config);
  expect(clone.import(s.export()).ok).toBe(true);
  expect(clone.getSnapshot()).toEqual(s.getSnapshot());
});
it('removes suspended queue entries immediately even if resumed before another tick', () => {
  const s = prepare();
  s.dispatch({
    type: 'process.create',
    ppid: 1,
    name: 'C',
    owner: 'u',
    memoryKiB: 0,
    threads: 1,
    priority: 0,
  });
  s.dispatch({ type: 'process.start', pid: 4 });
  s.dispatch({ ...setup, defaultBurstTicks: 6 });
  s.dispatch({ type: 'tick' });
  s.dispatch({ type: 'process.suspend', pid: 3 });
  s.dispatch({ type: 'process.resume', pid: 3 });
  s.dispatch({ type: 'tick' });
  expect(s.getSnapshot().scheduling?.trace.at(-1)?.running).toBe('P4');
});
