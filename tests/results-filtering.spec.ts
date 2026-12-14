import { test, expect, type Page } from '@playwright/test';

/*
 * Runs against tests/fixtures/content (see playwright.config.ts):
 *
 * id                      venue       score %  finish   year
 * 2026-12-08-kings-arms   kings-arms  pending  pending  2026
 * 2026-12-01-taproom      taproom     84       2/14     2026
 * 2026-11-24-red-lion     red-lion    77       1/10     2026
 * 2026-11-17-kings-arms   kings-arms  75       =2/12    2026
 * 2026-11-10-taproom      taproom     50       9/14     2026
 * 2026-03-05-red-lion     red-lion    88       3/18     2026
 * 2025-12-02-kings-arms   kings-arms  85       =1/8     2025
 * 2025-10-14-taproom      taproom     80       2/20     2025
 * 2025-06-01-red-lion     red-lion    80       5/9      2025
 */
const P = '2026-12-08-kings-arms'; // pending: no score yet
const A = '2026-12-01-taproom';
const B = '2026-11-24-red-lion';
const C = '2026-11-17-kings-arms';
const D = '2026-11-10-taproom';
const E = '2026-03-05-red-lion';
const F = '2025-12-02-kings-arms';
const G = '2025-10-14-taproom';
const H = '2025-06-01-red-lion';
const NEWEST_FIRST = [P, A, B, C, D, E, F, G, H];

const resultCard = (page: Page, id: string) => page.locator(`[id="${id}"]`);

/** Ids of the cards a visitor can see, in page order. */
const visibleIds = (page: Page) =>
  page
    .getByTestId('result-card')
    .evaluateAll((cards) => cards.filter((c) => !(c as HTMLElement).hidden).map((c) => c.id));

const status = (page: Page) => page.locator('#results-status');

/** Picks a filter value, opening the collapsed panel first on phones. */
async function choose(page: Page, label: string, value: string) {
  const panel = page.locator('#filters-panel');
  if (!(await panel.evaluate((d) => (d as HTMLDetailsElement).open))) {
    await panel.locator('summary').click();
  }
  await page.getByLabel(label, { exact: true }).selectOption(value);
}

const search = (page: Page) => new URL(page.url()).search;

test.describe('Filtering', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/results');
  });

  test('shows a count of every night by default', async ({ page }) => {
    expect(await visibleIds(page)).toEqual(NEWEST_FIRST);
    await expect(status(page)).toHaveText('Showing 9 of 9 nights');
  });

  test('finish: wins include joint wins', async ({ page }) => {
    await choose(page, 'Finish', 'win');
    expect(await visibleIds(page)).toEqual([B, F]);
    await expect(status(page)).toHaveText('Showing 2 of 9 nights');
  });

  test('finish: podium includes wins and ties', async ({ page }) => {
    await choose(page, 'Finish', 'podium');
    expect(await visibleIds(page)).toEqual([A, B, C, E, F, G]);
  });

  test('finish: outside podium', async ({ page }) => {
    await choose(page, 'Finish', 'outside');
    expect(await visibleIds(page)).toEqual([D, H]);
  });

  test('venue', async ({ page }) => {
    await choose(page, 'Venue', 'the-local-taproom');
    expect(await visibleIds(page)).toEqual([A, D, G]);
  });

  test('venue includes a pending night', async ({ page }) => {
    await choose(page, 'Venue', 'the-kings-arms');
    expect(await visibleIds(page)).toEqual([P, C, F]);
  });

  test('year', async ({ page }) => {
    await choose(page, 'Year', '2025');
    expect(await visibleIds(page)).toEqual([F, G, H]);
  });

  test('filters combine with AND', async ({ page }) => {
    await choose(page, 'Venue', 'the-red-lion');
    await choose(page, 'Finish', 'podium');
    expect(await visibleIds(page)).toEqual([B, E]);

    await choose(page, 'Year', '2025');
    expect(await visibleIds(page)).toEqual([]);
  });

  test('no matches shows a message and a way back', async ({ page }) => {
    // The King's Arms has a pending night, which matches no finish filter.
    await choose(page, 'Venue', 'the-kings-arms');
    await choose(page, 'Finish', 'outside');

    expect(await visibleIds(page)).toEqual([]);
    await expect(status(page)).toContainText('No results match these filters.');

    await status(page).getByRole('link', { name: 'Clear filters' }).click();
    await expect(page).toHaveURL(/\/results$/);
    expect(await visibleIds(page)).toEqual(NEWEST_FIRST);
  });

  test('hides the Apply button once the script runs', async ({ page }) => {
    await expect(page.getByRole('button', { name: 'Apply' })).toBeHidden();
  });
});

test.describe('Sorting', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/results');
  });

  test('oldest first', async ({ page }) => {
    await choose(page, 'Sort', 'oldest');
    expect(await visibleIds(page)).toEqual([...NEWEST_FIRST].reverse());
  });

  test('best score by percentage, ties newest first, pending last', async ({ page }) => {
    await choose(page, 'Sort', 'score');
    // G and H are both 80%: G is newer.
    expect(await visibleIds(page)).toEqual([E, F, A, G, H, B, C, D, P]);
  });

  test('best finish by position, then larger field, then newest, pending last', async ({ page }) => {
    await choose(page, 'Sort', 'finish');
    // 1st: B (of 10), F (=1st of 8). 2nd: G (of 20), A (of 14), C (=2nd of 12).
    expect(await visibleIds(page)).toEqual([B, F, G, A, C, E, H, D, P]);
  });

  test('sorting applies to the filtered set', async ({ page }) => {
    await choose(page, 'Venue', 'the-red-lion');
    await choose(page, 'Sort', 'score');
    expect(await visibleIds(page)).toEqual([E, H, B]);
  });
});

