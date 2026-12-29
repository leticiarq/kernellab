import { it, expect } from 'vitest';
import { render, screen, fireEvent, within, act } from '@testing-library/react';
import { SchedulingPlayground } from '../features/scheduling/SchedulingPlayground';
import { SchedulingStore } from '../simulators/SchedulingStore';
import { ProcessSchedulerPanel } from '../features/scheduling/ProcessSchedulerPanel';
import { ComputerStore } from '../simulators/ComputerStore';
import { processScenarios } from '../content/processScenarios';
it('edits workload, shares its immutable copy across comparisons, and clears traces on changes', () => {
  const store = new SchedulingStore();
  render(<SchedulingPlayground store={store} />);
  fireEvent.click(screen.getByRole('button', { name: 'Calcular e reiniciar' }));
  fireEvent.click(
    screen.getByRole('button', { name: 'Mostrar execução completa' }),
  );
  expect(screen.getByLabelText('Tick Execução A')).toHaveTextContent('9');
  expect(store.getSnapshot().comparison?.config.tasks).toEqual(
    store.getSnapshot().primary?.config.tasks,
  );
  fireEvent.click(screen.getByRole('button', { name: 'Voltar passo' }));
  expect(screen.getByLabelText('Tick Execução A')).toHaveTextContent('8');
  fireEvent.change(screen.getByLabelText('Burst da tarefa 1'), {
    target: { value: '2' },
  });
  expect(store.getSnapshot().primary).toBeNull();
  fireEvent.click(screen.getByRole('button', { name: 'Calcular e reiniciar' }));
  expect(store.getSnapshot().primary?.config.tasks[0].burstTicks).toBe(2);
  expect(screen.getByLabelText('Tick Execução B')).toHaveTextContent('0');
  fireEvent.change(screen.getByLabelText('Cenário de escalonamento'), {
    target: { value: 'free' },
  });
  expect(screen.queryByLabelText('Tick Execução A')).not.toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Passo de CPU' })).toBeDisabled();
  fireEvent.click(screen.getByRole('button', { name: 'Calcular e reiniciar' }));
  expect(screen.getByRole('alert')).toHaveTextContent(
    'Informe de 1 a 100 tarefas',
  );
});
it('configures the actual computer without unblocking a waiting parent', () => {
  const store = new ComputerStore({
    id: 'ui-scheduler',
    maxTicks: 10,
    eventLimit: 50,
  });
  store.replay(processScenarios.wait.actions);
  render(<ProcessSchedulerPanel store={store} report={() => {}} />);
  fireEvent.change(screen.getByLabelText('Orçamento adicional do PID 3'), {
    target: { value: '1' },
  });
  fireEvent.click(
    screen.getByRole('button', { name: 'Aplicar política e novos orçamentos' }),
  );
  expect(
    store.getSnapshot().processes.items.find((p) => p.pid === 2)?.state,
  ).toBe('bloqueado');
  act(() => {
    store.dispatch({ type: 'tick' });
  });
  expect(store.getSnapshot().processes.collected[0].pid).toBe(3);
  expect(
    within(
      screen.getByRole('table', { name: 'Orçamentos atuais do scheduler' }),
    ).queryByText('3'),
  ).toBeNull();
});
