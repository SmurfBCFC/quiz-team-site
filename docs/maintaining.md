# Maintaining THE BIG FACT HUNT

This is the hands-on guide for whoever looks after the site: how it is
structured, how to add a quiz night, how to run its checks, and how to deploy
it. It describes the current repository setup; Vercel's connection to GitHub is
managed in the Vercel dashboard and is not stored in this repository.

For a plain-English overview, see `notes.md`, which the site shows at `/notes`.

## 1. Prepare your tools

Install Node.js 22.23.4 or newer and npm. The required Node version is recorded
in `package.json`.

Install the project's dependencies from the repository root:

```sh
npm ci
```

The site uses Astro for page generation, Tailwind CSS for styling, and Playwright
for browser-based tests.

## 2. Run the site locally

Start Astro's development server from the repository root:

```sh
npx astro dev --background
```

Open the local address reported by Astro (normally `http://localhost:4321`).
The main page is at `/`, the results archive is at `/results`, and the UK
Monopoly board is at `/monopoly`.

## 3. Understand the shared layout and styling

`src/layouts/Layout.astro` provides the document shell, page title, navigation,
and shared content width. Individual pages use this layout so the header and
navigation stay consistent.

Tailwind is enabled as a Vite plugin in `astro.config.mjs`. The global stylesheet
`src/styles/global.css` imports Tailwind, and the pages use Tailwind utility
classes for their layout, spacing, colors, and responsive styles.

The site's colours come from two theme scales defined in `src/styles/global.css`:
`base` for backgrounds, borders and text, and `accent` for highlights such as
the site name, scores and links. Use classes such as `bg-base-900` and
`text-accent-400`, not Tailwind's built-in colours, so the theme stays in one
place. To change the theme, edit the values in `global.css`, keeping each
shade's lightness close to the current one so text contrast stays readable.
The Monopoly property colours in `src/data/ukMonopolyBoard.ts` match the real
board and are not part of the theme.

## 4. Add and display quiz results

Quiz data lives in two content collections, defined and validated in
`src/content.config.ts`:

- **Venues** are JSON files under `src/content/venues/`. The filename is the
  venue's slug, for example `the-local-taproom.json` containing
  `{ "name": "The Local Taproom" }`. An optional `town` can be added.
- **Results** are JSON files under `src/content/results/`, one per quiz night.
  Name each file after the date and venue, for example
  `src/content/results/2026-12-14-the-red-lion.json`:

```json
{
  "date": "2026-12-14",
  "venue": "the-red-lion",
  "score": 38.5,
  "maxScore": 50,
  "position": 3,
  "totalTeams": 12
}
```

Both folders start empty, with a `.gitkeep` file so Git keeps them; until the
first result is added, the site shows "No quiz results logged yet.". Complete
examples, using every optional field, are in `tests/fixtures/content/`.

To add a quiz before the score is in, give only `date` and `venue`. The
result is **pending**: the site shows "Score pending" and leaves it out of the
stats. Add `score`, `position` and `totalTeams` to the same file afterwards;
the build fails if only some of the three are given.

`maxScore` is optional. Leave it out when the quiz didn't announce a maximum:
the score then shows on its own ("71.5" rather than "71.5 / 80"), with no
percentage, and the night is left out of the average and best score stats.

`venue` is the slug of a venue file, so a result at a new venue needs its venue
file first. Scores may include half points (`41.5`). The optional fields are:

- `tied`: `true` when the finish was shared ("joint 2nd", shown as `=2nd`).
- `rounds`: a list of `{ "name", "score", "max" }`. Round scores need not add
  up to the total, because of jokers and bonuses.
- `bestRound`: the round to highlight. When omitted, the best round is worked
  out from `rounds`.
- `notes`: free text about the night.

The build fails when an entry breaks the rules: a position above `totalTeams`,
a score above `maxScore`, a round score above its max, a repeated round name, a
score that isn't a whole or half number, only some of the three score and
finish fields, `maxScore`, rounds or `bestRound` on a pending result, or a venue
slug with no venue file.
Pages load results through `loadResults()` in `src/lib/loadResults.ts`, which
attaches each venue and sorts newest first.

