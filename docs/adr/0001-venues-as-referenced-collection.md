# 1. Venues as a referenced content collection

Date: 2026-12-14
Status: Accepted

## Context

A result's venue was free text. The `/results` archive filters by venue, so
spellings such as "The Local Taproom", "Local Taproom" and "the local taproom "
would appear as three venues, and the filter would quietly split.

Options considered:

- Group results by a slug of the free-text venue name. This catches case and
  whitespace differences, but not "The" versus no "The".
- A hardcoded `z.enum` of venues in the schema.
- A `venues` content collection that results reference.

## Decision

Venues live in `src/content/venues/<slug>.json` as `{ name, town? }`. A result's
`venue` field is `reference('venues')` and holds the venue's slug. The slug is
also the `?venue=` value in archive URLs.

Astro only logs a warning when a reference points at a missing entry, so pages
load results through `loadResults()` in `src/lib/loadResults.ts`, which throws
on an unknown venue. The build therefore fails on a venue typo.

## Consequences

- One canonical display name per venue; renaming a venue is a one-file change.
- Adding a result at a new venue needs a venue file first.
- Pages must load results through `loadResults()`, not `getCollection('results')`
  directly, or they lose the missing-venue check.
