import { test, expect } from '@playwright/test';

test.describe('Homepage Flow', () => {
    test('should load homepage with all sections', async ({ page }) => {
        await page.goto('/');

        // Check hero section
        await expect(page.locator('h1')).toContainText('TrendzWorld');

        // Check stats cards (should have 3)
        const statsCards = page.locator('.glass-card').filter({ hasText: /videos|velocity|countries/i });
        await expect(statsCards).toHaveCount(3);

        // Check that video grid exists
        const videoGrid = page.locator('.grid').filter({ has: page.locator('[data-testid="video-card"]') });
        await expect(videoGrid).toBeVisible();
    });

    test('should filter videos by region', async ({ page }) => {
        await page.goto('/');

        // Wait for page to load
        await page.waitForLoadState('networkidle');

        // Find and click region filter (if visible)
        const regionSelect = page.locator('select').filter({ hasText: /region|country/i }).first();

        if (await regionSelect.isVisible()) {
            await regionSelect.selectOption('US');

            // Wait for potential filtering
            await page.waitForTimeout(1000);

            // Verify URL updated or content changed
            expect(page.url()).toContain('region=US');
        }
    });

    test('should navigate to video detail page', async ({ page }) => {
        await page.goto('/');

        // Wait for content
        await page.waitForLoadState('networkidle');

        // Click first video card
        const firstVideo = page.locator('a[href^="/video/"]').first();

        if (await firstVideo.isVisible()) {
            await firstVideo.click();

            // Should navigate to video detail
            await expect(page).toHaveURL(/\/video\/.+/);

            // Should show video player or embed
            await page.waitForSelector('iframe[src*="youtube.com"], video', { timeout: 5000 });
        }
    });
});
