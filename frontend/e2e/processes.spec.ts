import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test('real creation, state actions, matching wake, threads and keyboard tree selection', async ({
  page,
}) => {
  await page.goto('./#/processes');
  await page.getByText('Criar processo virtual', { exact: true }).click();
  await page.getByRole('textbox', { name: 'Nome', exact: true }).fill('editor');
  await page.getByLabel('Quantidade de threads').fill('2');
  await page.getByRole('button', { name: 'Criar no motor' }).click();
  const tree = page.getByRole('navigation', {
    name: 'Selecionar processo pela árvore',
  });
  const node = tree.getByRole('button', { name: /PID 2 · editor/ });
  await node.focus();
  await page.keyboard.press('Enter');
  const props = page.getByRole('region', { name: 'Propriedades do processo' });
  await expect(node).toHaveAttribute('aria-pressed', 'true');
  await expect(
    props.getByRole('button', { name: 'Retomar', exact: true }),
  ).toBeDisabled();
  await props.getByRole('button', { name: 'Iniciar', exact: true }).click();
  await page.getByRole('button', { name: 'Avançar tick de CPU' }).click();
  await props
    .getByRole('button', { name: 'Bloquear por evento', exact: true })
    .click();
  await expect(node).toHaveText(/pronto/);
  await props.getByRole('button', { name: 'Suspender', exact: true }).click();
  await props.getByLabel('Evento externo').fill('outro');
  await expect(
    props.getByRole('button', { name: 'Despertar evento', exact: true }),
  ).toBeDisabled();
  await props.getByLabel('Evento externo').fill('disco-pronto');
  await props
    .getByRole('button', { name: 'Despertar evento', exact: true })
    .click();
  await expect(node).toHaveText(/suspenso/);
  await props.getByRole('button', { name: 'Retomar', exact: true }).click();
  await page.getByRole('button', { name: 'Avançar tick de CPU' }).click();
  await expect(page.getByLabel('Processo na CPU')).toHaveText(/PID 2/);
  await expect(
    page
      .getByRole('table', { name: 'Tabela sincronizada com o motor' })
      .getByRole('row')
      .filter({ hasText: 'editor' }),
  ).toHaveText(/executando/);
});

test('wait, orphan and zombie scenarios update parentage and collected status without stale records', async ({
  page,
}) => {
  await page.goto('./#/processes');
  const table = page.getByRole('table', {
    name: 'Tabela sincronizada com o motor',
  });
  const props = page.getByRole('region', { name: 'Propriedades do processo' });
  await page.getByRole('button', { name: 'Carregar cenário' }).click();
  await page
    .getByRole('button', { name: 'Selecionar PID 3', exact: true })
    .click();
  await props.getByLabel('Status de saída').fill('9');
  await props.getByRole('button', { name: 'Encerrar', exact: true }).click();
  await expect(
    table.getByRole('button', { name: 'Selecionar PID 3', exact: true }),
  ).toHaveCount(0);
  await expect(
    page.getByRole('table', {
      name: 'Status já coletados (não são processos ativos)',
    }),
  ).toContainText('9');
  await page.getByLabel('Cenário de processos').selectOption('orphan');
  await page.getByRole('button', { name: 'Carregar cenário' }).click();
  await table
    .getByRole('button', { name: 'Selecionar PID 3', exact: true })
    .click();
  await expect(props).toContainText('Órfão vivo adotado pelo init virtual');
  await expect(
    table
      .getByRole('row')
      .filter({ hasText: 'filho vivo' })
      .getByRole('cell')
      .nth(1),
  ).toHaveText('1');
  await page.getByLabel('Cenário de processos').selectOption('zombie');
  await page.getByRole('button', { name: 'Carregar cenário' }).click();
  await table
    .getByRole('button', { name: 'Selecionar PID 3', exact: true })
    .click();
  await expect(props).toContainText('Zumbi: terminou, não executa');
  await expect(props).toContainText('Sem ações de execução');
  await page.getByRole('button', { name: 'Avançar tick de CPU' }).click();
  await expect(page.getByLabel('Processo na CPU')).toHaveText(/PID 2/);
  await table
    .getByRole('button', { name: 'Selecionar PID 2', exact: true })
    .click();
  await props
    .getByRole('button', { name: 'Esperar / coletar filho', exact: true })
    .click();
  await expect(
    table.getByRole('button', { name: 'Selecionar PID 3', exact: true }),
  ).toHaveCount(0);
  await page.getByRole('button', { name: 'Reset da sessão' }).click();
  await expect(table.getByRole('row')).toHaveCount(2);
  await expect(page.getByLabel('Relógio do Process Manager')).toHaveText('0');
});

