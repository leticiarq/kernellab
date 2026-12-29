import { describe, it, expect } from 'vitest';
import { ComputerStore, ComputerScope } from '../simulators/ComputerStore';
import { invariants } from '../domain/processes/queries';
import type { ComputerAction } from '../domain/processes/types';
const config = { id: 'test-process', maxTicks: 100, eventLimit: 100 };
const creation = (ppid = 1, threads = 1): ComputerAction => ({
  type: 'process.create',
  ppid,
  name: 'worker',
  owner: 'student',
  memoryKiB: 64,
  priority: 0,
  threads,
});
function send(store: ComputerStore, action: ComputerAction) {
  const r = store.dispatch(action);
  expect(r.ok).toBe(true);
  return store.getSnapshot();
}
describe('Process Manager and computer composition', () => {
  it('allocates stable non-reused IDs, validates parents and has an acyclic tree', () => {
    const store = new ComputerStore(config);
    send(store, creation());
    send(store, creation(2));
    expect(
      store.getSnapshot().processes.items.map((p) => [p.pid, p.ppid]),
    ).toEqual([
      [1, 0],
      [2, 1],
      [3, 2],
    ]);
    const before = store.getSnapshot();
    expect(store.dispatch(creation(99)).ok).toBe(false);
    expect(store.getSnapshot()).toBe(before);
    send(store, { type: 'process.terminate', pid: 3, code: 0 });
    send(store, { type: 'process.start', pid: 2 });
    send(store, { type: 'process.wait', pid: 2, child: 3 });
    send(store, creation());
    expect(store.getSnapshot().processes.items.at(-1)?.pid).toBe(4);
    expect(invariants(store.getSnapshot().processes)).toEqual([]);
  });
  it('enforces explicit transitions atomically and rejects unknown actions', () => {
    const store = new ComputerStore(config);
    send(store, creation());
    const before = store.getSnapshot();
    expect(
      store.dispatch({ type: 'process.block', pid: 2, event: 'disk' }).ok,
    ).toBe(false);
    expect(store.getSnapshot()).toBe(before);
    send(store, { type: 'process.start', pid: 2 });
    const started = store.getSnapshot();
    expect(store.dispatch({ type: 'process.start', pid: 2 }).ok).toBe(false);
    expect(store.getSnapshot()).toBe(started);
    expect(store.dispatch({ type: 'execute-host' } as never).ok).toBe(false);
    expect(
      store.dispatch({ type: 'process.terminate', pid: 1, code: 0 }).ok,
    ).toBe(false);
  });
  it('runs one entity per tick and shares process resources across threads', () => {
    const store = new ComputerStore(config);
    send(store, creation(1, 2));
    send(store, creation());
    send(store, { type: 'process.start', pid: 2 });
    send(store, { type: 'process.start', pid: 3 });
    for (let i = 0; i < 4; i++) {
      send(store, { type: 'tick' });
      expect(invariants(store.getSnapshot().processes)).toEqual([]);
    }
    const state = store.getSnapshot();
    expect(state.kernel.clock).toBe(4);
    expect(state.processes.items.find((p) => p.pid === 2)?.cpuTicks).toBe(4);
    expect(state.processes.items.find((p) => p.pid === 3)?.cpuTicks).toBe(0);
    expect(state.processes.items.find((p) => p.pid === 2)?.memoryKiB).toBe(64);
    expect(
      state.processes.items
        .flatMap((p) => p.threads)
        .filter((t) => t.state === 'executando'),
    ).toHaveLength(1);
  });
  it('blocks a single thread, wakes matching events and preserves suspension context', () => {
    const store = new ComputerStore(config);
    send(store, creation(1, 2));
    send(store, { type: 'process.start', pid: 2 });
    send(store, { type: 'tick' });
    send(store, { type: 'process.block', pid: 2, event: 'disk' });
    const p = store.getSnapshot().processes.items.find((p) => p.pid === 2)!;
    expect(p.state).toBe('pronto');
    expect(p.threads.filter((t) => t.state === 'bloqueado')).toHaveLength(1);
    send(store, { type: 'process.suspend', pid: 2 });
    send(store, { type: 'process.wake', pid: 2, event: 'disk' });
    expect(
      store.getSnapshot().processes.items.find((p) => p.pid === 2)?.state,
    ).toBe('suspenso');
    send(store, { type: 'process.resume', pid: 2 });
    expect(
      store.getSnapshot().processes.items.find((p) => p.pid === 2)?.state,
    ).toBe('pronto');
    send(store, { type: 'tick' });
    expect(invariants(store.getSnapshot().processes)).toEqual([]);
  });
  it('waits for a live child, wakes the parent and collects status', () => {
    const store = new ComputerStore(config);
    send(store, creation());
    send(store, { type: 'process.start', pid: 2 });
    send(store, creation(2));
    send(store, { type: 'process.start', pid: 3 });
    send(store, { type: 'process.wait', pid: 2, child: 3 });
    expect(
      store.getSnapshot().processes.items.find((p) => p.pid === 2)?.state,
    ).toBe('bloqueado');
    send(store, { type: 'process.terminate', pid: 3, code: 7 });
    expect(store.getSnapshot().processes.items.some((p) => p.pid === 3)).toBe(
      false,
    );
    expect(store.getSnapshot().processes.collected.at(-1)).toMatchObject({
      pid: 3,
      ppid: 2,
      code: 7,
    });
    expect(
      store.getSnapshot().processes.items.find((p) => p.pid === 2)?.state,
    ).toBe('pronto');
  });
  it('keeps a zombie out of CPU and reparents live and terminated children safely', () => {
    const store = new ComputerStore(config);
    send(store, creation());
    send(store, creation(2));
    send(store, creation(2));
    send(store, { type: 'process.terminate', pid: 3, code: 0 });
    send(store, { type: 'process.terminate', pid: 2, code: 0 });
    expect(
      store.getSnapshot().processes.items.find((p) => p.pid === 3),
    ).toMatchObject({ state: 'terminado', ppid: 1, orphaned: false });
    expect(
      store.getSnapshot().processes.items.find((p) => p.pid === 4),
    ).toMatchObject({ ppid: 1, orphaned: true });
    send(store, { type: 'process.wait', pid: 1, child: 2 });
    send(store, { type: 'tick' });
    expect(invariants(store.getSnapshot().processes)).toEqual([]);
  });
  it('orders retained events, resets, exports/replays atomically and isolates sessions', () => {
    const scope = new ComputerScope();
    const a = scope.integrated(config);
    expect(scope.integrated(config)).toBe(a);
    const b = scope.independent(config);
    send(a, creation());
    send(a, { type: 'process.start', pid: 2 });
    send(a, { type: 'tick' });
    expect(b.getSnapshot().kernel.clock).toBe(0);
    expect(b.getSnapshot().processes.items).toHaveLength(1);
    const events = a.getSnapshot().events;
    expect(events.map((e) => e.sequence)).toEqual(events.map((_, i) => i + 1));
    const clone = new ComputerStore(config);
    expect(clone.import(a.export()).ok).toBe(true);
    expect(clone.getSnapshot()).toEqual(a.getSnapshot());
    const before = clone.getSnapshot();
    expect(clone.import('{').ok).toBe(false);
    expect(
      clone.import(JSON.stringify({ ...JSON.parse(a.export()), version: 99 }))
        .ok,
    ).toBe(false);
    expect(clone.getSnapshot()).toBe(before);
    a.reset();
    expect(a.getSnapshot()).toEqual(b.getSnapshot());
  });
});
