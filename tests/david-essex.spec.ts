import { test, expect } from '@playwright/test';

test.describe('David Essex quiz page', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/david-essex');
  });

  test('has a title, heading and 30 questions in 3 rounds', async ({ page }) => {
    await expect(page).toHaveTitle(/David Essex Quiz/);
    await expect(page.getByRole('heading', { level: 1, name: 'David Essex Quiz' })).toBeVisible();
    await expect(page.getByTestId('quiz-round')).toHaveCount(3);
    await expect(page.getByTestId('quiz-question')).toHaveCount(30);
    await expect(page.getByTestId('quiz-round').first().getByTestId('quiz-question')).toHaveCount(10);
  });

  test('hides each answer until it is opened', async ({ page }) => {
    const first = page.getByTestId('quiz-question').first();
    const answer = first.getByTestId('quiz-answer');

    await expect(answer).toBeHidden();
    await first.getByText('Show answer').click();
    await expect(answer).toHaveText('Rock On');
  });

  test('links from the round list to each round', async ({ page }) => {
    const rounds = page.getByRole('navigation', { name: 'Rounds' });
    await expect(rounds.getByRole('link')).toHaveCount(3);

    await rounds.getByRole('link', { name: /Stage & Screen/ }).click();
    await expect(page).toHaveURL(/#stage-and-screen$/);
    await expect(page.getByRole('heading', { level: 2, name: /Stage & Screen/ })).toBeInViewport();
  });

  test('is in the site navigation and marked current', async ({ page }) => {
    await expect(
      page.getByRole('navigation', { name: 'Primary' }).getByRole('link', { name: 'David Essex' })
    ).toHaveAttribute('aria-current', 'page');
  });
});
