import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
test('static subdirectory navigation, isolation, keyboard and recovery', async ({
  page,
}) => {
  await page.goto('./');
  await page.getByRole('link', { name: 'Criar sessões de exemplo' }).click();
  const a = page.getByRole('region', { name: 'Integrada A' });
  const tick = a.getByRole('button', { name: 'Avançar um tick' });
  await tick.focus();
  await page.keyboard.press('Enter');
  await expect(page.getByLabel('Relógio Integrada B')).toHaveText('1');
  await expect(page.getByLabel('Relógio Independente')).toHaveText('0');
  await page.reload();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    'Fundação do kernel educacional',
  );
  for (const width of [360, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth,
      ),
    ).toBe(true);
    await expect(tick).toBeVisible();
  }
  const audit = await new AxeBuilder({ page }).analyze();
  expect(audit.violations).toEqual([]);
  await page.goto('./#/missing');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    'Página não encontrada',
  );
  await page.getByRole('link', { name: 'Voltar ao início' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toContainText(
    'Entenda o sistema.',
  );
});
