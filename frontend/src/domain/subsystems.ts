import type { Result, Action } from './types';
/** Pure subsystem contract. Processes are composed by the virtual computer; other subsystems remain extension points. */
export type SubsystemName =
  'processes' | 'memory' | 'files' | 'permissions' | 'scheduling';
export interface Subsystem<S, A extends { readonly type: string }> {
  readonly name: SubsystemName;
  readonly version: number;
  initialize(config: unknown): Result<S>;
  step(
    state: Readonly<S>,
    action: A,
    context: Readonly<{ clock: number }>,
  ): Result<S>;
  validate(state: unknown): Result<S>;
}
export interface StepExecution<S> {
  getSnapshot(): S;
  dispatch(action: Action): Result<S>;
  reset(): Result<S>;
}
export interface ReplayExecution<S, C> {
  replay(config: C, actions: readonly Action[]): Result<S>;
}
