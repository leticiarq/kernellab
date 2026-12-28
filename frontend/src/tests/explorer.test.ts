import { describe, it, expect } from 'vitest';
import {
  createExplorer,
  transition,
  currentStep,
  MAX_STEPS,
} from '../domain/architecture/player';
import { buildTrace, scenarioIds } from '../domain/architecture/scenarios';
const params = {
  condition: 'available' as const,
  cache: 'warm' as const,
  amount: 64,
};
function make(scenario = 'read') {
  const result = createExplorer(scenario, params);
  if (!result.ok) throw new Error(result.error.message);
  return result.value;
}
describe('educational architecture player', () => {
  it('produces deterministic and bounded traces for all eight operations', () => {
    expect(scenarioIds).toHaveLength(8);
    for (const scenario of scenarioIds) {
      const a = buildTrace(scenario, params);
      expect(a).toEqual(buildTrace(scenario, params));
      expect(a.steps.length).toBeLessThanOrEqual(MAX_STEPS);
      expect(new Set(a.steps.map((s) => s.id)).size).toBe(a.steps.length);
      expect(a.steps.at(-1)?.result).toBe('success');
    }
  });
  it('orders file stages and avoids disk on a warm cache', () => {
    const trace = buildTrace('read', params);
    expect(trace.steps.map((s) => s.id)).toEqual([
      'request',
      'wrapper',
      'enter',
      'lookup',
      'access',
      'descriptor',
      'read-enter',
      'cache',
      'copy',
      'return',
    ]);
    expect(trace.steps.flatMap((s) => s.active)).not.toContain('disk');
    expect(
      buildTrace('read', { ...params, cache: 'cold' }).steps.flatMap(
        (s) => s.active,
      ),
    ).toContain('disk');
  });
  it('stops at the correct missing/permission stage without executing the remaining operation', () => {
    for (const scenario of ['read', 'launch', 'write'] as const) {
      const missing = buildTrace(scenario, { ...params, condition: 'missing' });
      expect(missing.steps.at(-1)).toMatchObject({
        id: 'lookup',
        result: 'failure',
      });
      expect(missing.steps.some((s) => s.id === 'access')).toBe(false);
      const denied = buildTrace(scenario, { ...params, condition: 'denied' });
      expect(denied.steps.at(-1)).toMatchObject({
        id: 'access',
        result: 'failure',
      });
      expect(denied.steps.flatMap((s) => s.active)).not.toContain('disk');
    }
  });
  it('steps, pauses, restores a previous frame, resets and cannot advance past completion', () => {
    let state = make();
    expect(currentStep(state)).toBeNull();
    state = transition(state, { type: 'play' });
    state = transition(state, { type: 'advance' });
    expect(state.cursor).toBe(0);
    state = transition(state, { type: 'pause' });
    expect(state.status).toBe('paused');
    state = transition(state, { type: 'step' });
    expect(state.cursor).toBe(1);
    state = transition(state, { type: 'back' });
    expect(state.cursor).toBe(0);
    expect(state.status).toBe('paused');
    for (let i = 0; i < MAX_STEPS + 5; i++)
      state = transition(state, { type: 'step' });
    expect(state.cursor).toBe(state.trace.steps.length - 1);
    expect(state.history.length).toBeLessThanOrEqual(MAX_STEPS);
    expect(state.status).toBe('complete');
    expect(transition(state, { type: 'step' })).toBe(state);
    state = transition(state, { type: 'reset' });
    expect(state.cursor).toBe(-1);
    expect(state.history).toHaveLength(0);
  });
  it('ignores timer advances when paused and validates initialization', () => {
    const state = make();
    expect(transition(state, { type: 'advance' })).toBe(state);
    expect(createExplorer('unknown', params).ok).toBe(false);
    expect(createExplorer('read', { ...params, amount: 0 }).ok).toBe(false);
    expect(createExplorer('read', { ...params, condition: 'unknown' }).ok).toBe(
      false,
    );
  });
  it('reconfiguration is fresh, immutable and invalid input fails atomically', () => {
    let state = transition(make(), { type: 'step' });
    state = transition(state, {
      type: 'configure',
      scenario: 'memory',
      params,
    });
    expect(state.cursor).toBe(-1);
    expect(state.history).toHaveLength(0);
    expect(state.trace.scenario).toBe('memory');
    expect(
      transition(state, { type: 'configure', scenario: 'oops', params }),
    ).toBe(state);
    expect(Object.isFrozen(state.trace.steps)).toBe(true);
    expect(() => {
      (state.trace.steps as unknown[]).push({});
    }).toThrow();
  });
  it('replays the same step after back and handles modeled resource failures', () => {
    const first = transition(make('process'), { type: 'step' });
    const second = transition(first, { type: 'step' });
    expect(
      transition(transition(second, { type: 'back' }), { type: 'step' }).cursor,
    ).toBe(second.cursor);
    for (const scenario of ['process', 'memory', 'keyboard', 'local'] as const)
      expect(
        buildTrace(scenario, { ...params, condition: 'denied' }).steps.at(-1)
          ?.result,
      ).toBe('failure');
  });
});
