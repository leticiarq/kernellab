import { it, expect, vi, afterEach } from 'vitest';
import { render, screen, fireEvent, act, within } from '@testing-library/react';
import { OSExplorer } from '../features/explorer/OSExplorer';
import { nodes, getNode } from '../content/architectureNodes';
afterEach(() => vi.useRealTimers());
it('selects nodes without advancing and exposes lesson links and textual details', () => {
  render(<OSExplorer />);
  const diagram = within(
    screen.getByRole('region', { name: 'Diagrama em camadas selecionável' }),
  );
  fireEvent.click(diagram.getByRole('button', { name: 'Memória' }));
  expect(screen.getByLabelText('Etapas exibidas')).toHaveTextContent('0');
  expect(
    screen.getByRole('link', { name: 'Abrir aula: Memória' }),
  ).toHaveAttribute('href', '#/learning/architecture/memory');
  for (const node of nodes) {
    expect(
      node.what && node.responsibility && node.example && node.reference,
    ).toBeTruthy();
    for (const related of node.relations)
      expect(getNode(related)).toBeDefined();
  }
});
it('timer advances only while playing, speed is respected and back restores the prior frame', () => {
  vi.useFakeTimers();
  render(<OSExplorer />);
  fireEvent.change(screen.getByLabelText('Velocidade'), {
    target: { value: '2000' },
  });
  fireEvent.click(screen.getByRole('button', { name: 'Reproduzir' }));
  act(() => vi.advanceTimersByTime(1999));
  expect(screen.getByLabelText('Etapas exibidas')).toHaveTextContent('0');
  act(() => vi.advanceTimersByTime(1));
  expect(screen.getByLabelText('Etapas exibidas')).toHaveTextContent('1');
  fireEvent.click(screen.getByRole('button', { name: 'Pausar' }));
  act(() => vi.advanceTimersByTime(8000));
  expect(screen.getByLabelText('Etapas exibidas')).toHaveTextContent('1');
  fireEvent.click(screen.getByRole('button', { name: 'Voltar uma etapa' }));
  expect(screen.getByLabelText('Etapas exibidas')).toHaveTextContent('0');
});
it('parameter and scenario changes clear playback, results and history', () => {
  render(<OSExplorer />);
  fireEvent.click(screen.getByRole('button', { name: 'Próximo passo' }));
  fireEvent.change(screen.getByLabelText('Condição'), {
    target: { value: 'denied' },
  });
  expect(screen.getByLabelText('Etapas exibidas')).toHaveTextContent('0');
  expect(
    screen.getByRole('button', { name: 'Voltar uma etapa' }),
  ).toBeDisabled();
  fireEvent.click(screen.getByRole('button', { name: 'Reproduzir' }));
  fireEvent.change(screen.getByLabelText('Operação'), {
    target: { value: 'memory' },
  });
  expect(screen.getByLabelText('Condição')).toHaveValue('available');
  expect(screen.getByLabelText('Etapas exibidas')).toHaveTextContent('0');
  expect(screen.getByRole('button', { name: 'Reproduzir' })).toBeEnabled();
  fireEvent.click(screen.getByRole('button', { name: 'Próximo passo' }));
  fireEvent.click(screen.getByRole('button', { name: 'Reiniciar trace' }));
  expect(screen.getByLabelText('Etapas exibidas')).toHaveTextContent('0');
});
