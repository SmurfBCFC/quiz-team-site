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

/**
 * The fields that record how the night went. A pending result (the quiz has
 * been played or is about to be, but the score isn't in yet) leaves out all
 * of them; a scored result gives all of them. See docs/adr/0004.
 *
 * `maxScore` is not one of them: a scored result may leave it out when the
 * quiz's max wasn't announced, but a pending result may not set it. See
 * docs/adr/0005.
 */
const OUTCOME_FIELDS = ['score', 'position', 'totalTeams'] as const;

export const resultSchema = z
  .object({
    date: z.coerce.date(),
    venue: reference('venues'),
    score: halfPointScore.optional(),
    maxScore: z.number().int().positive().optional(),
    position: z.number().int().positive().optional(),
    tied: z.boolean().default(false),
    totalTeams: z.number().int().positive().optional(),
    rounds: z.array(roundSchema).optional(),
    bestRound: z.string().min(1).optional(),
    notes: z.string().optional(),
  })
  .superRefine((result, ctx) => {
    const given = OUTCOME_FIELDS.filter((field) => result[field] !== undefined);
    if (given.length === 0) {
      // Pending: nothing that depends on the outcome may be set either.
      for (const field of ['maxScore', 'rounds', 'bestRound'] as const) {
        if (result[field] !== undefined) {
          ctx.addIssue({
            code: 'custom',
            path: [field],
            message: `${field} needs a score: a pending result has no outcome yet`,
          });
        }
      }
      if (result.tied) {
        ctx.addIssue({
          code: 'custom',
          path: ['tied'],
          message: 'tied needs a finish: a pending result has no outcome yet',
        });
      }
      return;
    }
    if (given.length < OUTCOME_FIELDS.length) {
      for (const field of OUTCOME_FIELDS.filter((f) => result[f] === undefined)) {
        ctx.addIssue({
          code: 'custom',
          path: [field],
          message: `${field} is required once any of ${OUTCOME_FIELDS.join(', ')} is given`,
        });
      }
      return;
    }

    if (result.position! > result.totalTeams!) {
      ctx.addIssue({
        code: 'custom',
        path: ['position'],
        message: `position (${result.position}) cannot exceed totalTeams (${result.totalTeams})`,
      });
    }

    if (result.maxScore !== undefined && result.score! > result.maxScore) {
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

/**
 * Photos from one quiz night. The file is named after the result it belongs
 * to (`2026-12-14-the-courtyard.json`), and each `src` is a path relative to
 * that file, usually a folder of the same name beside it. See docs/adr/0006.
 */
const photos = defineCollection({
  loader: glob({ pattern: '*.json', base: `${contentDir}/photos` }),
  schema: ({ image }) =>
    z.object({
      /** Heading on /photos, such as "The Courtyard Xmas Quiz". Default: the venue name. */
      title: z.string().min(1).optional(),
      photos: z
        .array(
          z.object({
            src: image(),
            /** What the photo shows, for screen readers. Required. */
            alt: z.string().min(1),
            caption: z.string().min(1).optional(),
          })
        )
        .min(1),
    }),
});

export const collections = { venues, results, photos };
