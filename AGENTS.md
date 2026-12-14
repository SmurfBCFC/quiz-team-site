## Development

When starting the dev server, use background mode:

```
astro dev --background
```

Manage the background server with `astro dev stop`, `astro dev status`, and `astro dev logs`.

## Documentation

Full documentation: https://docs.astro.build

Consult these guides before working on related tasks:

- [Adding pages, dynamic routes, or middleware](https://docs.astro.build/en/guides/routing/)
- [Working with Astro components](https://docs.astro.build/en/basics/astro-components/)
- [Using React, Vue, Svelte, or other framework components](https://docs.astro.build/en/guides/framework-components/)
- [Adding or managing content](https://docs.astro.build/en/guides/content-collections/)
- [Adding styles or using Tailwind](https://docs.astro.build/en/guides/styling/)
- [Supporting multiple languages](https://docs.astro.build/en/guides/internationalization/)

---

## Project Context: Quiz Team Portfolio Site

### Stack & Tooling
- **Framework:** Astro (Static Site Generation + Content Collections)
- **Language:** TypeScript (Strict mode enabled)
- **Styling:** Tailwind CSS
- **Testing:** Playwright (End-to-End & Smoke Tests)
- **Hosting:** Vercel (deployed from GitHub `main` branch)

### Architecture & Conventions
- Store all quiz night results in `src/content/results/` as JSON files validated by `src/content.config.ts`.
- Keep static UI components in `src/components/` as `.astro` files (zero client-side JS by default).
- Only add client-side JavaScript or React/TypeScript islands when genuine interactivity is required.
- Use semantic HTML (`<main>`, `<header>`, `<article>`, `<section>`) and accessible contrast/headings to support both screen readers and clean Playwright locators.

### Definition of Done (DoD)
Before considering any feature or refactor complete:
1. TypeScript and Astro build cleanly with zero errors: `npm run build`
2. All Playwright tests pass against the built or preview server: `npx playwright test`
3. No hardcoded quiz data inside page templates—use Content Collections.

---

## Agent skills

### Issue tracker

Issues live in GitHub Issues on `SmurfBCFC/quiz-team-site`, managed with the `gh` CLI. See `docs/agents/issue-tracker.md`.

### Triage labels

Uses the five default labels: `needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, `wontfix`. See `docs/agents/triage-labels.md`.

### Domain docs

Single-context: one `GLOSSARY.md` and `docs/adr/` at the repo root. See `docs/agents/domain.md`.
