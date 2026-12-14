import { test, expect } from '@playwright/test';

test.describe('News quiz page', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/news-quiz');
  });

  test('shows the week it covers, its stories and a 10-question round', async ({ page }) => {
    await expect(page).toHaveTitle(/News Quiz: 8 Dec 2026 to 14 Dec 2026/);
    await expect(page.getByRole('heading', { level: 1, name: 'News Quiz' })).toBeVisible();
    await expect(page.getByText('8 Dec 2026 to 14 Dec 2026')).toBeVisible();
    await expect(page.getByTestId('news-story')).toHaveCount(9);
    await expect(page.getByTestId('quiz-round')).toHaveCount(1);
    await expect(page.getByTestId('quiz-question')).toHaveCount(10);
  });

  test('each story has a date, headline and source links', async ({ page }) => {
    const story = page.getByTestId('news-story').first();
    await expect(story.locator('time')).toHaveAttribute('datetime', '2026-12-08');
    await expect(story.getByRole('heading', { level: 3 })).not.toHaveText('');
    const links = story.getByRole('link');
    expect(await links.count()).toBeGreaterThanOrEqual(2);
    await expect(links.first()).toHaveAttribute('href', /^https:\/\//);
  });

  test('hides each answer until it is opened', async ({ page }) => {
    const first = page.getByTestId('quiz-question').first();
    const answer = first.getByTestId('quiz-answer');
    await expect(answer).toBeHidden();
    await first.getByText('Show answer').click();
    await expect(answer).toHaveText('Saxony-Anhalt');
  });

  test('is in the site navigation and marked current', async ({ page }) => {
    await expect(
      page.getByRole('navigation', { name: 'Primary' }).getByRole('link', { name: 'News Quiz' })
    ).toHaveAttribute('aria-current', 'page');
  });
});
