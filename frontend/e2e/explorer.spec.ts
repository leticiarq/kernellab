import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { nodes } from '../src/content/architectureNodes';

test('failure stops at the causal stage, back restores state, and reconfiguration clears the trace', async ({
  page,
}) => {
  await page.goto('./#/explorer');
  await expect(
    page.getByText(
      'Trace educacional declarativo, não execução nem captura do Linux real.',
    ),
  ).toBeVisible();
  const diagram = page.getByRole('region', {
    name: 'Diagrama em camadas selecionável',
  });
  await diagram.getByRole('button', { name: 'Memória', exact: true }).focus();
  await page.keyboard.press('Enter');
  await expect(
    page.getByRole('link', { name: 'Abrir aula: Memória' }),
  ).toBeVisible();
  await expect(page.getByLabel('Etapas exibidas')).toHaveText('0');
  await page.getByLabel('Condição').selectOption('denied');
  for (let i = 0; i < 5; i++)
    await page.getByRole('button', { name: 'Próximo passo' }).click();
  await expect(
    page.getByRole('region', { name: 'Descrição da etapa' }),
  ).toContainText('EACCES previsto');
  await expect(
    page.getByRole('button', { name: 'Próximo passo' }),
  ).toBeDisabled();
  await page.getByRole('button', { name: 'Voltar uma etapa' }).click();
  await expect(
    page.getByRole('region', { name: 'Descrição da etapa' }),
  ).not.toContainText('EACCES previsto');
  await page.getByLabel('Condição').selectOption('missing');
  await expect(page.getByLabel('Etapas exibidas')).toHaveText('0');
  for (let i = 0; i < 4; i++)
    await page.getByRole('button', { name: 'Próximo passo' }).click();
  await expect(
    page.getByRole('region', { name: 'Descrição da etapa' }),
  ).toContainText('ENOENT previsto');
  await page.getByLabel('Operação', { exact: true }).selectOption('memory');
  await expect(page.getByLabel('Condição')).toHaveValue('available');
  await expect(page.getByLabel('Etapas exibidas')).toHaveText('0');
  await page.getByRole('button', { name: 'Reiniciar trace' }).click();
  await expect(
    page.getByRole('button', { name: 'Voltar uma etapa' }),
  ).toBeDisabled();
  await page.getByLabel('Velocidade').selectOption('500');
  await page.getByRole('button', { name: 'Reproduzir', exact: true }).click();
  await expect(page.getByLabel('Etapas exibidas')).not.toHaveText('0');
  await page.getByRole('button', { name: 'Pausar', exact: true }).click();
  const count = await page.getByLabel('Etapas exibidas').textContent();
  await page.waitForTimeout(700);
  await expect(page.getByLabel('Etapas exibidas')).toHaveText(count!);
});

test('architecture lessons, comparisons, reduced motion and visual accessibility', async ({
  page,
}, testInfo) => {
  test.setTimeout(90000);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('./#/explorer');
  for (const theme of ['light', 'dark']) {
    if (theme === 'dark')
      await page.getByRole('button', { name: 'Ativar tema escuro' }).click();
    for (const width of [360, 768, 1440]) {
      await page.setViewportSize({ width, height: 1000 });
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      ).toBe(true);
      await expect(
        page.getByRole('button', { name: 'Próximo passo' }),
      ).toBeVisible();
      if (testInfo.project.name === 'chromium')
        await page.screenshot({
          path: `test-results/explorer-${theme}-${width}.png`,
          fullPage: true,
        });
    }
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  }
  await page.getByRole('tab', { name: 'Boot', exact: true }).click();
  await expect(page.getByText('Firmware', { exact: true })).toBeVisible();
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  await page.getByRole('tab', { name: 'Arquiteturas', exact: true }).focus();
  await page.keyboard.press('Enter');
  await expect(
    page.getByRole('heading', { name: 'Microkernel', exact: true }),
  ).toBeVisible();
  for (const node of nodes) {
    await page.goto(`./#/learning/architecture/${node.id}`);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(
      node.label,
    );
    await expect(
      page.getByRole('link', { name: 'Explorar este conceito' }),
    ).toHaveAttribute('href', `#/explorer?node=${node.id}`);
  }
  await page.getByRole('link', { name: 'Explorar este conceito' }).click();
  await expect(
    page.getByRole('link', { name: 'Abrir aula: Disco / armazenamento' }),
  ).toBeVisible();
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  await page.goto('./#/learning/architecture/not-a-node');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    'Página não encontrada',
  );
});
