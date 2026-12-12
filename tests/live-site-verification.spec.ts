import { test, expect } from '@playwright/test';
import * as fs from 'fs';
import * as path from 'path';

const LIVE_URL = 'https://physical-lab-phanhoangdangkhoa.web.app';

test.describe('Physical Lab Live Deployment Verification (E2E & Deep Visual Audit)', () => {
    test.beforeAll(async () => {
        const screenshotDir = path.join(process.cwd(), 'playwright-report', 'screenshots_live');
        if (!fs.existsSync(screenshotDir)) {
            fs.mkdirSync(screenshotDir, { recursive: true });
        }
    });

    test('1. Live Home View & Visual Integrity', async ({ page }) => {
        const consoleErrors: string[] = [];
        const failedRequests: string[] = [];

        page.on('console', msg => {
            if (msg.type() === 'error') consoleErrors.push(msg.text());
        });
        page.on('pageerror', err => consoleErrors.push(err.message));
        page.on('response', resp => {
            if (resp.status() >= 400 && !resp.url().includes('favicon')) {
                failedRequests.push(`${resp.status()}: ${resp.url()}`);
            }
        });

        await page.goto(LIVE_URL, { waitUntil: 'domcontentloaded', timeout: 30000 });
        await page.waitForTimeout(2000);

        // Verify Hero & Header elements
        await expect(page.locator('text=ĐỀ TÀI NGHIÊN CỨU KHOA HỌC KỸ THUẬT').first()).toBeVisible();
        await expect(page.locator('text=BẢNG ĐO THÔNG SỐ THỰC NGHIỆM').first()).toBeVisible();

        await page.screenshot({ path: 'playwright-report/screenshots_live/01_live_home.png', fullPage: true });

        console.log('Live Home 404s:', failedRequests);
        console.log('Live Home Console Errors:', consoleErrors);
        expect(failedRequests).toHaveLength(0);
        expect(consoleErrors.filter(e => !e.includes('favicon'))).toHaveLength(0);
    });

    test('2. Live History View & Physicist Modal (Portal & Wikipedia)', async ({ page }) => {
        const consoleErrors: string[] = [];
        page.on('console', msg => {
            if (msg.type() === 'error') consoleErrors.push(msg.text());
        });
        page.on('pageerror', err => consoleErrors.push(err.message));

        await page.goto(LIVE_URL, { waitUntil: 'domcontentloaded', timeout: 30000 });
        await page.waitForTimeout(1500);
        await page.locator('button[aria-label="Lịch sử"]').click();
        await page.waitForTimeout(1500);

        await expect(page.locator('h1:has-text("Dòng Chảy")').first()).toBeVisible();
        await page.screenshot({ path: 'playwright-report/screenshots_live/02_live_history.png', fullPage: true });

        // Open Aristotle modal
        const item = page.locator('text=Vật lý Aristotle').first();
        await expect(item).toBeVisible();
        await item.click();
        await page.waitForTimeout(1000);

        await expect(page.locator('text=Nội dung phát kiến lịch sử').first()).toBeVisible();
        await expect(page.locator('text=Tra Cứu Wikipedia').first()).toBeVisible();

        await page.screenshot({ path: 'playwright-report/screenshots_live/03_live_modal_aristotle.png' });

        await page.locator('button[aria-label="Đóng"]').click();
        await page.waitForTimeout(500);

        expect(consoleErrors.filter(e => !e.includes('favicon'))).toHaveLength(0);
    });

    test('3. Live Second Brain (YouPass Cards & Immersive Zero DockNav)', async ({ page }) => {
        const consoleErrors: string[] = [];
        page.on('console', msg => {
            if (msg.type() === 'error') consoleErrors.push(msg.text());
        });
        page.on('pageerror', err => consoleErrors.push(err.message));

        await page.goto(LIVE_URL, { waitUntil: 'domcontentloaded', timeout: 30000 });
        await page.waitForTimeout(1500);
        await page.locator('button[aria-label="Second Brain"]').click();
        await page.waitForTimeout(2000);

        // Verify Dashboard
        await expect(page.locator('text=Chào mừng').first()).toBeVisible();
        await page.screenshot({ path: 'playwright-report/screenshots_live/04_live_second_brain_dashboard.png', fullPage: true });

        // Go to Learn Mode (YouPass reference format)
        await page.locator('button:has-text("Học Tập")').first().click();
        await page.waitForTimeout(1500);

        await expect(page.locator('text=Chế Độ Học Tập & Flashcards').first()).toBeVisible();
        await expect(page.locator('button:has-text("Làm bài")').first()).toBeVisible();
        await expect(page.locator('button:has-text("Xem lại")').first()).toBeVisible();

        await page.screenshot({ path: 'playwright-report/screenshots_live/05_live_second_brain_learn_mode.png', fullPage: true });

        // Go to Editor
        await page.locator('button:has-text("Soạn Thảo")').first().click();
        await page.waitForTimeout(1500);

        await expect(page.locator('input[placeholder="Tiêu đề bài học..."]').first()).toBeVisible();
        await page.screenshot({ path: 'playwright-report/screenshots_live/06_live_second_brain_editor.png', fullPage: true });

        expect(consoleErrors.filter(e => !e.includes('favicon'))).toHaveLength(0);
    });

    test('4. Live Formulas View & KaTeX Equations (No Raw HTML Leaks)', async ({ page }) => {
        const consoleErrors: string[] = [];
        page.on('console', msg => {
            if (msg.type() === 'error') consoleErrors.push(msg.text());
        });
        page.on('pageerror', err => consoleErrors.push(err.message));

        await page.goto(LIVE_URL, { waitUntil: 'domcontentloaded', timeout: 30000 });
        await page.waitForTimeout(1500);
        await page.locator('button[aria-label="Công thức"]').click();
        await page.waitForTimeout(1500);

        await expect(page.locator('text=Vật Lý Lớp 10').first()).toBeVisible();
        await page.locator('text=Vật Lý Lớp 10').first().click();
        await page.waitForTimeout(1500);

        // Open Lesson 1
        await page.locator('text=Khái quát về Vật lý học & Sai số thực hành').first().click();
        await page.waitForTimeout(1500);

        await expect(page.locator('text=Nội dung bài học').first()).toBeVisible();
        await expect(page.locator('text=Tổng quan lý thuyết').first()).toBeVisible();

        // Check that raw HTML tags like "<div" or "<p>" are NOT leaked as text
        const overviewText = await page.locator('.rich-math-content').first().innerText();
        expect(overviewText).not.toContain('<div');
        expect(overviewText).not.toContain('<p');
        expect(overviewText).not.toContain('<code>');

        await page.screenshot({ path: 'playwright-report/screenshots_live/07_live_lesson_detail_katex.png', fullPage: true });

        // Check Mindmap tab
        await page.locator('button:has-text("Sơ đồ tư duy")').first().click();
        await page.waitForTimeout(2000);

        await page.screenshot({ path: 'playwright-report/screenshots_live/08_live_mindmap_tactile.png' });

        expect(consoleErrors.some(e => e.includes('oklab'))).toBeFalsy();
    });

    test('5. Live Simulations View & Interactive 3D Lab', async ({ page }) => {
        const consoleErrors: string[] = [];
        page.on('console', msg => {
            if (msg.type() === 'error') consoleErrors.push(msg.text());
        });
        page.on('pageerror', err => consoleErrors.push(err.message));

        await page.goto(LIVE_URL, { waitUntil: 'domcontentloaded', timeout: 30000 });
        await page.waitForTimeout(1500);
        await page.locator('button[aria-label="Mô phỏng"]').click();
        await page.waitForTimeout(2500);

        // Verify Simulations canvas and top bar
        await expect(page.locator('text=PHYSICAL LAB').first()).toBeVisible();
        await expect(page.locator('button:has-text("Trang Chủ")').first()).toBeVisible();

        await page.screenshot({ path: 'playwright-report/screenshots_live/09_live_simulations_lab.png', fullPage: true });

        expect(consoleErrors.filter(e => !e.includes('favicon'))).toHaveLength(0);
    });
});
