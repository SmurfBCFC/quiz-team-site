/**
 * Pure results logic shared by page frontmatter (build time) and the
 * `/results` filter script (browser). No Astro imports: everything here must
 * run in both places. Terms follow GLOSSARY.md.
 */

/** How the night went: the score and finish. */
export interface Outcome {
  score: number;
  /** Undefined when the quiz's max wasn't announced: no score % then. */
  maxScore?: number;
  position: number;
  tied: boolean;
  totalTeams: number;
}

/** The facts about one result that formatting, filtering and sorting need. */
export interface ResultFacts {
  date: Date;
  /** Venue slug: the venue entry's id. */
  venue: string;
  /** Undefined while the result is pending (GLOSSARY.md). */
  outcome?: Outcome;
}

/** True once the score is in; false while the result is pending. */
export function isScored<T extends ResultFacts>(result: T): result is T & { outcome: Outcome } {
  return result.outcome !== undefined;
}

export interface Round {
  name: string;
  score: number;
  max: number;
}

/** The finish filter's choices. "podium" includes wins, as in GLOSSARY.md. */
export type FinishFilter = 'win' | 'podium' | 'outside';
export type SortKey = 'newest' | 'oldest' | 'score' | 'finish';

/** Each finish filter with its label, in display order. */
export const FINISH_FILTER_LABELS: Readonly<Record<FinishFilter, string>> = {
  win: 'Wins',
  podium: 'Podium (top 3)',
  outside: 'Outside podium',
};

/** Each sort with its label, in display order. */
export const SORT_LABELS: Readonly<Record<SortKey, string>> = {
  newest: 'Newest first',
  oldest: 'Oldest first',
  score: 'Best score',
  finish: 'Best finish',
};

export const FINISH_FILTERS = Object.keys(FINISH_FILTER_LABELS) as readonly FinishFilter[];
export const SORT_KEYS = Object.keys(SORT_LABELS) as readonly SortKey[];
export const DEFAULT_SORT: SortKey = 'newest';

/* ------------------------------------------------------------------ */
/* Formatting                                                          */
/* ------------------------------------------------------------------ */

/** 1 → "1st", 2 → "2nd", 11 → "11th", 22 → "22nd". */
export function ordinal(n: number): string {
  const lastTwo = n % 100;
  if (lastTwo >= 11 && lastTwo <= 13) return `${n}th`;
  switch (n % 10) {
    case 1:
      return `${n}st`;
    case 2:
      return `${n}nd`;
    case 3:
      return `${n}rd`;
    default:
      return `${n}th`;
  }
}

/** A finish for display ("=2nd") and for screen readers ("joint 2nd"). */
export function formatFinish(
  position: number,
  tied: boolean
): { text: string; label: string } {
  const place = ordinal(position);
  return tied
    ? { text: `=${place}`, label: `joint ${place}` }
    : { text: place, label: place };
}

/** Score as a percentage of the max, unrounded. */
export function scorePct(score: number, max: number): number {
  return (score / max) * 100;
}

/** The night's score %, or undefined when its max score is unknown. */
export function outcomePct(outcome: Outcome): number | undefined {
  return outcome.maxScore === undefined ? undefined : scorePct(outcome.score, outcome.maxScore);
}

/** "84%": a score percentage rounded to a whole number for display. */
export function formatPct(pct: number): string {
  return `${Math.round(pct)}%`;
}

/** Whole scores as "42", half scores as "41.5". */
export function formatScore(score: number): string {
  return Number.isInteger(score) ? String(score) : score.toFixed(1);
}

const MONTHS = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
] as const;

/**
 * "1 Dec 2026", always in UTC. Month names are fixed rather than taken from
 * Intl, whose en-GB output varies between runtimes ("Sep" vs "Sept").
 */
export function formatDate(date: Date): string {
  return `${date.getUTCDate()} ${MONTHS[date.getUTCMonth()]} ${date.getUTCFullYear()}`;
}

