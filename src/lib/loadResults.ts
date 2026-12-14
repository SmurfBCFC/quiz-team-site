import { getCollection, getEntry, type CollectionEntry } from 'astro:content';
import { comparators, type ResultFacts } from './results';

export type ResultWithVenue = CollectionEntry<'results'> & {
  venue: CollectionEntry<'venues'>;
  /** The result in the shape the shared logic in ./results.ts works on. */
  facts: ResultFacts;
};

/**
 * Loads every result with its venue resolved, newest first.
 *
 * Astro only logs a warning for a `reference()` that points at a missing
 * entry, so this throws instead: any page that loads results fails the build
 * when a result names a venue with no file in the venues folder.
 */
export async function loadResults(): Promise<ResultWithVenue[]> {
  const results = await getCollection('results');

  const withVenues = await Promise.all(
    results.map(async (result) => {
      const venue = await getEntry(result.data.venue);
      if (!venue) {
        throw new Error(
          `Result "${result.id}" references venue "${result.data.venue.id}", ` +
            `but no venue file named ${result.data.venue.id}.json exists.`
        );
      }
      const { date, score, maxScore, position, tied, totalTeams } = result.data;
      const facts: ResultFacts = {
        date,
        venue: venue.id,
        score,
        maxScore,
        position,
        tied,
        totalTeams,
      };
      return { ...result, venue, facts };
    })
  );

  return withVenues.sort((a, b) => comparators.newest(a.facts, b.facts));
}
