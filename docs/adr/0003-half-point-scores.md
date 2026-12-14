# 3. Half-point scores

Date: 2026-12-14
Status: Accepted

## Context

The schema required whole-number scores, but pub quizzes award half marks: the
team's debut was lost by half a point. A half-point result could not be
recorded.

Options considered: any non-negative number, multiples of 0.5 only, or whole
numbers only.

## Decision

A result's `score` and each round's `score` must be non-negative multiples of
0.5, checked by a Zod refinement (`Number.isInteger(n * 2)`). `maxScore`,
round `max`, `position` and `totalTeams` stay whole numbers.

Half scores display as decimals (`41.5`), not as `41½`, so sorting and test
assertions stay simple.

## Consequences

- Real pub quiz scoring can be recorded.
- Typos such as `4.2` still fail the build.
- A quiz that awards quarter points would need this decision revisited.
