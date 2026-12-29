import type { ConfigureScheduler } from '../scheduling/configuration';
import type { IntegratedSchedule } from '../scheduling/integrated';
import type { Snapshot, Config } from '../types';
export type ExecutionState =
  'novo' | 'pronto' | 'executando' | 'bloqueado' | 'suspenso' | 'terminado';
export interface VirtualThread {
  tid: number;
  state: ExecutionState;
  cpuTicks: number;
  event?: string;
  waitChild?: number;
  resumeState?: 'pronto' | 'bloqueado';
}
export interface VirtualProcess {
  pid: number;
  ppid: number;
  name: string;
  owner: string;
  state: ExecutionState;
  memoryKiB: number;
  priority: number;
  cpuTicks: number;
  threads: VirtualThread[];
  descriptors: null;
  orphaned: boolean;
  exitCode?: number;
}
export interface CollectedStatus {
  pid: number;
  ppid: number;
  code: number;
  cpuTicks: number;
}
export interface ProcessState {
  items: VirtualProcess[];
  ready: number[];
  running: number | null;
  nextPid: number;
  nextTid: number;
  collected: CollectedStatus[];
}
export type ProcessAction =
  | {
      type: 'process.create';
      ppid: number;
      name: string;
      owner: string;
      memoryKiB: number;
      priority: number;
      threads: number;
    }
  | {
      type: 'process.start' | 'process.suspend' | 'process.resume';
      pid: number;
    }
  | { type: 'process.block'; pid: number; tid?: number; event: string }
  | { type: 'process.wake'; pid: number; event: string }
  | { type: 'process.terminate'; pid: number; code: number }
  | { type: 'process.wait'; pid: number; child: number };
export type ComputerAction =
  ProcessAction | { type: 'tick' } | ConfigureScheduler;
export interface EventDraft {
  type: string;
  pid?: number;
  tid?: number;
  message: string;
}
export interface ProcessEvent extends EventDraft {
  id: string;
  sequence: number;
  clock: number;
  source: 'virtual-computer';
}
export interface ComputerState {
  kernel: Snapshot;
  processes: ProcessState;
  events: ProcessEvent[];
  nextEvent: number;
  journal: ComputerAction[];
  journalBytes: number;
  scheduling?: IntegratedSchedule;
}
export type ComputerConfig = Config;
export interface SchedulingPolicy {
  readonly id: string;
  select(state: Readonly<ProcessState>): number | null;
}
