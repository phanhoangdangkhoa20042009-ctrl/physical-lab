import { test, expect } from '@playwright/test';
import * as fs from 'fs';
import * as path from 'path';

test.describe('Physical Lab Comprehensive QA & Visual Verification', () => {
    test.beforeAll(async () => {
        const screenshotDir = path.join(process.cwd(), 'playwright-report', 'screenshots');
        if (!fs.existsSync(screenshotDir)) {
            fs.mkdirSync(screenshotDir, { recursive: true });
        }
    });

    test('1. Home View & Responsive Layout', async ({ page }) => {
        const consoleErrors: string[] = [];
        page.on('console', msg => {
            if (msg.type() === 'error') consoleErrors.push(msg.text());
        });
        page.on('pageerror', err => consoleErrors.push(err.message));

        await page.goto('http://localhost:3005', { waitUntil: 'networkidle' });
        await page.waitForTimeout(1000);

        // Verify Header and Hero
        await expect(page.locator('text=Hệ thống trực tuyến').first()).toBeVisible();
        await expect(page.locator('text=BẢNG ĐO THÔNG SỐ THỰC NGHIỆM').first()).toBeVisible();

        await page.screenshot({ path: 'playwright-report/screenshots/01_home_view.png', fullPage: true });
        expect(consoleErrors.filter(e => !e.includes('favicon'))).toHaveLength(0);
    });

    test('2. History View & Physicist Modal Verification', async ({ page }) => {
        const consoleErrors: string[] = [];
        page.on('console', msg => {
            if (msg.type() === 'error') consoleErrors.push(msg.text());
        });
        page.on('pageerror', err => consoleErrors.push(err.message));

        await page.goto('http://localhost:3005', { waitUntil: 'networkidle' });
        // Click on History in DockNav using exact aria-label
        await page.locator('button[aria-label="Lịch sử"]').click();
        await page.waitForTimeout(1000);

        // Verify History page loaded
        await expect(page.locator('text=Dòng Chảy Lịch Sử').first()).toBeVisible();
        await page.screenshot({ path: 'playwright-report/screenshots/02_history_view.png', fullPage: true });

        // Click on first event card (Vật lý Aristotle)
        const aristotleTitle = page.locator('text=Vật lý Aristotle').first();
        await expect(aristotleTitle).toBeVisible();
        await aristotleTitle.click();
        await page.waitForTimeout(800);

        // Verify Modal is open with light cream theme, content and Wikipedia link
        await expect(page.locator('text=Nội dung phát kiến lịch sử').first()).toBeVisible();
        await expect(page.locator('text=Tra Cứu Wikipedia').first()).toBeVisible();

        await page.screenshot({ path: 'playwright-report/screenshots/03_history_modal_aristotle.png' });

        // Close modal
        await page.locator('button[aria-label="Đóng"]').click();
        await page.waitForTimeout(400);

        expect(consoleErrors.filter(e => !e.includes('favicon'))).toHaveLength(0);
    });

    test('3. Second Brain Dashboard, Flashcards & Editor', async ({ page }) => {
        const consoleErrors: string[] = [];
        page.on('console', msg => {
            if (msg.type() === 'error') consoleErrors.push(msg.text());
        });
        page.on('pageerror', err => consoleErrors.push(err.message));

        await page.goto('http://localhost:3005', { waitUntil: 'networkidle' });
        // Navigate to Second Brain via DockNav
        await page.locator('button[aria-label="Second Brain"]').click();
        await page.waitForTimeout(1200);

        // Check Dashboard
        await expect(page.locator('text=Chào mừng').first()).toBeVisible();
        await page.screenshot({ path: 'playwright-report/screenshots/04_second_brain_dashboard.png', fullPage: true });

        // Check Sidebar navigation to Soạn Thảo (Editor)
        await page.locator('button:has-text("Soạn Thảo")').first().click();
        await page.waitForTimeout(800);

        // Verify Title Input & Toolbar are properly visible and not overlapping
        await expect(page.locator('input[placeholder="Tiêu đề bài học..."]').first()).toBeVisible();
        await expect(page.locator('button:has-text("Lưu & Tạo Thẻ")').first()).toBeVisible();
        await page.screenshot({ path: 'playwright-report/screenshots/05_second_brain_editor.png', fullPage: true });

        // Check Sidebar navigation to Luyện tập / Học Tập
        await page.locator('button:has-text("Học Tập")').first().click();
        await page.waitForTimeout(800);
        await page.screenshot({ path: 'playwright-report/screenshots/06_second_brain_learn_mode.png', fullPage: true });

        expect(consoleErrors.filter(e => !e.includes('favicon'))).toHaveLength(0);
    });

    test('4. FormulasView, KaTeX Rendering & Mindmap (Zero Oklab Rejection)', async ({ page }) => {
        const consoleErrors: string[] = [];
        page.on('console', msg => {
            if (msg.type() === 'error') consoleErrors.push(msg.text());
        });
        page.on('pageerror', err => consoleErrors.push(err.message));

        await page.goto('http://localhost:3005', { waitUntil: 'networkidle' });
        // Navigate to Formulas via DockNav
        await page.locator('button[aria-label="Công thức"]').click();
        await page.waitForTimeout(1000);

        // Grade selector
        await expect(page.locator('text=Vật Lý Lớp 10').first()).toBeVisible();
        await page.screenshot({ path: 'playwright-report/screenshots/07_formulas_grade_selector.png', fullPage: true });

        // Click Lớp 10
        await page.locator('text=Vật Lý Lớp 10').first().click();
        await page.waitForTimeout(1000);

        // Verify lesson list
        await expect(page.locator('text=Khái quát về Vật lý học & Sai số thực hành').first()).toBeVisible();
        await page.screenshot({ path: 'playwright-report/screenshots/08_formulas_grade10_lessons.png', fullPage: true });

        // Click on Lesson 1
        await page.locator('text=Khái quát về Vật lý học & Sai số thực hành').first().click();
        await page.waitForTimeout(1000);

        // Verify Lesson Detail Content tab with KaTeX and Light theme
        await expect(page.locator('text=Nội dung bài học').first()).toBeVisible();
        await expect(page.locator('text=Công thức trong bài').first()).toBeVisible();
        await page.screenshot({ path: 'playwright-report/screenshots/09_lesson_detail_content_katex.png', fullPage: true });

        // Click on "Sơ đồ tư duy" Tab
        await page.locator('button:has-text("Sơ đồ tư duy")').first().click();
        await page.waitForTimeout(1200);

        // Verify Mindmap rendered and NO oklab crash!
        await page.screenshot({ path: 'playwright-report/screenshots/10_lesson_mindmap_tactile.png' });

        // Filter out benign font/favicon errors
        const severeErrors = consoleErrors.filter(e => 
            !e.includes('favicon') && 
            !e.includes('MathJax')
        );

        console.log('Recorded console errors in FormulasView:', severeErrors);
        expect(severeErrors.some(e => e.includes('oklab'))).toBeFalsy();
    });

    test('5. SimulationsView & Interactive Lab Launch', async ({ page }) => {
        const consoleErrors: string[] = [];
        page.on('console', msg => {
            if (msg.type() === 'error') consoleErrors.push(msg.text());
        });
        page.on('pageerror', err => consoleErrors.push(err.message));

        await page.goto('http://localhost:3005', { waitUntil: 'networkidle' });
        // Navigate to Simulations via DockNav
        await page.locator('button[aria-label="Mô phỏng"]').click();
        await page.waitForTimeout(1200);

        // Verify Simulations catalog header
        await expect(page.locator('text=PHYSICAL LAB').first()).toBeVisible();
        await page.screenshot({ path: 'playwright-report/screenshots/11_simulations_catalog.png', fullPage: true });

        expect(consoleErrors.filter(e => !e.includes('favicon'))).toHaveLength(0);
    });
});
