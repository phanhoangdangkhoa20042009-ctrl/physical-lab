import { test } from '@playwright/test';

test.describe('Physical Lab E2E QA Test', () => {
  test('Full Simulation Feature Navigation', async ({ page }) => {
    test.setTimeout(60000); 

    page.on('console', msg => console.log('BROWSER CONSOLE:', msg.text()));
    page.on('pageerror', exception => console.log(`BROWSER ERROR: "${exception}"`));

    console.log("Navigating to App...");
    await page.goto('http://localhost:3005/');
    await page.waitForTimeout(1000);

    const simButton = page.locator('button[aria-label="Mở danh sách mô phỏng"]');
    await simButton.waitFor({ state: 'visible' });
    await simButton.click();
    
    await page.waitForTimeout(1000);

    const capButton = page.locator('button:has-text("Tụ Điện & Mạch RC")').first();
    await capButton.waitFor({ state: 'visible' });
    await capButton.click();

    await page.waitForTimeout(3000);
  });
});
