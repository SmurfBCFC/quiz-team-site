import { test, expect, type Page } from '@playwright/test';

// Runs against tests/fixtures/content (see playwright.config.ts).
const NEWEST_FIRST = [
  '2026-12-08-kings-arms', // pending
  '2026-12-01-taproom',
  '2026-11-24-red-lion',
  '2026-11-17-kings-arms',
  '2026-11-10-taproom',
  '2026-03-05-red-lion',
  '2025-12-02-kings-arms',
  '2025-10-14-taproom',
  '2025-06-01-red-lion',
];

const cardIds = (page: Page) =>
  page.getByTestId('result-card').evaluateAll((cards) => cards.map((c) => c.id));

// Result ids start with a digit, which a CSS #id selector can't express.
const resultCard = (page: Page, id: string) => page.locator(`[id="${id}"]`);

test.describe('Results archive page', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/results');
  });

  test('has a title, heading and every night newest first', async ({ page }) => {
    await expect(page).toHaveTitle(/Results Archive/);
    await expect(page.getByRole('heading', { level: 1, name: 'Results Archive' })).toBeVisible();
    expect(await cardIds(page)).toEqual(NEWEST_FIRST);
  });

  test('shows all-time stats across every scored result, leaving out pending ones', async ({ page }) => {
    const summary = page.getByTestId('all-time-summary');
    await expect(page.getByRole('heading', { level: 2, name: 'All-time' })).toBeVisible();

    const stat = (term: string) =>
      summary.locator('div', { has: page.locator('dt', { hasText: term }) }).locator('dd');
    await expect(stat('Nights played')).toHaveText('8');
    await expect(stat('Wins')).toHaveText('2');
    await expect(stat('Podiums')).toHaveText('6');
    await expect(stat('Average score')).toHaveText('77%');
    await expect(stat('Best score')).toHaveText('88%');
  });

  test('renders the filter form with options from the content', async ({ page }) => {
    const form = page.getByRole('form', { name: 'Filter and sort quiz nights', includeHidden: true });
    await expect(form).toHaveAttribute('method', 'get');

    await expect(page.getByLabel('Venue', { exact: true }).locator('option')).toHaveText([
      'All venues',
      "The King's Arms",
      'The Local Taproom',
      'The Red Lion',
    ]);
    await expect(page.getByLabel('Year', { exact: true }).locator('option')).toHaveText(['All years', '2026', '2025']);
    await expect(page.getByLabel('Finish', { exact: true }).locator('option')).toHaveText([
      'All finishes',
      'Wins',
      'Podium (top 3)',
      'Outside podium',
    ]);
    await expect(page.getByLabel('Sort', { exact: true }).locator('option')).toHaveText([
      'Newest first',
      'Oldest first',
      'Best score',
      'Best finish',
    ]);
    await expect(page.getByRole('status')).toBeAttached();
  });

  test('shows a card with every stat for one night', async ({ page }) => {
    const card = resultCard(page, '2026-11-24-red-lion');
    await expect(card.getByRole('heading', { level: 3, name: 'The Red Lion' })).toBeVisible();
    await expect(card.locator('time')).toHaveText('24 Nov 2026');
    await expect(card.locator('time')).toHaveAttribute('datetime', '2026-11-24T00:00:00.000Z');
    await expect(card).toContainText('38.5 / 50');
    await expect(card).toContainText('77%');
    await expect(card).toContainText('1st');
    await expect(card).toContainText('of 10');
    await expect(card.getByTestId('podium-badge')).toHaveText(/Winner/);
    // No bestRound override: derived from the highest round score %.
    await expect(card).toContainText('Best round');
    await expect(card).toContainText('History');
  });

  test('shows a pending night with its venue and date, and no score or finish', async ({ page }) => {
    const card = resultCard(page, '2026-12-08-kings-arms');
    await expect(card.getByRole('heading', { level: 3, name: "The King's Arms" })).toBeVisible();
    await expect(card.locator('time')).toHaveText('8 Dec 2026');
    await expect(card.getByTestId('score-pending')).toHaveText('Score pending');
    await expect(card.locator('dl')).toHaveCount(0);
    await expect(card.getByTestId('podium-badge')).toHaveCount(0);
    await expect(card.locator('details')).toHaveCount(0);
  });

  test('marks tied finishes for sighted and screen reader users', async ({ page }) => {
    const card = resultCard(page, '2026-11-17-kings-arms');
    await expect(card.locator('[aria-hidden="true"]', { hasText: '=2nd' })).toBeVisible();
    await expect(card.locator('.sr-only')).toHaveText('joint 2nd');
    await expect(card.getByTestId('podium-badge')).toHaveText(/Joint runner-up/);
  });

  test('prefers the bestRound override to the derived best round', async ({ page }) => {
    // Picture Round scored 10/10, but the entry names 80s Music & Film.
    const bestRound = resultCard(page, '2026-12-01-taproom')
      .locator('dl > div', { hasText: 'Best round' })
      .locator('dd');
    await expect(bestRound).toHaveText('80s Music & Film');
  });

  test('shows the round table and notes inside a closed details element', async ({ page }) => {
    const card = resultCard(page, '2026-12-01-taproom');
    const details = card.locator('details');
    const table = card.getByRole('table');

    await expect(details).not.toHaveAttribute('open');
    await expect(table).toBeHidden();

    await card.getByText('Rounds & notes').click();
    await expect(table).toBeVisible();
    await expect(table.getByRole('row')).toHaveCount(6); // header + 5 rounds
    await expect(table.getByRole('row', { name: /Picture Round/ })).toContainText('100%');
    await expect(card).toContainText('Missed out on first place by half a point');
  });

  test('labels the details by what it holds, and leaves it out when empty', async ({ page }) => {
    await expect(resultCard(page, '2026-11-17-kings-arms').locator('summary')).toHaveText('Notes');
    await expect(resultCard(page, '2026-11-24-red-lion').locator('summary')).toHaveText('Rounds');

    const bare = resultCard(page, '2026-11-10-taproom');
    await expect(bare.locator('details')).toHaveCount(0);
    await expect(bare.getByTestId('podium-badge')).toHaveCount(0);
    await expect(bare).not.toContainText('Best round');
  });
});

