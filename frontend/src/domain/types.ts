export type Result<T> =
  | { readonly ok: true; readonly value: T }
  | {
      readonly ok: false;
      readonly error: { readonly code: string; readonly message: string };
    };
export type Config = Readonly<{
  id: string;
  maxTicks: number;
  eventLimit: number;
}>;
export type Action = Readonly<{ type: 'tick' }>;
export type KernelEvent = Readonly<{
  id: string;
  sequence: number;
  clock: number;
  type: 'clock.advanced';
}>;
export type Snapshot = Readonly<{
  config: Config;
  clock: number;
  events: readonly KernelEvent[];
}>;
export const fail = (code: string, message: string): Result<never> => ({
  ok: false,
  error: { code, message },
});
export const success = <T>(value: T): Result<T> => ({ ok: true, value });
export function freeze<T>(value: T): T {
  if (value && typeof value === 'object') {
    Object.values(value).forEach(freeze);
    Object.freeze(value);
  }
  return value;
}

/** Internal snapshots are deeply sealed; skip already-sealed branches during replay. */
export function seal<T>(value: T): T {
  if (value && typeof value === 'object' && !Object.isFrozen(value)) {
    Object.values(value).forEach(seal);
    Object.freeze(value);
  }
  return value;
}
