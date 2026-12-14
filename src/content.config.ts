import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const results = defineCollection({
  loader: glob({ pattern: '**/*.json', base: './src/content/results' }),
  schema: z.object({
    date: z.coerce.date(),
    venue: z.string().min(1),
    score: z.number().int().nonnegative(),
    maxScore: z.number().int().positive(),
    position: z.number().int().positive(),
    totalTeams: z.number().int().positive(),
    bestRound: z.string().optional(),
    notes: z.string().optional(),
  }),
});

export const collections = { results };
