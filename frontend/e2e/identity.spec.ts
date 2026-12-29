import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test('themes, accessible gallery, keyboard tabs, dialog focus and responsive layouts', async ({
  page,
}, testInfo) => {
  test.setTimeout(90000);
  await page.goto('./');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await page.getByRole('button', { name: 'Ativar tema escuro' }).click();
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const theme of ['dark', 'light']) {
    if (theme === 'light')
      await page.getByRole('button', { name: 'Ativar tema claro' }).click();
    for (const [route, heading] of [
      ['/', 'Entenda o sistema. Experimente cada camada.'],
      ['/learning/clock', 'Por que precisamos de um sistema operacional?'],
      ['/foundation', 'Fundação do kernel educacional'],
      ['/design-system', 'Uma linguagem para experimentar.'],
    ]) {
      await page.goto(`./#${route}`);
      await expect(page.locator('main')).toBeFocused();
      // O foco chega ao shell antes dos chunks de aula/galeria.
      await expect(
        page.getByRole('heading', { level: 1, name: heading, exact: true }),
      ).toBeVisible();
      for (const width of [360, 768, 1440]) {
        await page.setViewportSize({ width, height: 1000 });
        expect(
          await page.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth,
          ),
        ).toBe(true);
        const animation = await page
          .locator('body')
          .evaluate((el) => getComputedStyle(el).animationName);
        expect(animation).toBe('none');
        if (
          testInfo.project.name === 'chromium' &&
          (route === '/' || route === '/foundation') &&
          width !== 1440
        )
          await page.screenshot({
            path: `test-results/identity-${theme}-${route.replaceAll('/', '_')}-${width}.png`,
            fullPage: true,
          });
      }
      expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
      if (testInfo.project.name === 'chromium')
        await page.screenshot({
          path: `test-results/identity-${theme}-${route.replaceAll('/', '_') || 'home'}-1440.png`,
          fullPage: true,
        });
    }
    const opener = page.getByRole('button', { name: 'Abrir diálogo' });
    await opener.click();
    await expect(page.getByRole('dialog')).toBeVisible();
    await expect(
      page.getByRole('button', { name: 'Fechar', exact: true }),
    ).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(opener).toBeFocused();
    await page.getByRole('tab', { name: 'Aula', exact: true }).focus();
    await page.keyboard.press('ArrowRight');
    await expect(
      page.getByRole('tab', { name: 'Laboratório', exact: true }),
    ).toHaveAttribute('aria-selected', 'true');
    await page
      .getByRole('tab', { name: 'Virtual Computer', exact: true })
      .click();
    await page.getByLabel('Ação simulada').fill('tick');
    await page.getByLabel('Ação simulada').press('Enter');
    await expect(page.getByRole('status')).toContainText([
      '',
      'Relógio lógico: 1',
    ]);
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
    await page.getByRole('tab', { name: 'Investigação', exact: true }).click();
    await page
      .getByLabel('Hipótese e justificativa')
      .fill('O evento registra um tick do modelo.');
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  }
  await page.setViewportSize({ width: 360, height: 800 });
  const menu = page.getByRole('button', { name: 'Abrir navegação' });
  await menu.click();
  await page.getByRole('link', { name: 'Aprender', exact: true }).click();
  await expect(
    page.getByRole('button', { name: 'Abrir navegação' }),
  ).toHaveAttribute('aria-expanded', 'false');
  if (testInfo.project.name === 'chromium')
    await page.screenshot({
      path: 'test-results/identity-mobile-360.png',
      fullPage: true,
    });
});

test('semantic text and focus pairs meet contrast thresholds in both themes', async ({
  page,
}) => {
  await page.goto('./');
  for (const theme of ['light', 'dark']) {
    if (theme === 'dark')
      await page.getByRole('button', { name: 'Ativar tema escuro' }).click();
    const colors = await page.evaluate(() => {
      const s = getComputedStyle(document.documentElement);
      return Object.fromEntries(
        [
          'surface',
          'surface-raised',
          'surface-soft',
          'text',
          'muted',
          'primary',
          'accent',
          'success',
          'warning',
          'error',
          'focus',
          'on-primary',
          'terminal',
          'terminal-text',
          'terminal-muted',
          'signal',
          'diagram-core',
          'diagram-text',
        ].map((key) => [key, s.getPropertyValue(`--${key}`).trim()]),
      );
    });
    const luminance = (hex: string) => {
      if (hex.length === 4)
        hex =
          '#' +
          hex
            .slice(1)
            .split('')
            .map((c) => c + c)
            .join('');
      const rgb = [1, 3, 5]
        .map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
        .map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
      return rgb[0] * 0.2126 + rgb[1] * 0.7152 + rgb[2] * 0.0722;
    };
    const ratio = (a: string, b: string) => {
      const [low, high] = [luminance(colors[a]), luminance(colors[b])].sort(
        (a, b) => a - b,
      );
      return (high + 0.05) / (low + 0.05);
    };
    for (const bg of ['surface', 'surface-raised', 'surface-soft'])
      for (const fg of ['text', 'muted', 'primary', 'accent'])
        expect(ratio(fg, bg), `${theme}: ${fg}/${bg}`).toBeGreaterThanOrEqual(
          4.5,
        );
    for (const fg of ['success', 'warning', 'error'])
      expect(ratio(fg, 'surface')).toBeGreaterThanOrEqual(4.5);
    for (const [a, b] of [
      ['primary', 'on-primary'],
      ['terminal-text', 'terminal'],
      ['terminal-muted', 'terminal'],
      ['signal', 'terminal'],
      ['diagram-text', 'diagram-core'],
    ])
      expect(ratio(a, b)).toBeGreaterThanOrEqual(4.5);
    expect(ratio('focus', 'surface')).toBeGreaterThanOrEqual(3);
  }
});

test('saved sessions resume through the home and tooltip closes with Escape', async ({
  page,
}) => {
  await page.goto('./#/foundation');
  const a = page.getByRole('region', { name: 'Integrada A' });
  await a.getByRole('button', { name: 'Avançar um tick' }).click();
  await a.getByText('Exportação e persistência local', { exact: true }).click();
  await a.getByRole('button', { name: 'Salvar no navegador' }).click();
  await page.goto('./');
  await page.reload();
  await page.getByRole('button', { name: 'Retomar sessão salva' }).click();
  await expect(page.getByLabel('Relógio Integrada A')).toHaveText('1');
  await page.goto('./#/design-system');
  await page.getByRole('button', { name: 'Sobre as dicas' }).focus();
  await expect(page.getByRole('tooltip')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('tooltip')).toBeHidden();
});
