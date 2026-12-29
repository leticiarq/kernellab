import { compare } from '../domain/scheduling/engine';
import type { ScheduleRun } from '../domain/scheduling/types';
import { seal } from '../domain/types';
interface Snapshot {
  primary: ScheduleRun | null;
  comparison: ScheduleRun | null;
  cursor: number;
}
export class SchedulingStore {
  #state: Snapshot = seal({ primary: null, comparison: null, cursor: 0 });
  #listeners = new Set<() => void>();
  getSnapshot = () => this.#state;
  subscribe = (fn: () => void) => {
    this.#listeners.add(fn);
    return () => {
      this.#listeners.delete(fn);
    };
  };
  #commit(state: Snapshot) {
    this.#state = seal(state);
    this.#listeners.forEach((fn) => fn());
  }
  clear = () => this.#commit({ primary: null, comparison: null, cursor: 0 });
  load = (config: unknown, comparison?: unknown) => {
    const result = compare(config, comparison);
    if (result.ok) this.#commit({ ...result.value, cursor: 0 });
    return result;
  };
  get length() {
    return Math.max(
      this.#state.primary?.ticks.length ?? 0,
      this.#state.comparison?.ticks.length ?? 0,
    );
  }
  step = () => {
    if (this.#state.cursor < this.length)
      this.#commit({ ...this.#state, cursor: this.#state.cursor + 1 });
  };
  back = () => {
    if (this.#state.cursor > 0)
      this.#commit({ ...this.#state, cursor: this.#state.cursor - 1 });
  };
  reset = () => this.#commit({ ...this.#state, cursor: 0 });
  complete = () => this.#commit({ ...this.#state, cursor: this.length });
}
