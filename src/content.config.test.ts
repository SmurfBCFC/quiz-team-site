import { describe, expect, test } from 'vitest';
import { resultSchema, venueSchema } from './content.config';

const valid = {
  date: '2026-12-01',
  venue: 'the-local-taproom',
  score: 42,
  maxScore: 50,
  position: 2,
  totalTeams: 14,
};

async function issues(input: object): Promise<string[]> {
  const parsed = await resultSchema.safeParseAsync(input);
  return parsed.success ? [] : parsed.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`);
}

describe('resultSchema', () => {
  test('accepts a minimal result and defaults tied to false', async () => {
    const parsed = await resultSchema.safeParseAsync(valid);
    expect(parsed.success).toBe(true);
    expect(parsed.data?.tied).toBe(false);
  });

  test('accepts half points, ties, rounds and an override', async () => {
    expect(
      await issues({
        ...valid,
        score: 41.5,
        tied: true,
        rounds: [
          { name: 'Picture round', score: 8.5, max: 10 },
          { name: 'Music', score: 10, max: 10 },
        ],
        bestRound: 'Picture round',
      })
    ).toEqual([]);
  });

  test('accepts round scores that do not add up to the total', async () => {
    expect(await issues({ ...valid, rounds: [{ name: 'Joker', score: 5, max: 10 }] })).toEqual([]);
  });

  test.each([4.2, 41.25, -1])('rejects score %d', async (score) => {
    expect(await issues({ ...valid, score })).not.toEqual([]);
  });

  test('rejects position above totalTeams', async () => {
    expect(await issues({ ...valid, position: 15 })).toEqual([
      'position: position (15) cannot exceed totalTeams (14)',
    ]);
  });

  test('rejects score above maxScore', async () => {
    expect(await issues({ ...valid, score: 50.5 })).toEqual([
      'score: score (50.5) cannot exceed maxScore (50)',
    ]);
  });

  test('rejects a round score above its max', async () => {
    expect(
      await issues({ ...valid, rounds: [{ name: 'Music', score: 11, max: 10 }] })
    ).toEqual(['rounds.0.score: round "Music" score (11) cannot exceed its max (10)']);
  });

  test('rejects a round score that is not a whole or half number', async () => {
    expect(
      await issues({ ...valid, rounds: [{ name: 'Music', score: 7.3, max: 10 }] })
    ).not.toEqual([]);
  });

  test('rejects duplicate round names', async () => {
    expect(
      await issues({
        ...valid,
        rounds: [
          { name: 'Music', score: 5, max: 10 },
          { name: 'Music', score: 6, max: 10 },
        ],
      })
    ).toEqual(['rounds.1.name: round name "Music" is used more than once']);
  });

  test('reports every broken rule at once', async () => {
    expect(await issues({ ...valid, position: 15, score: 51 })).toHaveLength(2);
  });

  test('accepts a pending result: date and venue, no outcome', async () => {
    expect(await issues({ date: '2026-12-14', venue: 'the-courtyard' })).toEqual([]);
  });

  test.each(['score', 'position', 'totalTeams'])(
    'rejects a partial outcome missing %s',
    async (field) => {
      expect(await issues({ ...valid, [field]: undefined })).toEqual([
        `${field}: ${field} is required once any of score, position, totalTeams is given`,
      ]);
    }
  );

  test('accepts a scored result with no maxScore', async () => {
    expect(await issues({ ...valid, maxScore: undefined, score: 71.5 })).toEqual([]);
  });

  test('rejects maxScore on a pending result', async () => {
    expect(await issues({ date: '2026-12-14', venue: 'the-courtyard', maxScore: 50 })).toEqual([
      'maxScore: maxScore needs a score: a pending result has no outcome yet',
    ]);
  });

  test('rejects rounds, bestRound and tied on a pending result', async () => {
    expect(
      await issues({
        date: '2026-12-14',
        venue: 'the-courtyard',
        tied: true,
        rounds: [{ name: 'Music', score: 5, max: 10 }],
        bestRound: 'Music',
      })
    ).toEqual([
      'rounds: rounds needs a score: a pending result has no outcome yet',
      'bestRound: bestRound needs a score: a pending result has no outcome yet',
      'tied: tied needs a finish: a pending result has no outcome yet',
    ]);
  });

  test.each(['maxScore', 'position', 'totalTeams'])('requires a whole-number %s', async (field) => {
    expect(await issues({ ...valid, [field]: 10.5 })).not.toEqual([]);
  });
});

describe('venueSchema', () => {
  test('requires a name; town is optional', () => {
    expect(venueSchema.safeParse({ name: 'The Red Lion' }).success).toBe(true);
    expect(venueSchema.safeParse({ name: 'The Red Lion', town: 'Bath' }).success).toBe(true);
    expect(venueSchema.safeParse({ name: '' }).success).toBe(false);
  });
});
