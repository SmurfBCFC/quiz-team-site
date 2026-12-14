import { test, expect } from '@playwright/test';

test.describe('General knowledge quiz page', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/general-knowledge');
  });

  test('has a title, heading and 100 questions in 10 rounds', async ({ page }) => {
    await expect(page).toHaveTitle(/General Knowledge Quiz/);
    await expect(page.getByRole('heading', { level: 1, name: 'General Knowledge Quiz' })).toBeVisible();
    await expect(page.getByTestId('quiz-round')).toHaveCount(10);
    await expect(page.getByTestId('quiz-question')).toHaveCount(100);
    await expect(page.getByTestId('quiz-round').first().getByTestId('quiz-question')).toHaveCount(10);
  });

  test('hides each answer until it is opened', async ({ page }) => {
    const first = page.getByTestId('quiz-question').first();
    const answer = first.getByTestId('quiz-answer');

    await expect(answer).toBeHidden();
    await first.getByText('Show answer').click();
    await expect(answer).toHaveText('Canberra');
  });

  test('links from the round list to each round', async ({ page }) => {
    const rounds = page.getByRole('navigation', { name: 'Rounds' });
    await expect(rounds.getByRole('link')).toHaveCount(10);

    await rounds.getByRole('link', { name: /Food & Drink/ }).click();
    await expect(page).toHaveURL(/#food-and-drink$/);
    await expect(page.getByRole('heading', { level: 2, name: /Food & Drink/ })).toBeInViewport();
  });

  test('is in the site navigation and marked current', async ({ page }) => {
    await expect(
      page.getByRole('navigation', { name: 'Primary' }).getByRole('link', { name: 'General Knowledge' })
    ).toHaveAttribute('aria-current', 'page');
  });
});
