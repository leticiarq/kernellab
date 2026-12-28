import { it, expect } from 'vitest';
import { render, screen, fireEvent, within } from '@testing-library/react';
import { ProcessManager } from '../features/processes/ProcessManager';
import { ProcessLearningLab } from '../features/processes/ProcessLearningLab';
import { ComputerStore } from '../simulators/ComputerStore';
const config = { id: 'ui', maxTicks: 30, eventLimit: 50 };
it('synchronizes tree, table, properties, wait results and independent sessions through the motor', () => {
  const free = new ComputerStore(config),
    integrated = new ComputerStore({ ...config, id: 'shared' });
  render(<ProcessManager free={free} integrated={integrated} />);
  fireEvent.click(screen.getByRole('button', { name: 'Carregar cenário' }));
  const tree = screen.getByRole('navigation', {
    name: 'Selecionar processo pela árvore',
  });
  fireEvent.click(within(tree).getByRole('button', { name: /PID 3/ }));
  const properties = screen.getByRole('region', {
    name: 'Propriedades do processo',
  });
  expect(
    within(properties).getByRole('heading', { name: /PID 3 · filho/ }),
  ).toBeInTheDocument();
  fireEvent.click(within(properties).getByRole('button', { name: 'Encerrar' }));
  expect(free.getSnapshot().processes.collected[0]).toMatchObject({
    pid: 3,
    ppid: 2,
    code: 0,
  });
  expect(within(tree).queryByRole('button', { name: /PID 3/ })).toBeNull();
  fireEvent.click(screen.getByRole('button', { name: 'Selecionar PID 2' }));
  expect(
    within(
      screen.getByRole('region', { name: 'Propriedades do processo' }),
    ).getAllByText('pronto', { exact: true })[0],
  ).toBeInTheDocument();
  fireEvent.change(screen.getByLabelText('Modo de sessão'), {
    target: { value: 'integrated' },
  });
  expect(
    screen.getByRole('status', { name: 'Relógio do inspetor' }),
  ).toHaveTextContent('0');
  expect(integrated.getSnapshot().processes.items).toHaveLength(1);
});
it('uses a real isolated engine for the slowdown lesson and resets its computed CPU counters', () => {
  render(<ProcessLearningLab />);
  fireEvent.click(screen.getByRole('button', { name: 'Tick no experimento' }));
  expect(screen.getByLabelText('CPU da aula')).toHaveTextContent('PID 2');
  fireEvent.click(screen.getByRole('button', { name: 'Suspender PID 2' }));
  fireEvent.click(screen.getByRole('button', { name: 'Tick no experimento' }));
  expect(screen.getByLabelText('CPU da aula')).toHaveTextContent('PID 3');
  expect(screen.getByLabelText('Tick da aula')).toHaveTextContent('2');
  fireEvent.click(
    screen.getByRole('button', { name: 'Reiniciar experimento' }),
  );
  expect(screen.getByLabelText('Tick da aula')).toHaveTextContent('0');
  expect(screen.getByLabelText('CPU da aula')).toHaveTextContent('ociosa');
});
