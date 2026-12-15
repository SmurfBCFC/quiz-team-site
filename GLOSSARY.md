# Glossary

Terms used across the site, its content and its tests.

**Result**
One quiz night the team played: date, venue, score, finish and optional
rounds and notes. A result may be **pending** until the score is in. Stored as one JSON file in `src/content/results/`; its
filename (without `.json`) is its id. Avoid: "fixture", "game", "match".

**Pending result**
A result whose score isn't in yet: only `date` and `venue` are set. Shown as
"Score pending". Left out of every stat and of the finish filter, and sorted
after scored results when sorting by score or finish. Becomes a scored result
when `score`, `position` and `totalTeams` (and `maxScore`, if known) are added
to the same file.

**Photos**
Pictures from one result's quiz night, shown on `/photos`. Stored as one JSON
file in `src/content/photos/` named after the result, listing each photo's
file, alt text and optional caption.

**Venue**
The pub or bar hosting a quiz. Stored once in `src/content/venues/`; its
filename is its slug (for example `the-local-taproom`), which results
reference and URLs use.

**Score**
Points the team earned on the night, out of the quiz's **max score**. May
include half points (41.5), never other fractions. The max score is optional:
when a quiz doesn't announce it, the score is shown on its own ("71.5").

**Score %**
Score divided by max score. Used to compare nights, because max scores differ
between quizzes. A night with no max score has no score %: it is left out of
the average and best score stats, and sorts after nights that have one when
sorting by score.

**Finish**
The team's place on the night (`position`) out of `totalTeams`. Displayed as an
ordinal: `2nd of 14`.

**Tied finish**
A finish shared with another team, with no tiebreak (`tied: true`). Displayed
as `=2nd`, read aloud as "joint 2nd". Counts the same as the outright place.

**Win**
A finish of 1st, tied or not.

**Podium**
A finish of 1st, 2nd or 3rd, tied or not. Every win is also a podium.

**Round**
One section of a quiz (for example "Picture round"), with its own score and
max. Recording rounds is optional. Round scores do not have to add up to the
result's score, because jokers and bonuses change totals.

**Best round**
The round to highlight for a result: the `bestRound` field when it is set,
otherwise the round with the highest score %, otherwise none.
