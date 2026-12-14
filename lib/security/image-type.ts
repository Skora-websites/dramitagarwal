/**
 * What an uploaded file really is.
 *
 * A browser sends a `Content-Type` that the client chooses, so the upload path
 * cannot trust it. The bytes decide: only the four formats the site can serve
 * are accepted, and the stored extension comes from the detected type, not from
 * the file name or the declared type.
 */

export type ImageKind = { type: string; extension: "jpg" | "png" | "webp" | "avif" };

const startsWith = (bytes: Uint8Array, signature: number[], offset = 0) =>
  signature.every((value, index) => bytes[offset + index] === value);

const ascii = (bytes: Uint8Array, offset: number, length: number) =>
  Buffer.from(bytes.subarray(offset, offset + length)).toString("ascii");

/** Detected image type, or null when these bytes are not a supported image. */
export function sniffImageType(bytes: Uint8Array): ImageKind | null {
  if (bytes.length < 16) return null;

  if (startsWith(bytes, [0xff, 0xd8, 0xff])) {
    return { type: "image/jpeg", extension: "jpg" };
  }
  if (startsWith(bytes, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) {
    return { type: "image/png", extension: "png" };
  }
  if (ascii(bytes, 0, 4) === "RIFF" && ascii(bytes, 8, 4) === "WEBP") {
    return { type: "image/webp", extension: "webp" };
  }
  // ISO base media file: "....ftyp" then a brand. AVIF brands start "avi".
  if (ascii(bytes, 4, 4) === "ftyp") {
    const brand = ascii(bytes, 8, 8);
    if (/^(avif|avis|av01)/.test(brand)) {
      return { type: "image/avif", extension: "avif" };
    }
  }

  return null;
}

/** The declared type, for a useful error message only — never trusted. */
export function describeDeclaredType(declared: string): string {
  if (!declared) return "no type";
  return declared.split(";")[0].trim().slice(0, 60) || "no type";
}
