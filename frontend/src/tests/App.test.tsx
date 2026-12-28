import { it, expect } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { App } from '../app/App';
it('UI uses the engine store across integrated views, reset and replay', async () => {
  window.location.hash = '#/foundation';
  render(<App />);
  const user = userEvent.setup();
  const a = within(screen.getByRole('region', { name: 'Integrada A' }));
  await user.click(a.getByRole('button', { name: 'Avançar um tick' }));
  expect(screen.getByLabelText('Relógio Integrada B')).toHaveTextContent('1');
  expect(screen.getByLabelText('Relógio Independente')).toHaveTextContent('0');
  await user.click(
    a.getByRole('button', { name: 'Reproduzir desde o início' }),
  );
  expect(screen.getByLabelText('Relógio Integrada A')).toHaveTextContent('1');
  await user.click(a.getByRole('button', { name: 'Reiniciar' }));
  expect(screen.getByLabelText('Relógio Integrada B')).toHaveTextContent('0');
});
