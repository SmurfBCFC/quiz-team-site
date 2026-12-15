# 6. Quiz night photos

Date: 2026-12-15
Status: Accepted

## Context

The team wants a page of photos from quiz nights. The photos are of people,
and the GitHub repo is public, so anything committed can be downloaded from
it, with any metadata the camera added, even after it is deleted from the
site.

## Decision

Photos are a content collection, `photos`, like results and venues. Each
night with photos has one JSON file in `src/content/photos/`, named after its
result (`2026-12-14-the-courtyard.json`), listing its photos in order. Each
photo has a `src` (a path relative to the JSON file, usually a folder of the
same name beside it), required `alt` text, and an optional `caption`. The
build fails when a photos file has no matching result.

`/photos` shows one section per night, newest first, linking back to the
result; result cards on `/results` link to their night's photos. Images go
through `astro:assets`, so the site serves resized WebP thumbnails and a
re-encoded JPEG for "full size", never the original file.

Re-encoding drops location data from what the site serves, but not from the
repo. So `src/lib/photoLocation.ts` reads each photo's EXIF data, and a unit
test fails when any photo in the repo has a GPS block.

## Consequences

- Adding photos is a content change with no code, checked by the build.
- Alt text can't be forgotten.
- The GPS test runs in CI, after a push. Removing the location before the
  first commit is still the person's job: once pushed to a public branch, the
  original is public.
- Photos are stored in Git. Large originals make the repo heavier, so they
  should be resized before adding (2,000 pixels on the long side is plenty).
- iPhone HEIC photos must be exported as JPEG first.
