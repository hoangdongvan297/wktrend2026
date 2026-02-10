import { test, expect } from '@playwright/test';

test.describe('Admin Dashboard Flow', () => {
    test('should redirect to login when not authenticated', async ({ page }) => {
        await page.goto('/admin');

        // Should redirect to login page
        await expect(page).toHaveURL(/\/admin\/login/);
    });

    test('should display login form', async ({ page }) => {
        await page.goto('/admin/login');

        // Should have login form
        await expect(page.locator('h1, h2').filter({ hasText: /login|sign in/i })).toBeVisible();

        // Should have username and password fields
        await expect(page.locator('input[type="text"], input[name="username"]')).toBeVisible();
        await expect(page.locator('input[type="password"]')).toBeVisible();

        // Should have submit button
        await expect(page.locator('button[type="submit"]')).toBeVisible();
    });

    test('should login with valid credentials', async ({ page }) => {
        await page.goto('/admin/login');

        // Fill in credentials
        await page.locator('input[type="text"], input[name="username"]').fill('admin');
        await page.locator('input[type="password"]').fill('admin123');

        // Submit form
        await page.locator('button[type="submit"]').click();

        // Should redirect to dashboard
        await expect(page).toHaveURL('/admin', { timeout: 5000 });

        // Should see dashboard content
        await expect(page.locator('h1, h2').filter({ hasText: /dashboard|welcome/i })).toBeVisible();
    });

    test('should navigate to API Keys page', async ({ page }) => {
        // Login first
        await page.goto('/admin/login');
        await page.locator('input[type="text"], input[name="username"]').fill('admin');
        await page.locator('input[type="password"]').fill('admin123');
        await page.locator('button[type="submit"]').click();
        await expect(page).toHaveURL('/admin');

        // Navigate to API Keys
        const apiKeysLink = page.locator('a[href="/admin/api-keys"]');
        await apiKeysLink.click();

        // Should be on API Keys page
        await expect(page).toHaveURL('/admin/api-keys');
        await expect(page.locator('h1, h2').filter({ hasText: /api key/i })).toBeVisible();
    });

    test('should navigate to Content Management', async ({ page }) => {
        // Login first
        await page.goto('/admin/login');
        await page.locator('input[type="text"], input[name="username"]').fill('admin');
        await page.locator('input[type="password"]').fill('admin123');
        await page.locator('button[type="submit"]').click();
        await expect(page).toHaveURL('/admin');

        // Navigate to Content
        const contentLink = page.locator('a[href="/admin/content"]');
        await contentLink.click();

        // Should be on Content page
        await expect(page).toHaveURL('/admin/content');
        await expect(page.locator('h1, h2').filter({ hasText: /content|article/i })).toBeVisible();
    });

    test('should logout successfully', async ({ page }) => {
        // Login first
        await page.goto('/admin/login');
        await page.locator('input[type="text"], input[name="username"]').fill('admin');
        await page.locator('input[type="password"]').fill('admin123');
        await page.locator('button[type="submit"]').click();
        await expect(page).toHaveURL('/admin');

        // Click logout button
        const logoutButton = page.locator('button').filter({ hasText: /logout|sign out/i });
        await logoutButton.click();

        // Should redirect to login
        await expect(page).toHaveURL(/\/admin\/login/, { timeout: 5000 });
    });
});
