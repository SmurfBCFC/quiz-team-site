# 4. Pending results

Date: 2026-12-14
Status: Accepted

## Context

The team wants a quiz night on the site on the day it is played, before the
score is known. The schema required `score`, `maxScore`, `position` and
`totalTeams`, so a night could only be added once it was over and scored.

Options considered: a separate "upcoming" collection, a `status` field, or
making the outcome fields optional as a group.

## Decision

A result with only `date` and `venue` is **pending**. The four outcome fields
are optional, but a result gives all four or none: a partial outcome fails the
build. `rounds`, `bestRound` and `tied: true` also fail on a pending result,
because they describe an outcome.

In code, `ResultFacts.outcome` is undefined while a result is pending. Pending
results:

- show "Score pending" in place of the score and finish;
- are left out of the all-time stats;
- match venue and year filters, but no finish filter;
- sort after every scored result when sorting by score or finish.

The score is filled in later by adding the four fields to the same file, so
the result keeps its id and any links to it.

## Consequences

- Tonight's quiz can go on the site before it is played.
- A forgotten pending result stays on the site as "Score pending" until
  someone fills it in; nothing flags it as stale.
- Code that reads scores must handle a missing outcome, which the types
  enforce.
