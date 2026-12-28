import type { SchedulingPolicy, ProcessState } from './types';
/** Provisional process-level FIFO, non-preemptive; priority is not consulted. */
export const provisionalFIFO: SchedulingPolicy = Object.freeze({
  id: 'provisional-fifo',
  select: (state: ProcessState) => state.running ?? state.ready[0] ?? null,
});
