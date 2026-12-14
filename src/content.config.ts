import { defineCollection, reference, z } from 'astro:content';
import { glob } from 'astro/loaders';

/** A score that may include half points: 41, 41.5, but never 41.3. */
const halfPointScore = z
  .number()
  .nonnegative()
  .refine((n) => Number.isInteger(n * 2), {
    message: 'must be a whole number or end in .5',
  });

export const venueSchema = z.object({
  name: z.string().min(1),
  town: z.string().min(1).optional(),
});

export const roundSchema = z.object({
  name: z.string().min(1),
  score: halfPointScore,
  max: z.number().int().positive(),
});

export const resultSchema = z
  .object({
    date: z.coerce.date(),
    venue: reference('venues'),
    score: halfPointScore,
    maxScore: z.number().int().positive(),
    position: z.number().int().positive(),
    tied: z.boolean().default(false),
    totalTeams: z.number().int().positive(),
    rounds: z.array(roundSchema).optional(),
    bestRound: z.string().min(1).optional(),
    notes: z.string().optional(),
  })
  .superRefine((result, ctx) => {
    if (result.position > result.totalTeams) {
      ctx.addIssue({
        code: 'custom',
        path: ['position'],
        message: `position (${result.position}) cannot exceed totalTeams (${result.totalTeams})`,
      });
    }

    if (result.score > result.maxScore) {
      ctx.addIssue({
        code: 'custom',
        path: ['score'],
        message: `score (${result.score}) cannot exceed maxScore (${result.maxScore})`,
      });
    }

    const seenRoundNames = new Set<string>();
    result.rounds?.forEach((round, index) => {
      if (round.score > round.max) {
        ctx.addIssue({
          code: 'custom',
          path: ['rounds', index, 'score'],
          message: `round "${round.name}" score (${round.score}) cannot exceed its max (${round.max})`,
        });
      }

      if (seenRoundNames.has(round.name)) {
        ctx.addIssue({
          code: 'custom',
          path: ['rounds', index, 'name'],
          message: `round name "${round.name}" is used more than once`,
        });
      }
      seenRoundNames.add(round.name);
    });
  });

/**
 * Where the collections are read from. Playwright sets QUIZ_CONTENT_DIR to
 * tests/fixtures/content so tests run against known data; every other build
 * reads the real content in src/content.
 */
const contentDir = process.env.QUIZ_CONTENT_DIR ?? './src/content';

const venues = defineCollection({
  loader: glob({ pattern: '**/*.json', base: `${contentDir}/venues` }),
  schema: venueSchema,
});

const results = defineCollection({
  loader: glob({ pattern: '**/*.json', base: `${contentDir}/results` }),
  schema: resultSchema,
});

export const collections = { venues, results };