test.describe('Results in the site navigation', () => {
  test('nav links to the archive and marks it current', async ({ page }) => {
    await page.goto('/');
    const nav = page.getByRole('navigation', { name: 'Primary' });
    await nav.getByRole('link', { name: 'Results' }).click();

    await expect(page).toHaveURL(/\/results$/);
    await expect(
      page.getByRole('navigation', { name: 'Primary' }).getByRole('link', { name: 'Results' })
    ).toHaveAttribute('aria-current', 'page');
  });

  test('homepage links to all results', async ({ page }) => {
    await page.goto('/');

    await page.getByRole('link', { name: /see all results/i }).click();
    await expect(page).toHaveURL(/\/results$/);
  });
});

test.describe('Results archive without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('shows every night newest first, with the filters open', async ({ page }) => {
    await page.goto('/results');
    expect(await cardIds(page)).toEqual(NEWEST_FIRST);
    await expect(page.getByTestId('result-card').first()).toBeVisible();
    await expect(page.locator('#filters-panel')).toHaveAttribute('open');
    await expect(page.getByRole('button', { name: 'Apply' })).toBeVisible();
  });
});

test.describe('Results archive on narrow screens', () => {
  for (const path of ['/', '/results', '/christmas-quiz', '/general-knowledge', '/news-quiz', '/david-essex', '/photos']) {
    for (const width of [320, 390]) {
      test(`${path} has no horizontal overflow at ${width}px`, async ({ page }) => {
        await page.setViewportSize({ width, height: 720 });
        await page.goto(path);
        // Open every details element so round tables are measured too.
        await page.locator('details').evaluateAll((all) =>
          all.forEach((d) => d.setAttribute('open', ''))
        );

        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth - document.documentElement.clientWidth
        );
        expect(overflow).toBeLessThanOrEqual(0);
      });
    }
  }

  test('filter panel has a tappable summary on phones only', async ({ page, isMobile }) => {
    await page.goto('/results');
    const summary = page.locator('#filters-panel summary');
    if (isMobile) {
      await expect(summary).toBeVisible();
      const box = await summary.boundingBox();
      expect(box?.height).toBeGreaterThanOrEqual(44);
    } else {
      await expect(summary).toBeHidden();
    }
  });
});