The home page (`src/pages/index.astro`) uses `loadResults()` to display the
newest result. This keeps result data out of the page template. Terms such as
*podium* and *best round* are defined in `GLOSSARY.md`, and the reasons behind
these rules are recorded in `docs/adr/`.

### Add photos from a quiz night

The repo is public: a photo is public as soon as it is pushed, even if it is
deleted later. Only add photos everyone in them is happy to have online.

1. **Prepare the photos.** Export them as JPEG (iPhone HEIC photos won't
   build), about 2,000 pixels on the long side, **with the location
   removed**. On a Mac, in Photos choose File > Export and untick "Location";
   on an iPhone, tap Options on the share sheet and turn off Location.
2. **Copy them** into a folder named after the night's result, for example
   `src/content/photos/2026-12-14-the-courtyard/`.
3. **List them** in a JSON file with the same name beside the folder,
   `src/content/photos/2026-12-14-the-courtyard.json`, in the order to show
   them:

```json
{
  "photos": [
    {
      "src": "./2026-12-14-the-courtyard/team.jpg",
      "alt": "The team at a table, holding up the answer sheet",
      "caption": "Fourth out of 22"
    }
  ]
}
```

`alt` describes the photo for screen readers and is required; `caption` is
optional and shown under the photo. An optional `title` beside `photos`
(for example `"title": "The Courtyard Xmas Quiz"`) replaces the venue name as
the night's heading on `/photos`. Then run `npm test` **before committing**:
it fails if any photo still has a GPS location (`src/lib/photoLocation.ts`).
The build fails if the JSON file's name doesn't match a result, or a `src`
path is wrong.

`/photos` (`src/pages/photos.astro`) shows each night with photos, newest
first, using `loadPhotoNights()` from `src/lib/loadPhotos.ts`. The result's
card on `/results` links to them. The site serves resized copies, never the
original files. See `docs/adr/0006-photos.md`.

## 5. Add a page or feature

Astro maps files in `src/pages/` to routes:

- `src/pages/index.astro` creates `/`.
- `src/pages/results.astro` creates `/results`, the archive of every quiz night.
  Each night is drawn by `src/components/ResultCard.astro`. A small script,
  `src/scripts/resultsArchive.ts`, filters and sorts the nights in the browser
  and keeps the choices in the URL (for example
  `/results?venue=the-local-taproom&sort=score`), so a view can be shared.
  Without JavaScript the page still lists every night, newest first.
- `src/pages/monopoly.astro` creates `/monopoly`.
- `src/pages/christmas-quiz.astro` creates `/christmas-quiz` (200 questions in
  10 rounds of 20) and `src/pages/general-knowledge.astro` creates
  `/general-knowledge` (100 questions in 10 rounds of 10), and
  `src/pages/david-essex.astro` creates `/david-essex` (30 questions in 3
  rounds of 10). Each quiz's questions are in its own file,
  `src/data/christmasQuiz.ts`, `src/data/generalKnowledgeQuiz.ts` and
  `src/data/davidEssexQuiz.ts`, using the shared shape in
  `src/data/quiz.ts`. `src/components/QuizRounds.astro` draws these pages, with
  each answer in a `<details>` element, so they need no JavaScript.
  `src/data/quiz.test.ts` checks every quiz's round sizes and that no question
  repeats; update it if the round sizes change, and add any new quiz to it.
- `src/pages/news-quiz.astro` creates `/news-quiz`: one week's stories and a
  news round, all in `NEWS_WEEK` in `src/data/newsQuiz.ts`. The page doesn't
  update itself. To publish a new week, replace `NEWS_WEEK` with the new dates,
  stories and questions. `src/data/quiz.test.ts` checks that the week is
  seven days long, that every story falls inside it, in date order, with at
  least two `https` sources, and that the round has 10 questions. Update the
  story count in `tests/news-quiz.spec.ts` if it changes.

### Home-screen app settings

The site can be added to a phone's home screen (Safari's "Add to Home
Screen", Chrome's "Install app"). That comes from files in `public/` and tags
in `src/layouts/Layout.astro`, not from any app store:

- `public/manifest.webmanifest`: the app's name ("The Big Fact Hunt"), short
  name under the icon ("Fact Hunt"), start page, full-screen
  (`"display": "standalone"`) and colours. The colours are hex versions of
  `--color-base-950`; update them if the theme changes.
