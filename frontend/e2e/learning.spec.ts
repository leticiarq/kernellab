import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import catalog from '../src/content/learning/catalog';

test('local search, glossary and previous/next navigation', async ({
  page,
}) => {
  await page.goto('./#/learning');
  await page
    .getByLabel('Buscar aulas em português ou inglês')
    .fill('virtual memory');
  await page
    .getByRole('link', { name: 'RAM, swap e memória virtual', exact: true })
    .click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    'RAM, swap e memória virtual',
  );
  await page
    .getByRole('navigation', { name: 'Anterior e próxima aula' })
    .getByRole('link', { name: /Anterior/ })
    .click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    'Programas, processos e seus estados',
  );
  await page
    .getByRole('navigation', { name: 'Anterior e próxima aula' })
    .getByRole('link', { name: /Próxima/ })
    .click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    'RAM, swap e memória virtual',
  );
  await page
    .getByRole('link', { name: 'Consultar glossário', exact: true })
    .click();
  await page.getByLabel('Buscar termo').fill('parent process');
  await page.getByRole('link', { name: 'Estudar PPID' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    'Programas, processos e seus estados',
  );
  await page.goto('./#/learning');
  await page
    .getByLabel('Buscar aulas em português ou inglês')
    .fill('nonsensexyz');
  await expect(
    page.getByRole('heading', { name: 'Nenhuma aula encontrada' }),
  ).toBeVisible();
});

test('right/wrong feedback, conceptual comparison and local resume', async ({
  page,
}) => {
  const lesson = catalog.lessons[0];
  await page.goto(`./#/learning/${lesson.slug}`);
  await page
    .getByRole('button', { name: 'Registrar prática concluída' })
    .click();
  await expect(
    page.getByText(
      'Ainda falta conferir respostas corretas, comparar duas condições ou escrever a justificativa.',
    ),
  ).toBeVisible();
  for (const exercise of lesson.assessments) {
    const group = page.getByRole('group', { name: exercise.question });
    const form = group.locator('..');
    const wrong = exercise.options.find((o) => o.id !== exercise.correct)!;
    await group.getByRole('radio', { name: wrong.label, exact: true }).check();
    await form.getByRole('button', { name: 'Conferir resposta' }).click();
    await expect(page.getByText(wrong.feedback, { exact: true })).toBeVisible();
    const correct = exercise.options.find((o) => o.id === exercise.correct)!;
    await group
      .getByRole('radio', { name: correct.label, exact: true })
      .check();
    await form.getByRole('button', { name: 'Conferir resposta' }).click();
    await expect(
      page.getByText(correct.feedback, { exact: true }),
    ).toBeVisible();
  }
  const experiment = lesson.experiments[0];
  await page
    .getByLabel('Condição da atividade', { exact: true })
    .selectOption(experiment.variants[0].id);
  await page.getByRole('button', { name: 'Mostrar resultado e causa' }).click();
  await expect(
    page.getByText(experiment.variants[0].explanation, { exact: true }),
  ).toBeVisible();
  await page
    .getByLabel('Condição da atividade', { exact: true })
    .selectOption(experiment.variants[1].id);
  await page
    .getByLabel('Sua explicação da comparação')
    .fill(
      'Com duas aplicações, os recursos precisam de coordenação e limites de compartilhamento.',
    );
  await page
    .getByRole('button', { name: 'Registrar prática concluída' })
    .click();
  await expect(
    page.getByText('Prática registrada neste navegador.', { exact: true }),
  ).toBeVisible();
  await page
    .getByRole('navigation', { name: 'Seções da aula' })
    .getByRole('link', { name: 'Resultado e causa', exact: true })
    .click();
  await page.goto('./#/learning');
  await page.reload();
  await page.getByRole('link', { name: 'Retomar aula', exact: true }).click();
  await expect(page.locator('#lesson-cause')).toBeFocused();
  await expect(page.getByLabel('Sua explicação da comparação')).toHaveValue(
    /Com duas aplicações/,
  );
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
});

test('published complete lessons, planned modules and accessible responsive reading', async ({
  page,
}, testInfo) => {
  test.setTimeout(90000);
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto('./#/learning');
  if (testInfo.project.name === 'chromium')
    await page.screenshot({
      path: 'test-results/learning-index-1440.png',
      fullPage: true,
    });
  await expect(
    page.getByText('Planejado — sem aulas publicadas nesta versão.').first(),
  ).toBeVisible();
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const lesson of catalog.lessons) {
    await page.goto(`./#/learning/${lesson.slug}`);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(
      lesson.title,
    );
    await expect(
      page
        .getByRole('navigation', { name: 'Seções da aula' })
        .getByRole('link'),
    ).toHaveCount(12);
    for (const assessment of lesson.assessments)
      await expect(
        page.getByRole('group', { name: assessment.question }),
      ).toHaveCount(1);
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  }
  await page.goto(`./#/learning/${catalog.lessons[0].slug}`);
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
      if (testInfo.project.name === 'chromium')
        await page.screenshot({
          path: `test-results/learning-${theme}-${width}.png`,
          fullPage: true,
        });
    }
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  }
  await page.goto('./#/learning/unknown');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    'Página não encontrada',
  );
});
