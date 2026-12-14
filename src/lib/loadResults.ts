import { getCollection, getEntry, type CollectionEntry } from 'astro:content';

export type ResultWithVenue = CollectionEntry<'results'> & {
  venue: CollectionEntry<'venues'>;
};

/**
 * Loads every result with its venue resolved, newest first.
 *
 * Astro only logs a warning for a `reference()` that points at a missing
 * entry, so this throws instead: any page that loads results fails the build
 * when a result names a venue with no file in `src/content/venues/`.
 */
export async function loadResults(): Promise<ResultWithVenue[]> {
  const results = await getCollection('results');

  const withVenues = await Promise.all(
    results.map(async (result) => {
      const venue = await getEntry(result.data.venue);
      if (!venue) {
        throw new Error(
          `Result "${result.id}" references venue "${result.data.venue.id}", ` +
            `but src/content/venues/${result.data.venue.id}.json does not exist.`
        );
      }
      return { ...result, venue };
    })
  );

  return withVenues.sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());
}