/** The result's year, in UTC. */
export function yearOf(date: Date): number {
  return date.getUTCFullYear();
}

/* ------------------------------------------------------------------ */
/* Derived facts                                                       */
/* ------------------------------------------------------------------ */

/**
 * The best round: the `bestRound` override when set, otherwise the round with
 * the highest score % (the earliest such round on a tie), otherwise none.
 */
export function deriveBestRound(entry: {
  bestRound?: string;
  rounds?: readonly Round[];
}): string | undefined {
  if (entry.bestRound) return entry.bestRound;
  if (!entry.rounds?.length) return undefined;

  let best = entry.rounds[0];
  for (const round of entry.rounds.slice(1)) {
    if (scorePct(round.score, round.max) > scorePct(best.score, best.max)) {
      best = round;
    }
  }
  return best.name;
}

/** A win: a finish of 1st, tied or not (GLOSSARY.md). */
export function isWin(position: number): boolean {
  return position === 1;
}

/** A podium: a finish of 1st, 2nd or 3rd, tied or not. Every win is a podium. */
export function isPodium(position: number): boolean {
  return position <= 3;
}

/* ------------------------------------------------------------------ */
/* Sorting                                                             */
/* ------------------------------------------------------------------ */

type Comparator = (a: ResultFacts, b: ResultFacts) => number;

const newestFirst: Comparator = (a, b) => b.date.valueOf() - a.date.valueOf();

/**
 * A comparator on outcomes, with pending results after every scored one.
 * Pending results have nothing to rank by, so they stay newest first.
 */
function byOutcome(compare: (a: Outcome, b: Outcome) => number): Comparator {
  return (a, b) => {
    if (a.outcome && b.outcome) return compare(a.outcome, b.outcome) || newestFirst(a, b);
    return Number(!a.outcome) - Number(!b.outcome) || newestFirst(a, b);
  };
}

/** Comparators for each sort. Every tie falls back to newest first. */
export const comparators: Record<SortKey, Comparator> = {
  newest: newestFirst,
  oldest: (a, b) => a.date.valueOf() - b.date.valueOf() || newestFirst(a, b),
  // Nights with no max score have no score % to rank by, so they follow the
  // nights that do, newest first (before pending results).
  score: byOutcome((a, b) => {
    const pctA = outcomePct(a);
    const pctB = outcomePct(b);
    if (pctA === undefined || pctB === undefined) {
      return Number(pctA === undefined) - Number(pctB === undefined);
    }
    return pctB - pctA;
  }),
  finish: byOutcome((a, b) => a.position - b.position || b.totalTeams - a.totalTeams),
};

/** A sorted copy; the input is left untouched. */
export function sortResults<T extends ResultFacts>(results: readonly T[], sort: SortKey): T[] {
  return [...results].sort(comparators[sort]);
}

/* ------------------------------------------------------------------ */
/* Filtering                                                           */
/* ------------------------------------------------------------------ */

export interface ArchiveFilters {
  venue?: string;
  year?: number;
  finish?: FinishFilter;
}

/** True when the result passes every filter that is set (AND). */
export function matchesFilters(result: ResultFacts, filters: ArchiveFilters): boolean {
  if (filters.venue !== undefined && result.venue !== filters.venue) return false;
  if (filters.year !== undefined && yearOf(result.date) !== filters.year) return false;

  if (filters.finish === undefined) return true;
  // A pending result has no finish yet, so it matches no finish filter.
  if (!result.outcome) return false;

  switch (filters.finish) {
    case 'win':
      return isWin(result.outcome.position);
    case 'podium':
      return isPodium(result.outcome.position);
    case 'outside':
      return !isPodium(result.outcome.position);
  }
}

/* ------------------------------------------------------------------ */
/* URL state                                                           */
/* ------------------------------------------------------------------ */

export interface ArchiveQuery extends ArchiveFilters {
  sort: SortKey;
}

/** The values the archive actually contains; anything else is invalid. */
export interface ArchiveOptions {
  venues: readonly string[];
  years: readonly number[];
}

