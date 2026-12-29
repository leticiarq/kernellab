import type { ComputerAction } from '../domain/processes/types';
const create = (ppid: number, name: string): ComputerAction => ({
  type: 'process.create',
  ppid,
  name,
  owner: 'aluno',
  memoryKiB: 128,
  priority: 0,
  threads: 1,
});
export const processScenarios = {
  wait: {
    title: 'Pai aguarda filho',
    goal: 'Encerre o filho PID 3 e observe a liberação da espera e a coleta do status pelo pai 2.',
    actions: [
      create(1, 'pai'),
      { type: 'process.start', pid: 2 },
      create(2, 'filho'),
      { type: 'process.start', pid: 3 },
      { type: 'process.wait', pid: 2, child: 3 },
    ],
  },
  orphan: {
    title: 'Órfão',
    goal: 'O pai PID 2 terminou; o filho vivo 3 foi adotado pelo init. Compare PPID atual e o evento de adoção.',
    actions: [
      create(1, 'pai'),
      { type: 'process.start', pid: 2 },
      create(2, 'filho vivo'),
      { type: 'process.start', pid: 3 },
      { type: 'process.terminate', pid: 2, code: 0 },
    ],
  },
  zombie: {
    title: 'Zumbi',
    goal: 'O filho 3 está terminado. Selecione o pai 2 e espere/colete o filho para liberar o registro pendente; ticks não executam um zumbi.',
    actions: [
      create(1, 'pai'),
      { type: 'process.start', pid: 2 },
      create(2, 'filho terminado'),
      { type: 'process.start', pid: 3 },
      { type: 'process.terminate', pid: 3, code: 7 },
    ],
  },
  cpu: {
    title: 'CPU-bound e lentidão',
    goal: 'Avance três ticks: o worker 2 conserva a CPU. Suspenda-o e avance outro tick para observar o processo 3. Prioridade não é usada na política provisória.',
    actions: [
      create(1, 'worker CPU-bound'),
      { type: 'process.start', pid: 2 },
      create(1, 'tarefa interativa'),
      { type: 'process.start', pid: 3 },
    ],
  },
} satisfies Record<
  string,
  { title: string; goal: string; actions: ComputerAction[] }
>;
export type ProcessScenarioId = keyof typeof processScenarios;
