import { test } from '@playwright/test';

const BASE = 'https://physical-lab-phanhoangdangkhoa.web.app/';
const PAGES = [
  { id: 'home', label: 'Trang chủ' },
  { id: 'history', label: 'Lịch sử' },
  { id: 'simulations', label: 'Mô phỏng' },
  { id: 'second_brain', label: 'Second Brain' },
  { id: 'formulas', label: 'Công thức' },
  { id: 'ai_chat', label: 'AI Chat' },
];
const LABS: Array<[string, string]> = [
  ['collision_pro', 'Va Chạm Đàn Hồi Pro'],
  ['projectile', 'Chuyển Động Ném Xiên'],
  ['wave', 'Sóng Cơ & Lan Truyền'],
  ['interference', 'Giao Thoa Sóng Nước & Khe'],
  ['capacitor', 'Tụ Điện & Mạch RC Pro'],
  ['circuit', 'Mạch Điện 2D (MNA)'],
  ['static', 'Tương Tác Điện Tích 3D'],
  ['faraday', 'Cảm Ứng Từ & Faraday'],
  ['optics', 'Quang Hình Học Tuyến Tính'],
  ['pendulum', 'Con Lắc Đôi Hỗn Loạn'],
  ['lab', 'Dao Động Cơ Lò Xo & Dây'],
  ['thermo', 'Khí Lý Tưởng & Nhiệt Động'],
  ['astronomy', 'Thiên Văn Hệ Mặt Trời'],
  ['builder', 'Sandbox Vật Lý Tự Do'],
];

test.describe('Live QA - pages + labs', () => {
  test.setTimeout(240000);

  test('T4 pages: 6 DockNav, scroll het, gom loi', async ({ page }) => {
    const errors: string[] = [];
    const failed: string[] = [];
    page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
    page.on('pageerror', (e) => errors.push('PAGEERROR: ' + e.message));
    page.on('response', (r) => { if (r.status() >= 400) failed.push(r.status() + ' ' + r.url()); });
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(BASE, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(4000);
    console.log('QA home title: ' + (await page.title()));
    for (const p of PAGES) {
      await page.mouse.move(720, 895);
      await page.waitForTimeout(900);
      const btn = page.locator('button[aria-label="' + p.label + '"]');
      await btn.waitFor({ state: 'visible', timeout: 15000 });
      await btn.click();
      await page.waitForTimeout(3000);
      await page.evaluate(async () => {
        await new Promise<void>((res) => {
          let y = 0;
          const t = setInterval(() => { y += 600; window.scrollTo(0, y); if (y >= document.body.scrollHeight) { clearInterval(t); res(); } }, 150);
        });
      });
      await page.waitForTimeout(800);
      const stuck = await page.locator('text=INITIALIZING SYSTEM...').count();
      const rootLen = (await page.locator('#root').innerHTML()).length;
      console.log('QA PAGE ' + p.id + ' stuck=' + stuck + ' rootLen=' + rootLen + ' errors=' + errors.length + ' failedReq=' + failed.length);
      await page.screenshot({ path: 'test-results/live-qa-page-' + p.id + '.png' });
    }
    console.log('QA PAGES errors=' + JSON.stringify(errors.slice(0, 30)));
    console.log('QA PAGES failedReq=' + JSON.stringify(failed.slice(0, 30)));
  });

  test('T5 labs: 14 mode sidebar, tung lab', async ({ page }) => {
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
    for (const [id, label] of LABS) {
      let clicked = false;
      try {
        const b = page.locator('button:has-text("' + label + '")').first();
        await b.waitFor({ state: 'visible', timeout: 8000 });
        await b.click();
        clicked = true;
      } catch {
        await page.mouse.move(40, 300);
        await page.waitForTimeout(800);
        const b2 = page.locator('button:has-text("' + label + '")').first();
        try { await b2.waitFor({ state: 'visible', timeout: 8000 }); await b2.click(); clicked = true; } catch { clicked = false; }
      }
      await page.waitForTimeout(4000);
      const loading = await page.locator('text=LOADING MODULE...').count();
      const canvas = await page.locator('canvas').count();
      const sliders = await page.locator('input[type="range"]').count();
      const buttons = await page.locator('button').count();
      console.log('QA LAB ' + id + ' clicked=' + clicked + ' loadingStuck=' + loading + ' canvas=' + canvas + ' sliders=' + sliders + ' buttons=' + buttons + ' errors=' + errors.length + ' failedReq=' + failed.length);
      await page.screenshot({ path: 'test-results/live-qa-lab-' + id + '.png' });
    }
    await page.keyboard.press('Escape');
    await page.waitForTimeout(2000);
    console.log('QA LABS errors=' + JSON.stringify(errors.slice(0, 40)));
    console.log('QA LABS failedReq=' + JSON.stringify(failed.slice(0, 40)));
  });
});
