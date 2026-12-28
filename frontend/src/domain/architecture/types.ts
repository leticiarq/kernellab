export type NodeId =
  | 'application'
  | 'libraries'
  | 'user'
  | 'syscalls'
  | 'kernel'
  | 'processes'
  | 'memory'
  | 'files'
  | 'security'
  | 'network'
  | 'io'
  | 'drivers'
  | 'cpu'
  | 'ram'
  | 'disk';
export type ScenarioId =
  | 'read'
  | 'launch'
  | 'process'
  | 'memory'
  | 'keyboard'
  | 'write'
  | 'local'
  | 'exit';
export type Params = Readonly<{
  condition: 'available' | 'missing' | 'denied';
  cache: 'warm' | 'cold';
  amount: number;
}>;
export type TraceStep = Readonly<{
  id: string;
  title: string;
  active: readonly NodeId[];
  cause: string;
  result?: 'success' | 'failure';
  outcome?: string;
}>;
export type Trace = Readonly<{
  source: 'educational';
  version: 1;
  scenario: ScenarioId;
  params: Params;
  steps: readonly TraceStep[];
}>;
export type Frame = Readonly<{ cursor: number }>;
export type ExplorerState = Readonly<{
  trace: Trace;
  cursor: number;
  status: 'paused' | 'playing' | 'complete';
  speed: 500 | 1000 | 2000;
  history: readonly Frame[];
}>;
export type ExplorerAction =
  | { type: 'play' | 'pause' | 'advance' | 'step' | 'back' | 'reset' }
  | { type: 'speed'; value: 500 | 1000 | 2000 }
  | { type: 'configure'; scenario: string; params: unknown };
