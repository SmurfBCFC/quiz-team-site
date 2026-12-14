// @ts-check
import { defineConfig } from 'astro/config';

import tailwindcss from '@tailwindcss/vite';

// Builds against test fixtures (QUIZ_CONTENT_DIR, see src/content.config.ts)
// get their own cache and output folder. Astro's content store keeps entries
// between builds, so a shared cache would mix real results into the fixtures,
// and a shared dist/ would leave fixture pages where the real site belongs.
const usesFixtures = Boolean(process.env.QUIZ_CONTENT_DIR);

// https://astro.build/config
export default defineConfig({
  ...(usesFixtures && {
    cacheDir: './node_modules/.astro-fixtures',
    outDir: './node_modules/.astro-fixtures/dist',
  }),
  vite: {
    plugins: [tailwindcss()]
  }
});
