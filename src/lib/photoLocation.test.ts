import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, test } from 'vitest';
import { hasGpsLocation } from './photoLocation';

/** Minimal TIFF data: one IFD whose entries have the given tags. */
function tiff(tags: number[], little = true): number[] {
  const u16 = (n: number) => (little ? [n & 0xff, n >> 8] : [n >> 8, n & 0xff]);
  const u32 = (n: number) =>
    little ? [n & 0xff, (n >> 8) & 0xff, (n >> 16) & 0xff, n >>> 24] : [n >>> 24, (n >> 16) & 0xff, (n >> 8) & 0xff, n & 0xff];
  const header = [...(little ? [0x49, 0x49] : [0x4d, 0x4d]), ...u16(42), ...u32(8)];
  const entries = tags.flatMap((tag) => [...u16(tag), ...u16(4), ...u32(1), ...u32(0)]);
  return [...header, ...u16(tags.length), ...entries, ...u32(0)];
}

const ascii = (text: string) => [...text].map((c) => c.charCodeAt(0));
const be32 = (n: number) => [n >>> 24, (n >> 16) & 0xff, (n >> 8) & 0xff, n & 0xff];
const le32 = (n: number) => [n & 0xff, (n >> 8) & 0xff, (n >> 16) & 0xff, n >>> 24];

function jpeg(exif: number[]): Uint8Array {
  const app1 = [...ascii('Exif\0\0'), ...exif];
  const length = app1.length + 2;
  return new Uint8Array([0xff, 0xd8, 0xff, 0xe1, length >> 8, length & 0xff, ...app1, 0xff, 0xda, 0, 2, 0xff, 0xd9]);
}

function png(exif: number[]): Uint8Array {
  const chunk = (type: string, data: number[]) => [...be32(data.length), ...ascii(type), ...data, 0, 0, 0, 0];
  return new Uint8Array([0x89, ...ascii('PNG\r\n\x1a\n'), ...chunk('eXIf', exif), ...chunk('IEND', [])]);
}

function webp(exif: number[]): Uint8Array {
  const body = [...ascii('WEBP'), ...ascii('EXIF'), ...le32(exif.length), ...exif, ...(exif.length % 2 ? [0] : [])];
  return new Uint8Array([...ascii('RIFF'), ...le32(body.length), ...body]);
}

const GPS = 0x8825;
const ORIENTATION = 0x0112;

describe('hasGpsLocation', () => {
  test.each([
    ['JPEG', jpeg],
    ['PNG', png],
    ['WebP', webp],
  ])('finds a GPS block in a %s file', (_name, make) => {
    expect(hasGpsLocation(make(tiff([ORIENTATION, GPS])))).toBe(true);
    expect(hasGpsLocation(make(tiff([ORIENTATION])))).toBe(false);
  });

  test('reads big-endian EXIF too', () => {
    expect(hasGpsLocation(jpeg(tiff([GPS], false)))).toBe(true);
  });

  test('is false for files with no EXIF or that are not images', () => {
    expect(hasGpsLocation(new Uint8Array([0xff, 0xd8, 0xff, 0xd9]))).toBe(false);
    expect(hasGpsLocation(new Uint8Array(ascii('not an image')))).toBe(false);
    expect(hasGpsLocation(new Uint8Array())).toBe(false);
  });
});

/** Every image file under a folder, recursively. */
function images(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return images(path);
    return /\.(jpe?g|png|webp)$/i.test(name) ? [path] : [];
  });
}

describe('photos in the repo', () => {
  const photos = [...images('src/content/photos'), ...images('tests/fixtures/content/photos')];

  test.each(photos.length ? photos : ['(none yet)'])('%s has no GPS location', (path) => {
    if (path === '(none yet)') return;
    expect(hasGpsLocation(readFileSync(path)), `remove the location from ${path}`).toBe(false);
  });
});
