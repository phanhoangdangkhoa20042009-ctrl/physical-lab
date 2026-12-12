import { test } from '@playwright/test';

const BASE = 'https://physical-lab-phanhoangdangkhoa.web.app/';

test.describe('Interference recheck - cho lau hon', () => {
  test.setTimeout(120000);

  test('interference: cho toi 30s, ghi loading/canvas moi 2s', async ({ page }) => {
    const errors: string[] = [];
    const failed: string[] = [];
    page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
    page.on('pageerror', (e) => errors.push('PAGEERROR: ' + e.message));
    page.on('response', (r) => { if (r.status() >= 400) failed.push(r.status() + ' ' + r.url()); });
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(BASE, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(4000);
    await page.mouse.move(720, 895);
    await page.waitForTimeout(900);
    await page.locator('button[aria-label="Mô phỏng"]').click();
    await page.waitForTimeout(3500);
    await page.mouse.move(30, 300);
    await page.waitForTimeout(1200);
    await page.mouse.move(110, 300);
    await page.waitForTimeout(800);
    const btn = page.locator('button:has-text("Giao Thoa Sóng Nước & Khe")').first();
    await btn.waitFor({ state: 'visible', timeout: 15000 });
    await btn.click();
    for (let i = 1; i <= 15; i++) {
      await page.waitForTimeout(2000);
      const loading = await page.locator('text=LOADING MODULE...').count();
      const canvas = await page.locator('canvas').count();
      const buttons = await page.locator('button').count();
      console.log('RECHECK t=' + i * 2 + 's loading=' + loading + ' canvas=' + canvas + ' buttons=' + buttons + ' errors=' + errors.length + ' failedReq=' + failed.length);
      if (loading === 0 && canvas > 0) break;
    }
    await page.screenshot({ path: 'test-results/live-qa-lab-interference-recheck.png' });
    console.log('RECHECK errors=' + JSON.stringify(errors.slice(0, 20)));
    console.log('RECHECK failedReq=' + JSON.stringify(failed.slice(0, 20)));
  });
});