test.describe('URL state', () => {
  test('a shared URL restores the view and the controls', async ({ page }) => {
    await page.goto('/results?venue=the-red-lion&sort=score');

    expect(await visibleIds(page)).toEqual([E, H, B]);
    await expect(status(page)).toHaveText('Showing 3 of 9 nights');
    await expect(page.getByLabel('Venue', { exact: true })).toHaveValue('the-red-lion');
    await expect(page.getByLabel('Sort', { exact: true })).toHaveValue('score');
    await expect(page.getByLabel('Year', { exact: true })).toHaveValue('');
  });

  test('changing a control updates the URL, leaving out defaults', async ({ page }) => {
    await page.goto('/results');

    await choose(page, 'Finish', 'podium');
    await choose(page, 'Sort', 'finish');
    expect(search(page)).toBe('?finish=podium&sort=finish');

    await choose(page, 'Sort', 'newest');
    await choose(page, 'Finish', '');
    await expect(page).toHaveURL(/\/results$/);
  });

  test('filter changes do not add history entries', async ({ page }) => {
    await page.goto('/');
    await page.goto('/results');
    const historyLength = await page.evaluate(() => history.length);

    await choose(page, 'Venue', 'the-red-lion');
    await choose(page, 'Year', '2026');
    await choose(page, 'Sort', 'oldest');
    expect(await page.evaluate(() => history.length)).toBe(historyLength);

    await page.goBack();
    await expect(page).toHaveURL(/\/$/);
  });

  test('invalid params are ignored and removed from the URL', async ({ page }) => {
    await page.goto('/results?venue=nowhere&year=1999&sort=banana&finish=win');

    expect(search(page)).toBe('?finish=win');
    expect(await visibleIds(page)).toEqual([B, F]);
    await expect(page.getByLabel('Venue', { exact: true })).toHaveValue('');
    await expect(page.getByLabel('Sort', { exact: true })).toHaveValue('newest');
  });

  test('the hash is kept alongside the query', async ({ page }) => {
    await page.goto(`/results?venue=the-local-taproom#${A}`);
    await choose(page, 'Sort', 'score');
    await expect(page).toHaveURL(new RegExp(`/results\\?venue=the-local-taproom&sort=score#${A}$`));
  });
});

test.describe('Links to a single night', () => {
  test('clear filters that would hide the linked night, keeping the sort', async ({ page }) => {
    // A came 2nd, so the win filter would hide it.
    await page.goto(`/results?finish=win&sort=score#${A}`);

    await expect(page).toHaveURL(new RegExp(`/results\\?sort=score#${A}$`));
    expect(await visibleIds(page)).toEqual([E, F, A, G, H, B, C, D, P]);
    await expect(page.getByLabel('Finish', { exact: true })).toHaveValue('');
    await expect(resultCard(page, A).locator('details')).toHaveAttribute('open');
    await expect(resultCard(page, A)).toBeInViewport();
  });

  test('keep filters that already show the linked night', async ({ page }) => {
    await page.goto(`/results?venue=the-local-taproom#${A}`);

    expect(search(page)).toBe('?venue=the-local-taproom');
    expect(await visibleIds(page)).toEqual([A, D, G]);
    await expect(resultCard(page, A).locator('details')).toHaveAttribute('open');
  });

  test('changing the hash on the page reveals that night too', async ({ page }) => {
    await page.goto('/results?finish=outside');
    await page.evaluate((id) => (location.hash = id), B);

    await expect(resultCard(page, B)).toBeVisible();
    await expect(resultCard(page, B).locator('details')).toHaveAttribute('open');
    expect(search(page)).toBe('');
  });

  test('ignore a malformed hash without breaking the page', async ({ page }) => {
    const errors: Error[] = [];
    page.on('pageerror', (error) => errors.push(error));

    await page.goto('/results?finish=win#%E0');
    await page.evaluate(() => (location.hash = '%E0%A4'));
    await choose(page, 'Finish', 'outside');

    expect(await visibleIds(page)).toEqual([D, H]);
    expect(errors).toEqual([]);
  });

  test('ignore a hash that is not a result', async ({ page }) => {
    await page.goto('/results?finish=win#all-time-heading');
    expect(search(page)).toBe('?finish=win');
    expect(await visibleIds(page)).toEqual([B, F]);
  });
});

test.describe('Filter panel', () => {
  test('collapses on phones and counts active choices', async ({ page, isMobile }) => {
    test.skip(!isMobile, 'Phone layout only');
    await page.goto('/results?venue=the-red-lion&sort=score');

    const panel = page.locator('#filters-panel');
    await expect(panel).not.toHaveAttribute('open');
    await expect(panel.locator('summary')).toHaveText('Filter & sort (2 active)');

    await choose(page, 'Year', '2026');
    await expect(panel.locator('summary')).toHaveText('Filter & sort (3 active)');
  });

  test('stays open on wide screens, and reopens when a phone-width window widens', async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, 'Desktop layout only');
    const panel = page.locator('#filters-panel');

    await page.goto('/results');
    await expect(panel).toHaveAttribute('open');

    await page.setViewportSize({ width: 375, height: 800 });
    await page.reload();
    await expect(panel).not.toHaveAttribute('open');

    await page.setViewportSize({ width: 1024, height: 800 });
    await expect(panel).toHaveAttribute('open');
    await expect(page.getByLabel('Venue', { exact: true })).toBeVisible();
  });
});
