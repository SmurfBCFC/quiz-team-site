/**
 * Finds GPS location data in a photo file, so photos with a location can't
 * be published by mistake: the repo is public, so a committed photo can be
 * downloaded from GitHub exactly as it was added. No dependencies; reads the
 * EXIF block of JPEG, PNG and WebP files.
 */

const GPS_IFD_TAG = 0x8825;

/** True when the file's EXIF data includes a GPS block. */
export function hasGpsLocation(file: Uint8Array): boolean {
  const tiff = exifTiff(file);
  return tiff !== undefined && tiffHasTag(tiff, GPS_IFD_TAG);
}

/** The EXIF TIFF data inside a JPEG, PNG or WebP file, if any. */
function exifTiff(file: Uint8Array): Uint8Array | undefined {
  const view = new DataView(file.buffer, file.byteOffset, file.byteLength);
  const ascii = (at: number, length: number) =>
    String.fromCharCode(...file.subarray(at, at + length));

  // JPEG: segments from 0xFFD8; EXIF is APP1 (0xFFE1) starting "Exif\0\0".
  if (file[0] === 0xff && file[1] === 0xd8) {
    let at = 2;
    while (at + 4 <= file.length && file[at] === 0xff) {
      const marker = file[at + 1];
      if (marker === 0xda || marker === 0xd9) break; // image data or end
      const length = view.getUint16(at + 2);
      if (marker === 0xe1 && ascii(at + 4, 6) === 'Exif\0\0') {
        return file.subarray(at + 10, at + 2 + length);
      }
      at += 2 + length;
    }
    return undefined;
  }

  // PNG: chunks after the 8-byte signature; EXIF is the "eXIf" chunk.
  if (ascii(1, 3) === 'PNG') {
    let at = 8;
    while (at + 8 <= file.length) {
      const length = view.getUint32(at);
      const type = ascii(at + 4, 4);
      if (type === 'eXIf') return file.subarray(at + 8, at + 8 + length);
      if (type === 'IEND') break;
      at += 12 + length;
    }
    return undefined;
  }

  // WebP: RIFF chunks after a 12-byte header; EXIF is the "EXIF" chunk.
  if (ascii(0, 4) === 'RIFF' && ascii(8, 4) === 'WEBP') {
    let at = 12;
    while (at + 8 <= file.length) {
      const length = view.getUint32(at + 4, true);
      if (ascii(at, 4) === 'EXIF') {
        const chunk = file.subarray(at + 8, at + 8 + length);
        // Some writers keep JPEG's "Exif\0\0" prefix here.
        return ascii(at + 8, 6) === 'Exif\0\0' ? chunk.subarray(6) : chunk;
      }
      at += 8 + length + (length % 2);
    }
  }
  return undefined;
}

/** True when the first IFD of the TIFF data has an entry with this tag. */
function tiffHasTag(tiff: Uint8Array, tag: number): boolean {
  if (tiff.length < 8) return false;
  const view = new DataView(tiff.buffer, tiff.byteOffset, tiff.byteLength);
  const order = String.fromCharCode(tiff[0], tiff[1]);
  if (order !== 'II' && order !== 'MM') return false;
  const little = order === 'II';

  const ifd = view.getUint32(4, little);
  if (ifd + 2 > tiff.length) return false;
  const entries = view.getUint16(ifd, little);
  for (let i = 0; i < entries; i++) {
    const entry = ifd + 2 + i * 12;
    if (entry + 2 > tiff.length) return false;
    if (view.getUint16(entry, little) === tag) return true;
  }
  return false;
}
