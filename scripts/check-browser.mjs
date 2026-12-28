import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
const browser = await chromium.launch({ channel: 'chrome', headless: true });
const base = process.env.PREVIEW_URL || 'http://127.0.0.1:8174/lynvo/';
await mkdir('test-results', { recursive: true });
const results = [];
const failures = [];
try {
  for (const locale of ['en-US', 'pt-BR', 'es-ES']) {
    for (const colorScheme of ['light', 'dark']) {
      for (const width of [320, 390, 768, 1024, 1440]) {
        const context = await browser.newContext({ locale, colorScheme, viewport: { width, height: 900 }, reducedMotion: 'reduce' });
        const page = await context.newPage();
        page.on('pageerror', e => failures.push(e.message));
        page.on('response', response => { if (response.status() >= 400) failures.push(`${response.status()} ${response.url()}`); });
        await page.goto(base);
        await page.evaluate(() => document.fonts.ready);
        const lang = locale === 'pt-BR' ? 'pt-BR' : locale.startsWith('es') ? 'es' : 'en';
        assert.equal(await page.locator('html').getAttribute('lang'), lang);
        assert.equal(await page.locator('html').getAttribute('data-theme'), colorScheme);
        assert.equal(await page.locator('#language').inputValue(), lang);
        assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false, `Horizontal overflow at ${locale}/${colorScheme}/${width}`);
        assert(await page.evaluate(() => document.fonts.check('16px Nunito')));
        assert.equal(await page.locator('.store-soon').count(), 2);
        const policyPage = { en: 'index.html', 'pt-BR': 'pt-br.html', es: 'es.html' };
        assert.equal(await page.locator('a[href*="lynvo-privacy/"]').getAttribute('href'), `https://matheusdepaula.github.io/lynvo-privacy/${policyPage[lang]}`);
        if (lang === 'es') {
          assert.equal(await page.locator('title').innerText(), 'Lynvo — Finanzas personales, simples y sin conexión');
          assert.equal(await page.locator('#nav').getAttribute('aria-label'), 'Navegación principal');
          assert.equal(await page.locator('html').getAttribute('lang'), 'es');
          assert(await page.locator('[data-es]').evaluateAll(nodes => nodes.every(el => (el.tagName === 'META' ? el.content : el.textContent) === el.dataset.es)));
        }
        for (let i = 0; i < 6; i++) {
          await page.locator(`[data-month="${i}"]`).click();
          assert.equal(await page.locator('[data-month][aria-pressed="true"]').count(), 1);
          const expected = lang === 'pt-BR' ? ['4.280,50', '2.850,00', '3.260,00', '3.700,00', '3.850,00', '4.400,00'][i] : ['4,280.50', '2,850.00', '3,260.00', '3,700.00', '3,850.00', '4,400.00'][i];
          assert((await page.locator('[data-forecast="margin"]').innerText()).includes(expected));
        }
        await page.locator('[data-month="0"]').click();
        await page.locator('#privacy').click();
        assert.equal(await page.locator('#privacy').getAttribute('aria-pressed'), 'true');
        assert(await page.locator('[data-value]').evaluateAll(nodes => nodes.every(node => node.textContent === '••••')));
        assert(await page.locator('[data-graph]').evaluateAll(nodes => nodes.every(node => node.hidden && getComputedStyle(node).display === 'none')));
        const maskedAX = await page.locator('body').ariaSnapshot();
        assert(!/\d+[.,]?\d*%|\$[\d]|R\$\s*[\d]|4,280|4\.280|View all six|Ver os valores|Ver los importes/.test(maskedAX), `Sensitive numbers in accessibility tree at ${locale}/${width}`);
        for (const next of ['en', 'pt-BR', 'es']) {
          await page.locator('#language').selectOption(next);
          assert(await page.locator('[data-value]').evaluateAll(nodes => nodes.every(node => node.textContent === '••••')));
          const translatedAX = await page.locator('body').ariaSnapshot();
          assert(!/\d+[.,]?\d*%|\$[\d]|R\$\s*[\d]|4,280|4\.280/.test(translatedAX));
        }
        await page.locator('[data-month="2"]').click();
        assert.equal(await page.locator('[data-forecast="margin"]').innerText(), '••••');
        await page.locator('#language').selectOption(lang);
        await page.locator('[data-month="0"]').click();
        await page.locator('#privacy').click();
        assert(await page.locator('[data-value]').evaluateAll(nodes => nodes.every(node => node.textContent !== '••••')));
        await page.locator('.forecast-data summary').click();
        assert.equal(await page.locator('#forecast-table tr').count(), 6);
        assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
        await page.locator('.forecast-data summary').click();
        // The skip link and menu must work with keyboard alone.
        await page.goto(base);
        await page.keyboard.press('Tab');
        assert.equal(await page.locator(':focus').getAttribute('class'), 'skip');
        await page.keyboard.press('Enter');
        assert.equal(await page.locator(':focus').getAttribute('id'), 'conteudo');
        if (width <= 980) {
          await page.locator('#menu').focus();
          await page.keyboard.press('Enter');
          assert.equal(await page.locator('#menu').getAttribute('aria-expanded'), 'true');
          await page.keyboard.press('Tab');
          assert.equal(await page.locator(':focus').getAttribute('href'), '#recursos');
          await page.keyboard.press('Escape');
          assert.equal(await page.locator(':focus').getAttribute('id'), 'menu');
          assert.equal(await page.locator('#menu').getAttribute('aria-expanded'), 'false');
          await page.keyboard.press('Space');
          await page.keyboard.press('Tab');
          await page.keyboard.press('Enter');
          assert.equal(await page.locator(':focus').getAttribute('id'), 'recursos');
          assert.equal(await page.locator('#menu').getAttribute('aria-expanded'), 'false');
        }
        // Persistence of manual locale and theme must override browser preferences.
        await page.locator('#language').selectOption(lang === 'en' ? 'pt-BR' : 'en');
        await page.locator('#theme').click();
        await page.reload();
        assert.equal(await page.locator('html').getAttribute('lang'), lang === 'en' ? 'pt-BR' : 'en');
        assert.equal(await page.locator('html').getAttribute('data-theme'), colorScheme === 'dark' ? 'light' : 'dark');
        await context.clearCookies();
        await page.evaluate(() => localStorage.clear());
        await page.goto(base);
        await page.evaluate(() => { document.activeElement.blur(); window.scrollTo(0, 0); });
        if ([390, 1440].includes(width)) {
          await page.screenshot({ path: `test-results/${lang}-${colorScheme}-${width}.png`, fullPage: true });
          if (width === 1440 && lang === 'pt-BR' && colorScheme === 'light') await page.screenshot({ path: 'test-results/preview-desktop.png' });
        }
        results.push({ locale, colorScheme, width, passed: true });
        await context.close();
      }
    }
  }
  const noJS = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } });
  const fallback = await noJS.newPage();
  await fallback.goto(base);
  assert.equal(await fallback.locator('html').getAttribute('lang'), 'en');
  assert(await fallback.locator('#nav').isVisible());
  assert.equal(await fallback.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
  await noJS.close();
  for (const [locale, expected] of [['pt-PT', 'pt-BR'], ['es-MX', 'es'], ['fr-FR', 'en']]) {
    const noStorage = await browser.newContext({ locale, colorScheme: 'dark', viewport: { width: 390, height: 844 } });
    await noStorage.addInitScript(() => Object.defineProperty(window, 'localStorage', { get() { throw new DOMException('Blocked', 'SecurityError'); } }));
    const blocked = await noStorage.newPage();
    await blocked.goto(base);
    assert.equal(await blocked.locator('html').getAttribute('lang'), expected);
    await blocked.locator('#privacy').click();
    assert.equal(await blocked.locator('[data-forecast="margin"]').innerText(), '••••');
    await blocked.locator('#language').selectOption('es');
    assert.equal(await blocked.locator('html').getAttribute('lang'), 'es');
    await noStorage.close();
  }
  // A Spanish preference saved by the support/privacy sites is shared on this origin.
  const storedSpanish = await browser.newContext({ locale: 'pt-BR' });
  await storedSpanish.addInitScript(() => localStorage.setItem('lynvo-language', 'es'));
  const savedPage = await storedSpanish.newPage();
  await savedPage.goto(base);
  assert.equal(await savedPage.locator('html').getAttribute('lang'), 'es');
  assert.equal(await savedPage.locator('#language').inputValue(), 'es');
  await storedSpanish.close();
  assert.deepEqual(failures, []);
  const report = { base, results, checks: ['30 viewport/locale/theme combinations', '6 forecast selections in every combination', 'Spanish copy and accessible labels', 'Privacy including accessibility snapshots across all three languages', 'Keyboard skip, menu, Escape and anchor focus', 'Manual language/theme persistence and shared Spanish preference', 'No JavaScript fallback', 'Blocked storage fallback for pt-PT, es-MX and English fallback', 'No browser errors or missing assets'] };
  await writeFile('test-results/report.json', JSON.stringify(report, null, 2));
  console.log(JSON.stringify(report, null, 2));
} finally { await browser.close(); }
