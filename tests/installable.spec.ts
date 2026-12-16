import { test, expect } from '@playwright/test';

// What Safari's "Add to Home Screen" and Chrome's "Install app" read.
test.describe('Installable as a home-screen app', () => {
  test('every page links the manifest, icon and app settings', async ({ page }) => {
    for (const path of ['/', '/results', '/photos', '/christmas-quiz']) {
      await page.goto(path);
      await expect(page.locator('link[rel="manifest"]')).toHaveAttribute('href', '/manifest.webmanifest');
      await expect(page.locator('link[rel="apple-touch-icon"]')).toHaveAttribute('href', '/icons/apple-touch-icon.png');
      await expect(page.locator('meta[name="theme-color"]')).toHaveAttribute('content', '#000c06');
      await expect(page.locator('meta[name="apple-mobile-web-app-title"]')).toHaveAttribute('content', 'Fact Hunt');
      await expect(page.locator('meta[name="viewport"]')).toHaveAttribute('content', /viewport-fit=cover/);
    }
  });

  test('the manifest opens full screen from the home page, with icons', async ({ request }) => {
    const response = await request.get('/manifest.webmanifest');
    expect(response.ok()).toBe(true);
    const manifest = await response.json();

    expect(manifest).toMatchObject({
      name: 'The Big Fact Hunt',
      short_name: 'Fact Hunt',
      start_url: '/',
      display: 'standalone',
      theme_color: '#000c06',
    });
    const sizes = manifest.icons.map((icon: { sizes: string }) => icon.sizes);
    expect(sizes).toContain('192x192');
    expect(sizes).toContain('512x512');
    expect(manifest.icons.some((icon: { purpose: string }) => icon.purpose === 'maskable')).toBe(true);
  });

  test('every icon is a PNG of the size it claims', async ({ request }) => {
    const icons: [string, number][] = [
      ['/icons/apple-touch-icon.png', 180],
      ['/icons/icon-192.png', 192],
      ['/icons/icon-512.png', 512],
    ];
    for (const [path, size] of icons) {
      const response = await request.get(path);
      expect(response.ok(), path).toBe(true);
      const png = await response.body();
      // PNG signature, then the IHDR chunk's width and height.
      expect(png.subarray(1, 4).toString('ascii'), path).toBe('PNG');
      expect([png.readUInt32BE(16), png.readUInt32BE(20)], path).toEqual([size, size]);
    }
  });
});
