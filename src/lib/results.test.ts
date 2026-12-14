import { describe, expect, test } from 'vitest';
import {
  activeFilterCount,
  deriveBestRound,
  FINISH_FILTERS,
  isPodium,
  isWin,
  SORT_KEYS,
  formatDate,
  formatFinish,
  formatPct,
  formatScore,
  matchesFilters,
  ordinal,
  parseQuery,
  podiumBadge,
  summarize,
  outcomePct,
  distinctYears,
  scorePct,
  serializeQuery,
  sortResults,
  yearOf,
  type ArchiveOptions,
  type Outcome,
  type ResultFacts,
} from './results';

type Overrides = Partial<Pick<ResultFacts, 'date' | 'venue'> & Outcome>;

/** A scored result; overrides may set any fact or outcome field. */
function result(id: string, overrides: Overrides = {}): ResultFacts & { id: string } {
  const {
    date = new Date('2026-06-01'),
    venue = 'the-local-taproom',
    score = 40,
    maxScore = 50,
    position = 5,
    tied = false,
    totalTeams = 10,
  } = overrides;
  return { id, date, venue, outcome: { score, maxScore, position, tied, totalTeams } };
}

/** A pending result: no score yet. */
function pending(
  id: string,
  overrides: Partial<Pick<ResultFacts, 'date' | 'venue'>> = {}
): ResultFacts & { id: string } {
  return { id, date: new Date('2026-06-01'), venue: 'the-local-taproom', ...overrides };
}

/** A scored result whose quiz's max score wasn't announced. */
function noMax(id: string, overrides: Overrides = {}): ResultFacts & { id: string } {
  const scored = result(id, overrides);
  return { ...scored, outcome: { ...scored.outcome!, maxScore: undefined } };
}

const ids = (results: { id: string }[]) => results.map((r) => r.id);

describe('ordinal', () => {
  test.each([
    [1, '1st'], [2, '2nd'], [3, '3rd'], [4, '4th'], [10, '10th'],
    [11, '11th'], [12, '12th'], [13, '13th'], [21, '21st'], [22, '22nd'],
    [23, '23rd'], [101, '101st'], [111, '111th'], [112, '112th'],
  ])('%i → %s', (n, expected) => {
    expect(ordinal(n)).toBe(expected);
  });
});

describe('formatFinish', () => {
  test('outright finish', () => {
    expect(formatFinish(2, false)).toEqual({ text: '2nd', label: '2nd' });
  });

  test('tied finish', () => {
    expect(formatFinish(2, true)).toEqual({ text: '=2nd', label: 'joint 2nd' });
  });
});

describe('score formatting', () => {
  test('scorePct is unrounded', () => {
    expect(scorePct(42, 50)).toBe(84);
    expect(scorePct(1, 3)).toBeCloseTo(33.333, 3);
  });

  test('formatPct rounds to a whole percentage', () => {
    expect(formatPct(84)).toBe('84%');
    expect(formatPct(77.5)).toBe('78%');
    expect(formatPct(33.333)).toBe('33%');
  });

  test('outcomePct is undefined without a max score', () => {
    expect(outcomePct(result('a', { score: 42, maxScore: 50 }).outcome!)).toBe(84);
    expect(outcomePct(noMax('b').outcome!)).toBeUndefined();
  });

  test('formatScore shows whole and half points', () => {
    expect(formatScore(42)).toBe('42');
    expect(formatScore(41.5)).toBe('41.5');
    expect(formatScore(0)).toBe('0');
  });
});

describe('dates', () => {
  test('formatDate uses UTC and fixed month names', () => {
    expect(formatDate(new Date('2026-12-01'))).toBe('1 Dec 2026');
    expect(formatDate(new Date('2026-09-14'))).toBe('14 Sep 2026');
  });

  test('a late-evening UTC time keeps its UTC date and year', () => {
    const newYearsEve = new Date('2025-12-31T23:30:00Z');
    expect(formatDate(newYearsEve)).toBe('31 Dec 2025');
    expect(yearOf(newYearsEve)).toBe(2025);
  });
});

describe('deriveBestRound', () => {
  const rounds = [
    { name: 'General knowledge', score: 7, max: 10 },
    { name: 'Picture round', score: 9, max: 10 },
    { name: 'Music', score: 4.5, max: 5 },
  ];

  test('the bestRound override wins', () => {
    expect(deriveBestRound({ bestRound: 'General knowledge', rounds })).toBe('General knowledge');
  });

  test('otherwise the highest score % wins, earliest on a tie', () => {
    // Picture round and Music are both 90%.
    expect(deriveBestRound({ rounds })).toBe('Picture round');
  });

  test('none without an override or rounds', () => {
    expect(deriveBestRound({})).toBeUndefined();
    expect(deriveBestRound({ rounds: [] })).toBeUndefined();
  });
});

