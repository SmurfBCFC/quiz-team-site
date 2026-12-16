# How THE BIG FACT HUNT was built and deployed

THE BIG FACT HUNT is the website of The Big Fact Hunt, our pub quiz team, where
we keep our scores. This page explains, in plain terms, how the site is put together and
how a change gets from an idea to the live site.

## What the site does

- The **home page** shows the latest quiz night: where we played, the date, our
  score and where we finished.
- The **results archive** at `/results` lists every quiz night, with all-time
  stats such as wins, podium finishes and average score. You can filter the
  nights by venue, year and finish, sort them, and share a link to exactly
  what you're looking at.
- The **photos page** at `/photos` shows pictures from our quiz nights,
  grouped by night, newest first. A night with photos links to them from its
  result.
- The **Monopoly board** at `/monopoly` is a reference for questions about the
  UK board, with a quiz mode for practice.
- The **general knowledge quiz** at `/general-knowledge` has 100 classic pub
  quiz questions in 10 rounds, and the **Christmas quiz** at
  `/christmas-quiz` has 200 festive ones. The **David Essex quiz** at
  `/david-essex` has 30 questions on the singer's hits, films and stage roles.
  Each answer stays hidden until you open it.
- The **news quiz** at `/news-quiz` sums up a week's main stories, each
  linked to the reports it's based on, followed by a round of questions about
  them. It covers one week and is updated by hand.

## Put it on your phone

The site can sit on your phone's home screen like an app, with its own
"Fact Hunt" icon, opening full screen without the browser's address bar.

- **iPhone:** open [thebigfacthunt.com](https://thebigfacthunt.com) in
  Safari, tap the Share button (the square with an arrow), then **Add to Home
  Screen** and **Add**. If you opened the link from another app, such as
  WhatsApp, choose "Open in Safari" first.
- **Android:** open it in Chrome, tap the ⋮ menu, then **Add to Home screen**
  or **Install app**.

It is the same website, so it's always up to date: there is nothing to update
or download from an app store.

## What it's built with

The site is made with [Astro](https://astro.build), which turns the site's
source into plain web pages before anyone visits. There's no server working
out each page on demand and no database, so pages load quickly and there is
very little that can break.

The look comes from [Tailwind CSS](https://tailwindcss.com), and the code is
written in TypeScript, which catches many mistakes before the site is built.

Almost everything works without JavaScript. Only the results filters and the
Monopoly quiz mode use a small script, and without it the results page still
lists every night.

## Where the scores live

Each quiz night is one small file in the project, and so is each venue. A
night's file holds the date, the venue, our score out of the maximum, where we
finished out of how many teams, and, if we want, the round scores and a note
about the night.

On the day of a quiz we can add the night with just the date and venue. The
site then shows it as **Score pending**, and we fill in the score once the
quiz is over.

Every file is checked when the site is built. If a score is higher than the
maximum, we finish 15th out of 14 teams, or a night names a venue that doesn't
exist, the build stops and the mistake never reaches the live site.

## How it's checked

Two sets of automated tests run before any change goes live:

- **Unit tests** check the rules behind the numbers: how scores are compared,
  what counts as a win or a podium finish, and how filters and sorting behave.
- **Browser tests** open the real pages in Chrome, Firefox and Safari, and on
  two phone sizes, then click through them as a visitor would.

The browser tests use a set of made-up quiz nights rather than our real
results, so they check the same things however many real nights we've played.

## How it goes live

The project lives on GitHub at
[github.com/SmurfBCFC/quiz-team-site](https://github.com/SmurfBCFC/quiz-team-site),
and the site is hosted by [Vercel](https://vercel.com) at
[thebigfacthunt.com](https://thebigfacthunt.com). The domain is registered
with Namecheap, whose DNS points it at Vercel; Vercel's own address for the
site, quiz-team-site.vercel.app, still works too.

A change, such as a new quiz night, goes live in four steps:

1. The change is made on a separate branch, so the live site isn't touched.
2. A pull request on GitHub proposes it. GitHub Actions builds the site and
   runs the tests, and Vercel publishes a preview copy of the site to look at.
3. When the tests pass and the preview looks right, the pull request is merged
   into the main branch.
4. Vercel sees the change on the main branch, builds the site again, and
   publishes it. This usually takes a minute or two.

If something goes wrong, the change can be reverted the same way and the
previous version goes back up.

## Want the details?

The hands-on guide, with every command for running, testing and deploying the
site, is in
[docs/maintaining.md](https://github.com/SmurfBCFC/quiz-team-site/blob/main/docs/maintaining.md).
The terms the site uses, such as *podium* and *best round*, are defined in
[GLOSSARY.md](https://github.com/SmurfBCFC/quiz-team-site/blob/main/GLOSSARY.md),
and the reasons behind its main decisions are recorded in
[docs/adr](https://github.com/SmurfBCFC/quiz-team-site/tree/main/docs/adr).
