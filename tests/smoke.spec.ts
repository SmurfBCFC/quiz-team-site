import { test, expect } from '@playwright/test';

test.describe('Quiz Team Homepage Smoke Tests', () => {
  test('renders team heading and latest fixture card', async ({ page }) => {
    await page.goto('/');

    await expect(page).toHaveTitle(/THE BIG FACT HUNT/i);

    const heading = page.getByRole('heading', {
      level: 1,
      name: 'The Big Fact Hunt',
      exact: true,
    });
    await expect(heading).toBeVisible();

    const scoreCard = page.getByTestId('latest-score-card');
    await expect(scoreCard).toBeVisible();
    // The newest fixture is pending: its score isn't in yet.
    await expect(scoreCard).toContainText("The King's Arms");
    await expect(scoreCard).toContainText('8 Dec 2026');
    await expect(scoreCard.getByTestId('score-pending')).toHaveText('Score pending');
  });

  test('links to the build and deployment guide', async ({ page }) => {
    await page.goto('/');
    await page
      .getByRole('link', { name: /how this site was built and deployed/i })
      .click();

    await expect(page).toHaveURL(/\/notes$/);
    await expect(
      page.getByRole('heading', {
        level: 1,
        name: /how THE BIG FACT HUNT was built and deployed/i,
      })
    ).toBeVisible();
    await expect(
      page.getByRole('heading', { level: 2, name: /how it goes live/i })
    ).toBeVisible();
  });
});