describe('isWin and isPodium', () => {
  test.each([
    [1, true, true], [2, false, true], [3, false, true], [4, false, false], [20, false, false],
  ])('position %i: win %s, podium %s', (position, win, podium) => {
    expect(isWin(position)).toBe(win);
    expect(isPodium(position)).toBe(podium);
  });
});

describe('option labels', () => {
  test('every finish filter and sort has a label, in display order', () => {
    expect(FINISH_FILTERS).toEqual(['win', 'podium', 'outside']);
    expect(SORT_KEYS).toEqual(['newest', 'oldest', 'score', 'finish']);
  });
});

describe('sortResults', () => {
  test('newest and oldest', () => {
    const results = [
      result('mid', { date: new Date('2026-05-01') }),
      result('new', { date: new Date('2026-07-01') }),
      result('old', { date: new Date('2025-01-01') }),
    ];
    expect(ids(sortResults(results, 'newest'))).toEqual(['new', 'mid', 'old']);
    expect(ids(sortResults(results, 'oldest'))).toEqual(['old', 'mid', 'new']);
  });

  test('score sorts by percentage, not raw score, then newest', () => {
    const results = [
      result('45-of-60', { score: 45, maxScore: 60 }), // 75%
      result('36-of-40', { score: 36, maxScore: 40 }), // 90%
      result('80pct-old', { score: 40, maxScore: 50, date: new Date('2025-01-01') }),
      result('80pct-new', { score: 32, maxScore: 40, date: new Date('2026-01-01') }),
    ];
    expect(ids(sortResults(results, 'score'))).toEqual([
      '36-of-40', '80pct-new', '80pct-old', '45-of-60',
    ]);
  });

  test('finish sorts by position, then larger field, then newest; ties equal the outright place', () => {
    const results = [
      result('3rd', { position: 3, totalTeams: 30 }),
      result('2nd-of-14', { position: 2, totalTeams: 14 }),
      result('=2nd-of-20', { position: 2, tied: true, totalTeams: 20 }),
      result('1st', { position: 1, totalTeams: 5 }),
      result('2nd-of-14-new', { position: 2, totalTeams: 14, date: new Date('2026-09-01') }),
    ];
    expect(ids(sortResults(results, 'finish'))).toEqual([
      '1st', '=2nd-of-20', '2nd-of-14-new', '2nd-of-14', '3rd',
    ]);
  });

  test('pending results sort after scored ones for score and finish, newest first', () => {
    const results = [
      pending('pending-old', { date: new Date('2026-01-01') }),
      result('scored', { date: new Date('2025-01-01') }),
      pending('pending-new', { date: new Date('2026-12-01') }),
    ];
    for (const sort of ['score', 'finish'] as const) {
      expect(ids(sortResults(results, sort))).toEqual(['scored', 'pending-new', 'pending-old']);
    }
    expect(ids(sortResults(results, 'newest'))).toEqual(['pending-new', 'pending-old', 'scored']);
  });

  test('score puts nights with no max score after the rest, before pending, newest first', () => {
    const results = [
      noMax('no-max-old', { score: 90, date: new Date('2026-01-01') }),
      pending('pending'),
      result('60pct', { score: 30, maxScore: 50 }),
      noMax('no-max-new', { score: 10, date: new Date('2026-12-01') }),
    ];
    expect(ids(sortResults(results, 'score'))).toEqual([
      '60pct', 'no-max-new', 'no-max-old', 'pending',
    ]);
  });

  test('does not mutate its input', () => {
    const results = [result('a', { position: 3 }), result('b', { position: 1 })];
    sortResults(results, 'finish');
    expect(ids(results)).toEqual(['a', 'b']);
  });
});

describe('matchesFilters', () => {
  const win = result('win', { position: 1, tied: true });
  const second = result('second', { position: 2 });
  const third = result('third', { position: 3 });
  const fourth = result('fourth', { position: 4, venue: 'the-red-lion', date: new Date('2025-03-01') });
  const all = [win, second, third, fourth];
  const matching = (filters: Parameters<typeof matchesFilters>[1]) =>
    ids(all.filter((r) => matchesFilters(r, filters)));

  test('no filters match everything', () => {
    expect(matching({})).toEqual(['win', 'second', 'third', 'fourth']);
  });

  test('finish: win includes joint wins, podium includes wins', () => {
    expect(matching({ finish: 'win' })).toEqual(['win']);
    expect(matching({ finish: 'podium' })).toEqual(['win', 'second', 'third']);
    expect(matching({ finish: 'outside' })).toEqual(['fourth']);
  });

  test('venue and year', () => {
    expect(matching({ venue: 'the-red-lion' })).toEqual(['fourth']);
    expect(matching({ year: 2026 })).toEqual(['win', 'second', 'third']);
  });

  test('a pending result matches venue and year, but no finish filter', () => {
    const tonight = pending('tonight', { venue: 'the-red-lion', date: new Date('2026-12-14') });
    expect(matchesFilters(tonight, {})).toBe(true);
    expect(matchesFilters(tonight, { venue: 'the-red-lion', year: 2026 })).toBe(true);
    for (const finish of FINISH_FILTERS) {
      expect(matchesFilters(tonight, { finish })).toBe(false);
    }
  });

  test('filters combine with AND', () => {
    expect(matching({ year: 2025, finish: 'podium' })).toEqual([]);
    expect(matching({ venue: 'the-local-taproom', finish: 'podium', year: 2026 })).toEqual([
      'win', 'second', 'third',
    ]);
  });
});

