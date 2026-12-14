import { test, expect } from '@playwright/test';

test.describe('Quiz Team Homepage Smoke Tests', () => {
  test('renders team heading and latest fixture card', async ({ page }) => {
    await page.goto('/');

    await expect(page).toHaveTitle(/Quiz Team HQ/i);

    const heading = page.getByRole('heading', {
      level: 1,
      name: /Questionable Decisions/i,
    });
    await expect(heading).toBeVisible();

    const scoreCard = page.getByTestId('latest-score-card');
    await expect(scoreCard).toBeVisible();
    await expect(scoreCard).toContainText('The Local Taproom');
    await expect(scoreCard).toContainText('42 / 50');
  });
});
