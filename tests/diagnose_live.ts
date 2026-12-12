import { chromium } from 'playwright';

(async () => {
    const browser = await chromium.launch();
    const context = await browser.newContext();
    const page = await context.newPage();

    const consoleLogs: string[] = [];
    const errors: string[] = [];
    const failedRequests: string[] = [];

    page.on('console', msg => consoleLogs.push(`[${msg.type()}] ${msg.text()}`));
    page.on('pageerror', err => errors.push(err.stack || err.message));
    page.on('requestfailed', req => failedRequests.push(`FAILED: ${req.url()} (${req.failure()?.errorText})`));
    page.on('response', resp => {
        if (resp.status() >= 400) {
            failedRequests.push(`HTTP ${resp.status()}: ${resp.url()}`);
        }
    });

    const targetUrl = process.argv[2] || 'http://localhost:4173';
    console.log(`Navigating to target URL: ${targetUrl}...`);
    await page.goto(targetUrl, { waitUntil: 'domcontentloaded', timeout: 30000 });
    await page.waitForTimeout(3000);

    await page.screenshot({ path: 'playwright-report/live_diag.png', fullPage: true });

    console.log('--- CONSOLE LOGS ---');
    consoleLogs.forEach(l => console.log(l));
    console.log('--- ERRORS ---');
    errors.forEach(e => console.log(e));
    console.log('--- FAILED REQUESTS ---');
    failedRequests.forEach(f => console.log(f));

    const bodyHtml = await page.evaluate(() => document.body.innerHTML);
    console.log('--- BODY HTML (first 500 chars) ---');
    console.log(bodyHtml.substring(0, 500));

    await browser.close();
})();