test('CPU investigation, filters, integrated sharing, atomic import and real lesson experiment', async ({
  page,
}) => {
  await page.goto('./#/processes');
  await page.getByLabel('Cenário de processos').selectOption('cpu');
  await page.getByRole('button', { name: 'Carregar cenário' }).click();
  const tick = page.getByRole('button', { name: 'Avançar tick de CPU' });
  await tick.click();
  await tick.click();
  await page
    .getByLabel('Filtrar por nome, PID ou proprietário')
    .fill('interativa');
  await tick.click();
  await expect(page.getByLabel('Processo na CPU')).toHaveText(/PID 2/);
  await page.getByLabel('Filtrar por nome, PID ou proprietário').fill('');
  await page
    .getByRole('button', { name: 'Selecionar PID 2', exact: true })
    .click();
  await page.getByRole('button', { name: 'Suspender', exact: true }).click();
  await tick.click();
  await expect(page.getByLabel('Processo na CPU')).toHaveText(/PID 3/);
  await page.getByLabel('Modo de sessão').selectOption('integrated');
  await expect(page.getByLabel('Relógio do Process Manager')).toHaveText('0');
  await page.getByRole('button', { name: 'Carregar cenário' }).click();
  await tick.click();
  await page.getByRole('button', { name: 'Tick pelo inspetor' }).click();
  await expect(page.getByLabel('Relógio do Process Manager')).toHaveText('2');
  await page
    .getByRole('link', {
      name: 'Abrir o mesmo computador virtual em outra vista',
    })
    .click();
  await expect(page.getByLabel('Relógio do inspetor')).toHaveText('2');
  await page.getByRole('button', { name: 'Tick pelo inspetor' }).click();
  await page
    .getByRole('link', {
      name: 'Abrir Process Manager (selecione modo integrado)',
    })
    .click();
  await expect(page.getByLabel('Relógio do Process Manager')).toHaveText('4');
  await page.getByLabel('Modo de sessão').selectOption('integrated');
  await expect(page.getByLabel('Relógio do Process Manager')).toHaveText('3');
  await page
    .getByText('Exportar / importar computador virtual', { exact: true })
    .click();
  await page.getByLabel('JSON do computador').fill('{');
  await page.getByRole('button', { name: 'Importar computador' }).click();
  await expect(
    page.getByText('JSON malformado.', { exact: true }),
  ).toBeVisible();
  await expect(page.getByLabel('Relógio do Process Manager')).toHaveText('3');
  await page
    .getByRole('link', { name: 'Atividade: investigar lentidão' })
    .click();
  await page.getByRole('button', { name: 'Tick no experimento' }).click();
  await expect(page.getByLabel('CPU da aula')).toHaveText('PID 2');
  await page.getByRole('button', { name: 'Suspender PID 2' }).click();
  await page.getByRole('button', { name: 'Tick no experimento' }).click();
  await expect(page.getByLabel('CPU da aula')).toHaveText('PID 3');
});

test('responsive process panels, dark/light contrast and reduced motion', async ({
  page,
}, testInfo) => {
  test.setTimeout(90000);
  await page.goto('./#/processes');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.getByLabel('Cenário de processos').selectOption('zombie');
  await page.getByRole('button', { name: 'Carregar cenário' }).click();
  await page
    .getByRole('button', { name: 'Selecionar PID 3', exact: true })
    .click();
  await page
    .getByText('Diagrama e regras de transição', { exact: true })
    .click();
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
      expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
      await page.evaluate(() => window.scrollTo(0, 0));
      if (testInfo.project.name === 'chromium')
        await page.screenshot({
          path: `test-results/processes-${theme}-${width}.png`,
          fullPage: true,
        });
    }
  }
});
