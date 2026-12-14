# 5. Optional max score

Date: 2026-12-14
Status: Accepted

## Context

The Courtyard quiz on 14 December 2026 gave the team's score (71.5) and finish
(4th of 22) but not the quiz's maximum. ADR 0004 made `score`, `maxScore`,
`position` and `totalTeams` a group that is given all together or not at all,
so the night could not be recorded without inventing a max score.

## Decision

`maxScore` leaves the group. A scored result needs `score`, `position` and
`totalTeams`; `maxScore` is optional. A pending result still may not set it.

A night with no max score has no **score %** (`outcomePct` returns undefined):

- the score shows on its own, with no "/ max" and no percentage;
- it counts towards nights played, wins and podiums, but not towards the
  average or best score; when no night has a max score, those two stats are
  hidden;
- when sorting by score it comes after every night with a score %, newest
  first, and before pending results.

Raw scores are not compared with percentages, because max scores differ
between quizzes.

## Consequences

- A night can be recorded with only the facts the quiz gave.
- Adding the max score later is a one-line change to the result file.
- Code that reads a score % must handle it being undefined, which the types
  enforce.
