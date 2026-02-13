import { test, expect } from '@playwright/test';

test.describe('Blog Flow', () => {
    test('should display blog listing page', async ({ page }) => {
        await page.goto('/blog');

        // Check page title
        await expect(page).toHaveTitle(/Blog|TrendzWorld/);

        // Should have featured article
        const featuredArticle = page.locator('h2, h3').filter({ hasText: /featured/i }).first();
        await expect(featuredArticle).toBeVisible();

        // Should have article cards
        const articleLinks = page.locator('a[href^="/blog/"]');
        await expect(articleLinks).toHaveCount.greaterThan(0);
    });

    test('should navigate to article detail page', async ({ page }) => {
        await page.goto('/blog');

        // Click first article
        const firstArticle = page.locator('a[href^="/blog/"]').first();
        await firstArticle.click();

        // Should navigate to article
        await expect(page).toHaveURL(/\/blog\/.+/);

        // Should display article content
        await expect(page.locator('h1')).toBeVisible();

        // Should have "Back to Blog" link
        const backLink = page.locator('a[href="/blog"]').filter({ hasText: /back/i });
        await expect(backLink).toBeVisible();
    });

    test('should display article metadata', async ({ page }) => {
        await page.goto('/blog/top-10-trending-videos-week');

        // Should have category badge
        const category = page.locator('.badge').first();
        await expect(category).toBeVisible();

        // Should have date, read time, views
        await expect(page.getByText(/min read|minutes/i)).toBeVisible();
        await expect(page.getByText(/views/i)).toBeVisible();

        // Should have share buttons
        const shareButtons = page.locator('button').filter({ has: page.locator('svg') });
        await expect(shareButtons).toHaveCount.greaterThan(0);
    });

    test('should have structured data (JSON-LD)', async ({ page }) => {
        await page.goto('/blog/top-10-trending-videos-week');

        // Check for JSON-LD script tag
        const jsonLd = await page.locator('script[type="application/ld+json"]').textContent();

        expect(jsonLd).toBeTruthy();

        if (jsonLd) {
            const data = JSON.parse(jsonLd);
            expect(data['@context']).toBe('https://schema.org');
            expect(data['@type']).toBe('Article');
            expect(data.headline).toBeTruthy();
        }
    });
});