- `public/icons/`: `apple-touch-icon.png` (180px, used by iPhone) and
  `icon-192.png` / `icon-512.png` (used by Android and the manifest). The
  512px one doubles as the "maskable" icon, so keep its design inside the
  middle 80%.
- In the layout's `<head>`: links to both, the theme colour, and iPhone
  settings. The status bar is translucent and the viewport uses
  `viewport-fit=cover`, so `.safe-top` and the body padding in
  `src/styles/global.css` keep content clear of the clock and notch.

`tests/installable.spec.ts` checks the tags, the manifest and each icon's
size. Changing the icon means replacing the three PNGs at the same sizes; an
installed copy keeps its old icon until it is removed and added again.

The Monopoly page uses the typed board data in `src/data/ukMonopolyBoard.ts`.
Its small client-side script powers the colour filters and Quiz Mode; the rest
of each page is rendered by Astro.

For another page, add an `.astro` file under `src/pages/` and use the shared
layout. Keep reusable site-wide layout in `src/layouts/`, structured quiz data
in the content collection, and page-specific data or logic near the feature
that uses it.

## 6. Build and test before deploying

Build the static site:

```sh
npm run build
```

Astro writes the production site to `dist/`. Preview that build locally with:

```sh
npm run preview
```

Unit tests use Vitest. They live next to the code they test (`*.test.ts` in
`src/`) and cover the shared results logic in `src/lib/results.ts` and the
validation rules in `src/content.config.ts`. Run them with:

```sh
npm test
```

Browser tests are in `tests/` and are configured by `playwright.config.ts`.
Playwright builds the site and starts an Astro preview server for the tests.
Run the full configured browser suite with:

```sh
npx playwright test
```

The tests cover the homepage, the results archive and the interactive Monopoly
page, in three
desktop browsers and on two phone sizes (Pixel 7 and iPhone 14). To run only
Chromium and the Pixel 7, as CI does:

```sh
npx playwright test --project=chromium --project=mobile-chrome
```

Browser tests run against fixture data in `tests/fixtures/content/`, not the
real results, so they can check filtering and sorting against known entries.
Playwright sets `QUIZ_CONTENT_DIR=./tests/fixtures/content` for its build.
That build gets its own cache and output folder under
`node_modules/.astro-fixtures/`, so it never mixes with the real site in
`dist/`. The tests therefore pass whether or not any real results exist.

To look at the fixture site yourself:

```sh
QUIZ_CONTENT_DIR=./tests/fixtures/content npm run build
QUIZ_CONTENT_DIR=./tests/fixtures/content npm run preview
```

The Playwright server command passes `--ignore-lock` to `astro preview`.
When Astro detects that an AI agent is running it, `preview` otherwise moves
to the background, and Playwright reports that the server exited early.

If needed, install the browser binaries locally with:

```sh
npx playwright install
```

## 7. Let GitHub Actions check changes

The workflow is `.github/workflows/ci.yml`. GitHub Actions runs it for pushes
and pull requests targeting `main`. It installs dependencies, installs
Chromium, builds the site, and runs the Chromium Playwright tests. It also
uploads a Playwright HTML report artifact, retained for seven days.

Keep the workflow inside `.github/workflows/`; GitHub does not discover Actions
workflows in a plain `github/workflows/` directory.

## 8. Deploy through Vercel

This is a static Astro site, so it does not need a Vercel adapter or a custom
`vercel.json` for a standard deployment.

1. Push the project to its GitHub repository.
2. In Vercel, import that GitHub repository as a new project and authorize
   access if prompted.
3. Let Vercel detect Astro. Check that the production branch is `main` and the
   build command is `npm run build`; Astro's build output is `dist/`.
4. Deploy the project. Vercel will provide a deployment URL.
5. After the Git integration is connected, pushes to `main` create production
   deployments. Other branches and pull requests can receive preview
   deployments.

The Vercel project connection, production domain, and any environment variables
are managed in Vercel, not in this repository. Check the Vercel dashboard to
confirm those settings for the live site.

## 9. Update the live site

To publish a change, edit the relevant page, layout, style, or data file; run
the build and tests; then commit and push the change to GitHub. Once the CI
workflow passes, merging or pushing to `main` triggers Vercel's production
deployment when the repository is connected.