describe('URL state', () => {
  const options: ArchiveOptions = {
    venues: ['the-local-taproom', 'the-red-lion'],
    years: [2025, 2026],
  };
  const parse = (search: string) => parseQuery(new URLSearchParams(search), options);

  test('empty query is the default view', () => {
    expect(parse('')).toEqual({ sort: 'newest' });
    expect(serializeQuery({ sort: 'newest' })).toBe('');
  });

  test('round-trips every param', () => {
    const search = '?venue=the-red-lion&year=2025&finish=podium&sort=score';
    expect(serializeQuery(parse(search))).toBe(search);
  });

  test('invalid values fall back to the default', () => {
    expect(parse('?venue=nowhere&year=1999&finish=last&sort=banana')).toEqual({ sort: 'newest' });
    expect(parse('?year=2025.5')).toEqual({ sort: 'newest' });
    expect(parse('?year=')).toEqual({ sort: 'newest' });
  });

  test('defaults are left out when serializing', () => {
    expect(serializeQuery({ sort: 'newest', finish: 'win' })).toBe('?finish=win');
  });

  test('unknown params are ignored', () => {
    expect(parse('?utm_source=x&sort=oldest')).toEqual({ sort: 'oldest' });
  });

  test('activeFilterCount counts filters and a non-default sort', () => {
    expect(activeFilterCount({ sort: 'newest' })).toBe(0);
    expect(activeFilterCount({ sort: 'score', venue: 'the-red-lion' })).toBe(2);
  });
});

describe('podiumBadge', () => {
  test('1st to 3rd get a medal and a text label', () => {
    expect(podiumBadge(1, false)).toEqual({ medal: '🥇', label: 'Winner' });
    expect(podiumBadge(2, false)).toEqual({ medal: '🥈', label: 'Runner-up' });
    expect(podiumBadge(3, false)).toEqual({ medal: '🥉', label: 'Third' });
  });

  test('tied podium finishes say joint', () => {
    expect(podiumBadge(1, true)).toEqual({ medal: '🥇', label: 'Joint winner' });
    expect(podiumBadge(2, true)?.label).toBe('Joint runner-up');
  });

  test('no badge outside the podium', () => {
    expect(podiumBadge(4, false)).toBeUndefined();
  });
});

describe('distinctYears', () => {
  test('unique years, newest first', () => {
    expect(
      distinctYears([
        result('a', { date: new Date('2025-03-01') }),
        result('b', { date: new Date('2026-03-01') }),
        result('c', { date: new Date('2025-09-01') }),
      ])
    ).toEqual([2026, 2025]);
  });
});

describe('summarize', () => {
  test('undefined with no results', () => {
    expect(summarize([])).toBeUndefined();
  });

  test('counts nights, wins and podiums; averages each night equally', () => {
    expect(
      summarize([
        result('win', { position: 1, tied: true, score: 45, maxScore: 50 }), // 90%
        result('third', { position: 3, score: 30, maxScore: 40 }), // 75%
        result('ninth', { position: 9, score: 6, maxScore: 10 }), // 60%
      ])
    ).toEqual({ nights: 3, wins: 1, podiums: 2, averagePct: 75, bestPct: 90 });
  });

  test('counts nights with no max score, but leaves them out of the score %s', () => {
    expect(
      summarize([noMax('fourth', { position: 4 }), result('win', { position: 1, score: 45, maxScore: 50 })])
    ).toEqual({ nights: 2, wins: 1, podiums: 1, averagePct: 90, bestPct: 90 });
    expect(summarize([noMax('fourth', { position: 4 })])).toEqual({
      nights: 1,
      wins: 0,
      podiums: 0,
      averagePct: undefined,
      bestPct: undefined,
    });
  });

  test('leaves pending results out of every stat', () => {
    expect(summarize([pending('tonight')])).toBeUndefined();
    expect(
      summarize([pending('tonight'), result('win', { position: 1, score: 45, maxScore: 50 })])
    ).toEqual({ nights: 1, wins: 1, podiums: 1, averagePct: 90, bestPct: 90 });
  });
});
