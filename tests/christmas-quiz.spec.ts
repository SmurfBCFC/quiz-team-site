import { test, expect } from '@playwright/test';

test.describe('Christmas pub quiz page', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/christmas-quiz');
  });

  test('has a title, heading and 200 questions in 10 rounds', async ({ page }) => {
    await expect(page).toHaveTitle(/Christmas Pub Quiz/);
    await expect(page.getByRole('heading', { level: 1, name: 'Christmas Pub Quiz' })).toBeVisible();
    await expect(page.getByTestId('quiz-round')).toHaveCount(10);
    await expect(page.getByTestId('quiz-question')).toHaveCount(200);
    await expect(page.getByTestId('quiz-round').first().getByTestId('quiz-question')).toHaveCount(20);
  });

  test('hides each answer until it is opened', async ({ page }) => {
    const first = page.getByTestId('quiz-question').first();
    const answer = first.getByTestId('quiz-answer');

    await expect(answer).toBeHidden();
    await first.getByText('Show answer').click();
    await expect(answer).toBeVisible();
    await expect(answer).not.toHaveText('');
  });

  test('links from the round list to each round', async ({ page }) => {
    const rounds = page.getByRole('navigation', { name: 'Rounds' });
    await expect(rounds.getByRole('link')).toHaveCount(10);

    await rounds.getByRole('link', { name: /Christmas Number Ones/ }).click();
    await expect(page).toHaveURL(/#number-ones$/);
    await expect(
      page.getByRole('heading', { level: 2, name: /Christmas Number Ones/ })
    ).toBeInViewport();
  });

  test('is in the site navigation and marked current', async ({ page }) => {
    await expect(
      page.getByRole('navigation', { name: 'Primary' }).getByRole('link', { name: 'Christmas Quiz' })
    ).toHaveAttribute('aria-current', 'page');
  });
});
