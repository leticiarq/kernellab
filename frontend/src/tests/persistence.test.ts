import { it, expect } from 'vitest';
import { SessionStore, SessionScope } from '../simulators/SessionStore';
import { persistence } from '../services/persistence';
const config = { id: 'saved', maxTicks: 10, eventLimit: 2 };
it('shares explicit scope and rejects incompatible integrated configuration', () => {
  const scope = new SessionScope();
  expect(scope.integrated(config)).toBe(scope.integrated(config));
  expect(scope.independent(config)).not.toBe(scope.independent(config));
  expect(() => scope.integrated({ ...config, maxTicks: 5 })).toThrow();
});
it('handles quota, denied access and corrupted storage atomically', () => {
  const store = new SessionStore(config);
  store.dispatch({ type: 'tick' });
  const before = store.getSnapshot();
  const denied = persistence(() => {
    throw new Error('denied');
  }, 'test');
  expect(denied.save(store).ok).toBe(false);
  expect(denied.load(store).ok).toBe(false);
  const quota = persistence(
    () => ({
      getItem: () => '{',
      setItem: () => {
        throw new Error('quota');
      },
    }),
    'test',
  );
  expect(quota.save(store).ok).toBe(false);
  expect(quota.load(store).ok).toBe(false);
  expect(store.getSnapshot()).toBe(before);
  const data = new Map<string, string>();
  const local = persistence(
    () => ({
      getItem: (key) => data.get(key) ?? null,
      setItem: (key, value) => {
        data.set(key, value);
      },
    }),
    'test',
  );
  expect(local.load(store).ok).toBe(false);
  expect(local.save(store).ok).toBe(true);
  store.reset();
  expect(local.load(store).ok).toBe(true);
  expect(store.getSnapshot()).toEqual(before);
});
