import { getCollection, type CollectionEntry } from 'astro:content';
import type { ResultWithVenue } from './loadResults';

export type Photo = CollectionEntry<'photos'>['data']['photos'][number];

/** One quiz night's photos, with the result they belong to. */
export interface PhotoNight {
  result: ResultWithVenue;
  /** The heading for the night: the photos file's title, else the venue name. */
  title: string;
  photos: Photo[];
}

/**
 * Every night that has photos, in the order of `results` (newest first when
 * given loadResults()). A photos file is named after its result, so its id
 * is the result's id.
 *
 * Throws when a photos file has no matching result, so a typo in the
 * filename fails the build instead of hiding the photos.
 */
export async function loadPhotoNights(results: readonly ResultWithVenue[]): Promise<PhotoNight[]> {
  const entries = await getCollection('photos');
  const byResult = new Map(results.map((result) => [result.id, result]));

  for (const entry of entries) {
    if (!byResult.has(entry.id)) {
      throw new Error(
        `Photos file "${entry.id}.json" has no matching result: name it after a ` +
          `file in the results folder, such as ${results[0]?.id ?? '2026-12-14-the-courtyard'}.json.`
      );
    }
  }

  const dataById = new Map(entries.map((entry) => [entry.id, entry.data]));
  return results.flatMap((result) => {
    const data = dataById.get(result.id);
    return data
      ? [{ result, title: data.title ?? result.venue.data.name, photos: data.photos }]
      : [];
  });
}
