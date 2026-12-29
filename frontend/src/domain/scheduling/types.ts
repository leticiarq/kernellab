export const policies = [
  'fcfs',
  'sjf',
  'srtf',
  'rr',
  'priority',
  'priority-preemptive',
] as const;
export type Policy = (typeof policies)[number];
export const policyNames: Record<Policy, string> = {
  fcfs: 'FCFS',
  sjf: 'SJF não preemptivo',
  srtf: 'SRTF',
  rr: 'Round Robin',
  priority: 'Prioridade não preemptiva',
  'priority-preemptive': 'Prioridade preemptiva',
};
export interface Settings {
  policy: Policy;
  quantum?: number;
}
export interface Task {
  id: string;
  arrivalTick: number;
  burstTicks: number;
  priority: number;
}
export interface ScheduleConfig extends Settings {
  tasks: Task[];
  maxTicks: number;
}
export interface Candidate extends Task {
  remaining: number;
}
export interface DispatchMemory {
  running: string | null;
  ready: string[];
  used: number;
}
export interface Decision extends DispatchMemory {
  reason: string;
  expired: boolean;
  preempted: string | null;
}
export interface Tick {
  start: number;
  end: number;
  running: string | null;
  ready: string[];
  arrivals: string[];
  reason: string;
}
export interface ScheduleEvent {
  id: string;
  sequence: number;
  at: number;
  type:
    | 'arrived'
    | 'completed'
    | 'preempted'
    | 'quantum-expired'
    | 'selected'
    | 'idle';
  task?: string;
}
export interface ScheduleRun {
  config: ScheduleConfig;
  ticks: Tick[];
  events: ScheduleEvent[];
  status: 'complete' | 'limited';
}
export interface Slice {
  start: number;
  end: number;
  running: string | null;
}
export interface TaskMetrics extends Task {
  consumed: number;
  firstRun: number | null;
  completion: number | null;
  turnaround: number | null;
  response: number | null;
  waiting: number | null;
}
export interface ScheduleView {
  clock: number;
  last: Tick | null;
  slices: Slice[];
  tasks: TaskMetrics[];
  completed: number;
  useful: number;
  utilization: number | null;
  throughput: number | null;
  averageWaiting: number | null;
  averageTurnaround: number | null;
  averageResponse: number | null;
  status: 'ready' | 'running' | 'complete' | 'limited';
}
