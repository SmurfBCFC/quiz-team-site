# 2. Progressive-enhancement filtering for the results archive

Date: 2026-12-14
Status: Accepted

## Context

The `/results` archive needs filtering (venue, year, finish) and sorting. The
site is statically generated on Vercel, so no server reads query strings at
request time. Project conventions keep pages free of client JavaScript unless
there is genuine interactivity.

Options considered:

- A framework island (React or similar). Adds a dependency and a hydration cost
  for a handful of selects.
- Pre-rendered routes per filter (`/results/venue/<slug>`). Zero JavaScript, but
  routes multiply with every combination and filters cannot combine.
- A plain `<form method="get">` enhanced by a small vanilla TypeScript script.

## Decision

The server renders every result card, with `data-*` attributes for filtering
and sorting, inside a page that also renders a `<form method="get">`. A vanilla
script in the page reads `?venue`, `?year`, `?finish` and `?sort`, hides
non-matching cards with the `hidden` attribute, reorders cards in the DOM, and
keeps the URL in sync with `history.replaceState`. Default values never appear
in the URL, and invalid values are dropped.

Filtering and sorting logic lives in a pure module shared by the page
frontmatter and the script, so server and client cannot disagree.

## Consequences

- Without JavaScript, the archive shows every result, newest first. The form's
  Apply button still submits, but the static page can't read the query, so the
  full list comes back. Visitors without JavaScript get browsing, not filtering.
- Filtered views are shareable URLs.
- Every result is in the HTML, which is fine at this data volume; revisit if
  the archive grows to hundreds of nights.
