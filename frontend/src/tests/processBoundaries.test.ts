import { it, expect } from 'vitest';
import { ComputerStore } from '../simulators/ComputerStore';
import { processManager } from '../domain/processes/manager';
import { stepComputer } from '../domain/processes/computer';
import { processScenarios } from '../content/processScenarios';
import type { ProcessState } from '../domain/processes/types';
const config = { id: 'boundary', maxTicks: 4, eventLimit: 3 };
function cpu() {
  const store = new ComputerStore(config);
  expect(store.replay(processScenarios.cpu.actions).ok).toBe(true);
  return store;
}
it('retains a bounded event window with monotonic stable IDs and deterministic replay', () => {
  const store = cpu();
  for (let i = 0; i < 4; i++)
    expect(store.dispatch({ type: 'tick' }).ok).toBe(true);
  const before = store.getSnapshot();
  expect(store.dispatch({ type: 'tick' }).ok).toBe(false);
  expect(store.getSnapshot()).toBe(before);
  expect(before.events).toHaveLength(3);
  expect(new Set(before.events.map((e) => e.id)).size).toBe(3);
  expect(before.events.map((e) => e.sequence)).toEqual([
    before.nextEvent - 3,
    before.nextEvent - 2,
    before.nextEvent - 1,
  ]);
  const clone = cpu();
  expect(clone.import(store.export()).ok).toBe(true);
  expect(clone.getSnapshot()).toEqual(before);
});
it('freezes every exposed branch and notifies only on committed transitions', () => {
  const store = cpu();
  let calls = 0;
  const off = store.subscribe(() => calls++);
  const before = store.getSnapshot();
  expect(() => {
    before.processes.items[1].name = 'tampered';
  }).toThrow();
  expect(() => before.processes.ready.push(99)).toThrow();
  expect(() => {
    before.journal[0].type = 'tick';
  }).toThrow();
  expect(store.dispatch({ type: 'process.resume', pid: 2 }).ok).toBe(false);
  expect(calls).toBe(0);
  expect(store.dispatch({ type: 'tick' }).ok).toBe(true);
  expect(calls).toBe(1);
  expect(before.processes.items[1].cpuTicks).toBe(0);
  off();
  store.reset();
  expect(calls).toBe(1);
});
it('rejects malformed/oversized imports, invalid parameters and late replay failures atomically', () => {
  const store = cpu();
  const before = store.getSnapshot();
  const file = JSON.parse(store.export());
  for (const text of [
    'null',
    '[]',
    '{',
    'x'.repeat(1048577),
    JSON.stringify({ ...file, actions: null }),
    JSON.stringify({
      ...file,
      actions: [...file.actions, { type: 'process.start', pid: 99 }],
    }),
    JSON.stringify({ ...file, actions: [{ type: 'tick', extra: true }] }),
    JSON.stringify({ ...file, config: { ...config, eventLimit: 0 } }),
  ]) {
    expect(store.import(text).ok).toBe(false);
    expect(store.getSnapshot()).toBe(before);
  }
  for (const threads of [0, 9, 1.5]) {
    expect(
      store.dispatch({
        type: 'process.create',
        ppid: 1,
        name: 'x',
        owner: 'u',
        memoryKiB: 1,
        priority: 0,
        threads,
      }).ok,
    ).toBe(false);
    expect(store.getSnapshot()).toBe(before);
  }
  const badPolicy = { id: 'broken', select: () => 999 };
  expect(stepComputer(before, { type: 'tick' }, badPolicy).ok).toBe(false);
  expect(store.getSnapshot()).toBe(before);
});
it('only wakes matching external events and cannot collect someone else’s child', () => {
  const store = cpu();
  expect(
    store.dispatch({ type: 'process.block', pid: 2, event: 'input' }).ok,
  ).toBe(true);
  const before = store.getSnapshot();
  expect(
    store.dispatch({ type: 'process.wake', pid: 2, event: 'other' }).ok,
  ).toBe(false);
  expect(store.dispatch({ type: 'process.wait', pid: 3, child: 2 }).ok).toBe(
    false,
  );
  expect(store.getSnapshot()).toBe(before);
  expect(
    store.dispatch({ type: 'process.wake', pid: 2, event: 'input' }).ok,
  ).toBe(true);
  expect(store.getSnapshot().processes.items[1].state).toBe('pronto');
});
it('completes a pending wait while preserving parent suspension', () => {
  const store = new ComputerStore(config);
  expect(store.replay(processScenarios.wait.actions).ok).toBe(true);
  store.dispatch({ type: 'process.suspend', pid: 2 });
  store.dispatch({ type: 'process.terminate', pid: 3, code: 9 });
  expect(store.getSnapshot().processes.items[1].state).toBe('suspenso');
  expect(store.getSnapshot().processes.collected[0].code).toBe(9);
  store.dispatch({ type: 'process.resume', pid: 2 });
  expect(store.getSnapshot().processes.items[1].state).toBe('pronto');
});
it('validates subsystem state: cyclic parents, mismatched aggregates and status/ID reuse', () => {
  const store = cpu();
  const state = () =>
    JSON.parse(JSON.stringify(store.getSnapshot().processes)) as ProcessState;
  expect(processManager.validate(null).ok).toBe(false);
  const cycle = state();
  cycle.items[1].ppid = 3;
  cycle.items[2].ppid = 2;
  expect(processManager.validate(cycle).ok).toBe(false);
  const aggregate = state();
  aggregate.items[1].threads[0].state = 'novo';
  expect(processManager.validate(aggregate).ok).toBe(false);
  const reused = state();
  reused.collected.push({ pid: 2, ppid: 1, code: 0, cpuTicks: 0 });
  expect(processManager.validate(reused).ok).toBe(false);
  const unknown = state();
  expect(
    processManager.step(unknown, { type: 'unknown' } as never, { clock: 0 }).ok,
  ).toBe(false);
});
it('bounds process records and never partially creates at capacity', () => {
  const store = new ComputerStore(config);
  const create = {
    type: 'process.create' as const,
    ppid: 1,
    name: 'bounded',
    owner: 'u',
    memoryKiB: 0,
    priority: 0,
    threads: 1,
  };
  for (let i = 0; i < 99; i++) expect(store.dispatch(create).ok).toBe(true);
  const before = store.getSnapshot();
  expect(store.dispatch(create).ok).toBe(false);
  expect(store.getSnapshot()).toBe(before);
  expect(before.processes.nextPid).toBe(101);
});
it('does not let two threads claim the same pending child status', () => {
  const store = new ComputerStore(config);
  const create = {
    type: 'process.create' as const,
    ppid: 1,
    name: 'parent',
    owner: 'u',
    memoryKiB: 0,
    priority: 0,
    threads: 2,
  };
  store.dispatch(create);
  store.dispatch({ type: 'process.start', pid: 2 });
  store.dispatch({ ...create, ppid: 2, threads: 1 });
  expect(store.dispatch({ type: 'process.wait', pid: 2, child: 3 }).ok).toBe(
    true,
  );
  const before = store.getSnapshot();
  expect(store.dispatch({ type: 'process.wait', pid: 2, child: 3 }).ok).toBe(
    false,
  );
  expect(store.getSnapshot()).toBe(before);
});
it('enforces the UTF-8 journal budget before publishing and keeps its export reimportable', () => {
  const store = new ComputerStore(config);
  store.replay(processScenarios.cpu.actions);
  const event = '界'.repeat(80);
  let failed = false;
  for (let i = 0; i < 10000; i++) {
    const before = store.getSnapshot();
    const action =
      i % 2 === 0
        ? { type: 'process.block' as const, pid: 2, event }
        : { type: 'process.wake' as const, pid: 2, event };
    const result = store.dispatch(action);
    if (!result.ok) {
      expect(result.error.code).toBe('JOURNAL_SIZE');
      expect(store.getSnapshot()).toBe(before);
      failed = true;
      break;
    }
  }
  expect(failed).toBe(true);
  const json = store.export();
  expect(new TextEncoder().encode(json).length).toBe(
    store.getSnapshot().journalBytes,
  );
  expect(store.getSnapshot().journalBytes).toBeLessThanOrEqual(1048576);
  const clone = new ComputerStore(config);
  expect(clone.import(json).ok).toBe(true);
  expect(clone.getSnapshot()).toEqual(store.getSnapshot());
});
