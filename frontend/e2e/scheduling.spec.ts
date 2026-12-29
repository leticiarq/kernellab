import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
test('six algorithm oracles, same-load comparison, quantum visibility and reversible trace', async ({
  page,
}) => {
  await page.goto('./#/scheduling');
  await expect(page.getByLabel('Quantum A', { exact: true })).toHaveCount(0);
  await page.getByRole('button', { name: 'Calcular e reiniciar' }).click();
  await page.getByRole('button', { name: 'Mostrar execução completa' }).click();
  const a = page.getByRole('table', {
      name: 'Métricas por tarefa · Execução A',
    }),
    b = page.getByRole('table', { name: 'Métricas por tarefa · Execução B' });
  for (const [row, expected] of [
    [1, 5],
    [2, 8],
    [3, 9],
  ])
    await expect(
      a.getByRole('row').nth(row).getByRole('cell').nth(4),
    ).toHaveText(String(expected));
  for (const [row, expected] of [
    [1, 9],
    [2, 8],
    [3, 5],
  ])
    await expect(
      b.getByRole('row').nth(row).getByRole('cell').nth(4),
    ).toHaveText(String(expected));
  await expect(page.getByLabel('Burst da tarefa 1')).toHaveValue('5');
  await page.getByRole('button', { name: 'Voltar passo' }).click();
  await expect(page.getByLabel('Tick Execução A')).toHaveText('8');
  await page.getByRole('button', { name: 'Reiniciar reprodução' }).click();
  await expect(page.getByLabel('Tick Execução A')).toHaveText('0');
  for (const [policy, ends] of [
    ['sjf', [5, 9, 6]],
    ['srtf', [9, 5, 3]],
    ['priority', [5, 9, 6]],
    ['priority-preemptive', [9, 5, 3]],
    ['rr', [9, 8, 5]],
  ] as const) {
    await page.getByLabel('Algoritmo A', { exact: true }).selectOption(policy);
    await expect(page.getByLabel('Tick Execução A')).toHaveCount(0);
    if (policy === 'rr')
      await page.getByLabel('Quantum A', { exact: true }).fill('2');
    await page.getByRole('button', { name: 'Calcular e reiniciar' }).click();
    await page
      .getByRole('button', { name: 'Mostrar execução completa' })
      .click();
    for (let i = 0; i < 3; i++)
      await expect(
        a
          .getByRole('row')
          .nth(i + 1)
          .getByRole('cell')
          .nth(4),
      ).toHaveText(String(ends[i]));
  }
  await expect(
    page.getByRole('button', { name: 'Passo de CPU' }),
  ).toBeDisabled();
});
test('guided quantum boundary, idle interval, empty input and bounded partial metrics', async ({
  page,
}) => {
  await page.goto('./#/scheduling');
  await page.getByLabel('Comparar lado a lado na mesma carga').uncheck();
  await page.getByLabel('Cenário de escalonamento').selectOption('boundary');
  await page.getByLabel('Algoritmo A', { exact: true }).selectOption('rr');
  await page.getByLabel('Quantum A', { exact: true }).fill('2');
  await page.getByRole('button', { name: 'Calcular e reiniciar' }).click();
  for (let i = 0; i < 3; i++)
    await page.getByRole('button', { name: 'Passo de CPU' }).click();
  await expect(page.getByLabel('CPU Execução A', { exact: true })).toHaveText(
    'B',
  );
  await page.getByText('Consultar fatias como tabela', { exact: true }).click();
  await expect(
    page
      .getByRole('table', { name: 'Fatias exibidas · Execução A' })
      .getByRole('row'),
  ).toHaveCount(3);
  await page.getByLabel('Cenário de escalonamento').selectOption('free');
  await page.getByRole('button', { name: 'Calcular e reiniciar' }).click();
  await expect(page.getByRole('alert')).toContainText(
    'Informe de 1 a 100 tarefas',
  );
  await page.getByRole('button', { name: 'Adicionar tarefa' }).click();
  await page.getByLabel('Chegada da tarefa 1').fill('3');
  await page.getByRole('button', { name: 'Calcular e reiniciar' }).click();
  await page.getByRole('button', { name: 'Mostrar execução completa' }).click();
  await expect(
    page.getByRole('region', { name: 'Execução A', exact: true }),
  ).toContainText('25%');
  await expect(page.getByLabel('Tick Execução A')).toHaveText('4');
  await page.getByLabel('Cenário de escalonamento').selectOption('reference');
  await page.getByLabel('Limite de ticks').fill('2');
  await page.getByRole('button', { name: 'Calcular e reiniciar' }).click();
  await page.getByRole('button', { name: 'Mostrar execução completa' }).click();
  await expect(
    page.getByText('Interrompido no limite', { exact: false }),
  ).toBeVisible();
  const table = page.getByRole('table', {
    name: 'Métricas por tarefa · Execução A',
  });
  await expect(
    table.getByRole('row').nth(1).getByRole('cell').nth(4),
  ).toHaveText('—');
  await page
    .getByRole('link', { name: 'Estudar escalonamento e métricas' })
    .click();
  await page.getByRole('button', { name: 'Mostrar execução completa' }).click();
  await expect(page.getByLabel('Tick Experimento da aula')).toHaveText('9');
  await page.getByLabel('Algoritmo da aula').selectOption('srtf');
  await page
    .getByRole('button', { name: 'Aplicar política no experimento' })
    .click();
  await page.getByRole('button', { name: 'Mostrar execução completa' }).click();
  await expect(
    page
      .getByRole('table', { name: 'Métricas por tarefa · Experimento da aula' })
      .getByRole('row')
      .nth(3)
      .getByRole('cell')
      .nth(4),
  ).toHaveText('3');
});
test('integrated round robin preserves block/suspend, completes wait and stays separate from playground', async ({
  page,
}) => {
  await page.goto('./#/scheduling');
  await page.getByRole('button', { name: 'Calcular e reiniciar' }).click();
  await page.getByRole('button', { name: 'Passo de CPU' }).click();
  await page
    .getByRole('link', { name: 'Configurar a política no Process Manager' })
    .click();
  await page.getByLabel('Modo de sessão').selectOption('integrated');
  await page.getByLabel('Cenário de processos').selectOption('cpu');
  await page.getByRole('button', { name: 'Carregar cenário' }).click();
  await page
    .getByText('Política de CPU do Process Manager', { exact: true })
    .click();
  await page.getByLabel('Algoritmo integrado').selectOption('rr');
  await page.getByLabel('Quantum integrado').fill('1');
  await page.getByLabel('Burst adicional padrão').fill('2');
  await page
    .getByRole('button', { name: 'Aplicar política e novos orçamentos' })
    .click();
  const tick = page.getByRole('button', { name: 'Avançar tick de CPU' });
  await tick.click();
  await expect(page.getByLabel('Processo na CPU')).toHaveText(/PID 2/);
  await tick.click();
  await expect(page.getByLabel('Processo na CPU')).toHaveText(/PID 3/);
  await page
    .getByRole('button', { name: 'Selecionar PID 2', exact: true })
    .click();
  const properties = page.getByRole('region', {
    name: 'Propriedades do processo',
  });
  await properties
    .getByRole('button', { name: 'Bloquear por evento', exact: true })
    .click();
  await tick.click();
  await tick.click();
  await expect(page.getByLabel('Processo na CPU')).toHaveText('ociosa');
  await expect(properties).toContainText('bloqueado');
  await properties
    .getByRole('button', { name: 'Suspender', exact: true })
    .click();
  await properties
    .getByRole('button', { name: 'Despertar evento', exact: true })
    .click();
  await tick.click();
  await expect(properties).toContainText('suspenso');
  await properties
    .getByRole('button', { name: 'Retomar', exact: true })
    .click();
  await tick.click();
  await expect(properties).toContainText('Zumbi: terminou, não executa');
  await page.getByRole('button', { name: 'Reset da sessão' }).click();
  await page.getByLabel('Cenário de processos').selectOption('wait');
  await page.getByRole('button', { name: 'Carregar cenário' }).click();
  await page.getByLabel('Algoritmo integrado').selectOption('srtf');
  await page.getByLabel('Orçamento adicional do PID 3').fill('1');
  await page
    .getByRole('button', { name: 'Aplicar política e novos orçamentos' })
    .click();
  await tick.click();
  await expect(
    page.getByRole('button', { name: 'Selecionar PID 3', exact: true }),
  ).toHaveCount(0);
  await page.getByLabel('Modo de sessão').selectOption('free');
  await expect(page.getByLabel('Relógio do Process Manager')).toHaveText('0');
  await page
    .getByRole('link', {
      name: 'Abrir playground independente e comparar cargas sem I/O',
    })
    .click();
  await expect(page.getByLabel('Tick Execução A')).toHaveText('1');
});
test('accessible Gantt scale, keyboard, both themes and responsive comparison', async ({
  page,
}, testInfo) => {
  test.setTimeout(90000);
  await page.goto('./#/scheduling');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.getByRole('button', { name: 'Calcular e reiniciar' }).click();
  await page.getByRole('button', { name: 'Passo de CPU' }).focus();
  await page.keyboard.press('Enter');
  await expect(page.getByLabel('Tick Execução A')).toHaveText('1');
  await page.getByRole('button', { name: 'Mostrar execução completa' }).click();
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
          path: `test-results/scheduling-${theme}-${width}.png`,
          fullPage: true,
        });
    }
  }
  await page.goto('./#/scheduling-missing');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    'Página não encontrada',
  );
});
