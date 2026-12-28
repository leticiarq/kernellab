import { describe, it, expect, vi } from 'vitest';
import { initialize, step, replay, inspect } from '../domain/kernel';
import { SessionStore } from '../simulators/SessionStore';
const config = { id: 'example', maxTicks: 8, eventLimit: 3 };
describe('kernel and session boundaries', () => {
  it('validates initial configuration', () => {
    expect(initialize({ ...config, maxTicks: 0 }).ok).toBe(false);
    expect(initialize({ ...config, id: '<bad>' }).ok).toBe(false);
  });
  it('ticks deterministically and retains ordered stable IDs', () => {
    const a = new SessionStore(config);
    const b = new SessionStore(config);
    for (let i = 0; i < 5; i++) {
      a.dispatch({ type: 'tick' });
      b.dispatch({ type: 'tick' });
    }
    expect(a.getSnapshot()).toEqual(b.getSnapshot());
    expect(a.getSnapshot().events.map((e) => e.id)).toEqual([
      'example:3',
      'example:4',
      'example:5',
    ]);
    expect(inspect(a.getSnapshot())).toEqual({
      clock: 5,
      retained: 3,
      dropped: 2,
    });
  });
  it('rejects unknown actions and limits atomically', () => {
    const store = new SessionStore({ ...config, maxTicks: 1 });
    store.dispatch({ type: 'tick' });
    const before = store.getSnapshot();
    expect(store.dispatch({ type: 'tick' }).ok).toBe(false);
    expect(store.dispatch({ type: 'execute-shell' } as never)).toMatchObject({
      ok: false,
      error: { code: 'UNKNOWN_ACTION' },
    });
    expect(store.getSnapshot()).toBe(before);
    expect(step({} as never, { type: 'tick' }).ok).toBe(false);
  });
  it('isolates independent stores and shares only explicit integrated views', () => {
    const integrated = new SessionStore(config);
    const view = integrated;
    const independent = new SessionStore(config);
    view.dispatch({ type: 'tick' });
    expect(integrated.getSnapshot().clock).toBe(1);
    expect(independent.getSnapshot().clock).toBe(0);
  });
  it('freezes snapshots deeply and resets with notifications', () => {
    const store = new SessionStore(config);
    const listener = vi.fn();
    const unsubscribe = store.subscribe(listener);
    const snapshot = store.getSnapshot();
    expect(() => {
      (snapshot.config as { id: string }).id = 'mutated';
    }).toThrow();
    store.dispatch({ type: 'tick' });
    store.reset();
    expect(store.getSnapshot()).toEqual(snapshot);
    expect(listener).toHaveBeenCalledTimes(2);
    unsubscribe();
    store.dispatch({ type: 'tick' });
    expect(listener).toHaveBeenCalledTimes(2);
  });
  it('replays from initialization, including beyond event retention', () => {
    const store = new SessionStore(config);
    for (let i = 0; i < 5; i++) store.dispatch({ type: 'tick' });
    expect(
      replay(
        config,
        Array.from({ length: 5 }, () => ({ type: 'tick' }) as const),
      ),
    ).toEqual({ ok: true, value: store.getSnapshot() });
    expect(replay(config, [{ type: 'bad' } as never]).ok).toBe(false);
  });
  it('roundtrips exports and rejects malformed/unsupported/inconsistent input atomically', () => {
    const store = new SessionStore(config);
    store.dispatch({ type: 'tick' });
    const data = store.export();
    const other = new SessionStore(config);
    expect(other.import(data).ok).toBe(true);
    expect(other.getSnapshot()).toEqual(store.getSnapshot());
    const before = other.getSnapshot();
    for (const bad of [
      '{',
      'null',
      JSON.stringify({ ...JSON.parse(data), version: 99 }),
      JSON.stringify({ ...JSON.parse(data), clock: 100 }),
      JSON.stringify({ ...JSON.parse(data), events: [] }),
      'x'.repeat(1048577),
    ]) {
      expect(other.import(bad).ok).toBe(false);
      expect(other.getSnapshot()).toBe(before);
    }
  });
});

it('replay failure does not publish a partial state', () => {
  const store = new SessionStore(config);
  store.dispatch({ type: 'tick' });
  const before = store.getSnapshot();
  const listener = vi.fn();
  store.subscribe(listener);
  expect(
    store.replay(config, [{ type: 'tick' }, { type: 'unknown' } as never]).ok,
  ).toBe(false);
  expect(store.getSnapshot()).toBe(before);
  expect(listener).not.toHaveBeenCalled();
});
it('returns a version error and owns the configuration and timeline', () => {
  const mutable = { ...config };
  const store = new SessionStore(mutable);
  mutable.id = 'elsewhere';
  store.dispatch({ type: 'tick' });
  expect(store.getSnapshot().config.id).toBe('example');
  expect(() => {
    (store.getSnapshot().events as unknown[]).push({});
  }).toThrow();
  const unsupported = JSON.stringify({
    ...JSON.parse(store.export()),
    version: 2,
  });
  expect(store.import(unsupported)).toMatchObject({
    ok: false,
    error: { code: 'IMPORT_VERSION' },
  });
});

it('rejects sparse states and handles the maximum replay and retention boundary', () => {
  const store = new SessionStore({
    id: 'limit',
    maxTicks: 10000,
    eventLimit: 1000,
  });
  expect(
    store.replay(
      store.getSnapshot().config,
      Array.from({ length: 10000 }, () => ({ type: 'tick' }) as const),
    ).ok,
  ).toBe(true);
  expect(store.getSnapshot().events).toHaveLength(1000);
  expect(store.getSnapshot().events[0].sequence).toBe(9001);
  expect(
    step({ ...store.getSnapshot(), events: Array(1000) }, { type: 'tick' }).ok,
  ).toBe(false);
});
