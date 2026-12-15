import { test, expect } from '@playwright/test';

// The fixtures give photos to one night: The Local Taproom, 1 Dec 2026.
const NIGHT = '2026-12-01-taproom';

test.describe('Photos page', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/photos');
  });

  test('shows each night with photos, with alt text and captions', async ({ page }) => {
    await expect(page).toHaveTitle(/Photos/);
    await expect(page.getByRole('heading', { level: 1, name: 'Photos' })).toBeVisible();

    const nights = page.getByTestId('photo-night');
    await expect(nights).toHaveCount(1);
    const night = nights.first();
    await expect(night).toHaveAttribute('id', NIGHT);
    await expect(night.getByRole('heading', { level: 2 })).toContainText('The Local Taproom');
    await expect(night.getByRole('heading', { level: 2 })).toContainText('1 Dec 2026');

    await expect(night.getByTestId('photo')).toHaveCount(2);
    await expect(
      night.getByRole('img', { name: 'The team around a pub table, holding up the answer sheet' })
    ).toBeVisible();
    await expect(night.getByText('Picture round celebrations')).toBeVisible();
  });

  test('links each photo to its full-size image', async ({ page, request }) => {
    const href = await page.getByTestId('photo').first().getByRole('link').getAttribute('href');
    expect(href).toBeTruthy();
    const response = await request.get(href!);
    expect(response.ok()).toBe(true);
    expect(response.headers()['content-type']).toMatch(/^image\//);
  });

  test('links back to the night on the results page', async ({ page }) => {
    await page.getByRole('link', { name: /See the result/ }).click();
    await expect(page).toHaveURL(new RegExp(`/results#${NIGHT}$`));
  });

  test('is in the site navigation and marked current', async ({ page }) => {
    await expect(
      page.getByRole('navigation', { name: 'Primary' }).getByRole('link', { name: 'Photos' })
    ).toHaveAttribute('aria-current', 'page');
  });
});

test.describe('Photo links on result cards', () => {
  test('only nights with photos link to them', async ({ page }) => {
    await page.goto('/results');
    await expect(page.getByTestId('photos-link')).toHaveCount(1);

    const link = page.locator(`[id="${NIGHT}"]`).getByTestId('photos-link');
    await expect(link).toContainText('2 photos');
    await link.click();
    await expect(page).toHaveURL(new RegExp(`/photos#${NIGHT}$`));
  });
});
