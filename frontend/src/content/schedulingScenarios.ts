import type { Task } from '../domain/scheduling/types';
export const schedulingScenarios = {
  reference: {
    title: 'Três tarefas: longa, média e curta',
    goal: 'Preveja quem termina primeiro sob FCFS, SJF e SRTF; compare depois com Round Robin, quantum 2.',
    tasks: [
      { id: 'P1', arrivalTick: 0, burstTicks: 5, priority: 3 },
      { id: 'P2', arrivalTick: 1, burstTicks: 3, priority: 2 },
      { id: 'P3', arrivalTick: 2, burstTicks: 1, priority: 1 },
    ],
  },
  idle: {
    title: 'CPU ociosa entre chegadas',
    goal: 'O tempo sem tarefas elegíveis também faz parte do intervalo de utilização.',
    tasks: [
      { id: 'A', arrivalTick: 3, burstTicks: 1, priority: 0 },
      { id: 'B', arrivalTick: 7, burstTicks: 2, priority: 0 },
    ],
  },
  ties: {
    title: 'Empate e ID estável',
    goal: 'Inverta as linhas e confira que chegada e ID, não a posição na tabela, decidem o empate.',
    tasks: [
      { id: 'B', arrivalTick: 0, burstTicks: 2, priority: 0 },
      { id: 'A', arrivalTick: 0, burstTicks: 2, priority: 0 },
    ],
  },
  boundary: {
    title: 'Chegada no limite do quantum',
    goal: 'Use Round Robin com quantum 2: B chega no tick 2 antes de A voltar ao fim da fila.',
    tasks: [
      { id: 'A', arrivalTick: 0, burstTicks: 4, priority: 0 },
      { id: 'B', arrivalTick: 2, burstTicks: 1, priority: 0 },
    ],
  },
  free: {
    title: 'Carga livre',
    goal: 'Adicione suas tarefas e preveja o resultado antes de calcular.',
    tasks: [],
  },
} satisfies Record<string, { title: string; goal: string; tasks: Task[] }>;
