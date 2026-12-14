import { test, expect } from '@playwright/test';

test.describe('UK Monopoly Board Reference Page', () => {
  test('renders standard London spaces and toggles Quiz Mode', async ({ page }) => {
    await page.goto('/monopoly');

    await expect(page).toHaveTitle(/UK Monopoly Board Reference/i);
    await expect(
      page.getByRole('heading', { level: 1, name: /Standard UK Monopoly Board/i })
    ).toBeVisible();

    const board = page.getByTestId('monopoly-board');
    await expect(board).toBeVisible();
    await expect(board).toContainText('Old Kent Road');
    await expect(board).toContainText('Kings Cross Station');
    await expect(board).toContainText('Mayfair');

    const quizToggle = page.getByRole('button', { name: /Quiz Mode: Off/i });
    await quizToggle.click();
    await expect(
      page.getByRole('button', { name: /Quiz Mode: On/i })
    ).toHaveAttribute('aria-pressed', 'true');
  });
});