/**
 * Reads `?venue&year&finish&sort`. Unknown or invalid values are treated as
 * the default (no filter, newest first).
 */
export function parseQuery(params: URLSearchParams, options: ArchiveOptions): ArchiveQuery {
  const query: ArchiveQuery = { sort: DEFAULT_SORT };

  const venue = params.get('venue');
  if (venue !== null && options.venues.includes(venue)) query.venue = venue;

  const yearParam = params.get('year');
  if (yearParam !== null && /^\d{4}$/.test(yearParam)) {
    const year = Number(yearParam);
    if (options.years.includes(year)) query.year = year;
  }

  const finish = params.get('finish');
  if (finish !== null && (FINISH_FILTERS as readonly string[]).includes(finish)) {
    query.finish = finish as FinishFilter;
  }

  const sort = params.get('sort');
  if (sort !== null && (SORT_KEYS as readonly string[]).includes(sort)) {
    query.sort = sort as SortKey;
  }

  return query;
}

/**
 * The query as a search string ("?venue=x&sort=score"), leaving out defaults.
 * Returns "" for the default view.
 */
export function serializeQuery(query: ArchiveQuery): string {
  const params = new URLSearchParams();
  if (query.venue !== undefined) params.set('venue', query.venue);
  if (query.year !== undefined) params.set('year', String(query.year));
  if (query.finish !== undefined) params.set('finish', query.finish);
  if (query.sort !== DEFAULT_SORT) params.set('sort', query.sort);

  const search = params.toString();
  return search ? `?${search}` : '';
}

/** How many filters are set, for the mobile "Filter & sort (2 active)" label. */
export function activeFilterCount(query: ArchiveQuery): number {
  return (
    Number(query.venue !== undefined) +
    Number(query.year !== undefined) +
    Number(query.finish !== undefined) +
    Number(query.sort !== DEFAULT_SORT)
  );
}

/* ------------------------------------------------------------------ */
/* Archive helpers                                                     */
/* ------------------------------------------------------------------ */

/** Podium badge for 1st to 3rd: a decorative medal plus a text label. */
export function podiumBadge(
  position: number,
  tied: boolean
): { medal: string; label: string } | undefined {
  const badges: Record<number, { medal: string; label: string }> = {
    1: { medal: '🥇', label: 'Winner' },
    2: { medal: '🥈', label: 'Runner-up' },
    3: { medal: '🥉', label: 'Third' },
  };
  const badge = badges[position];
  if (!badge) return undefined;
  return tied
    ? { medal: badge.medal, label: `Joint ${badge.label.toLowerCase()}` }
    : badge;
}

/** The distinct years results were played in, newest first. */
export function distinctYears(results: readonly ResultFacts[]): number[] {
  return [...new Set(results.map((r) => yearOf(r.date)))].sort((a, b) => b - a);
}

export interface ArchiveSummary {
  /** Scored nights only: pending results are left out of every stat. */
  nights: number;
  wins: number;
  podiums: number;
  /**
   * Mean of each night's score %: every night counts equally. Nights with no
   * max score are left out; undefined when no night has one.
   */
  averagePct?: number;
  bestPct?: number;
}

/** All-time stats over scored results. Undefined when none is scored yet. */
export function summarize(results: readonly ResultFacts[]): ArchiveSummary | undefined {
  const outcomes = results.filter(isScored).map((r) => r.outcome);
  if (outcomes.length === 0) return undefined;

  const pcts = outcomes.map(outcomePct).filter((pct) => pct !== undefined);
  return {
    nights: outcomes.length,
    wins: outcomes.filter((o) => isWin(o.position)).length,
    podiums: outcomes.filter((o) => isPodium(o.position)).length,
    averagePct: pcts.length ? pcts.reduce((sum, pct) => sum + pct, 0) / pcts.length : undefined,
    bestPct: pcts.length ? Math.max(...pcts) : undefined,
  };
}
