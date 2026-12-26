// Shared by the browser (resize) and the server (checks).

// Together well under the 1 MB body limit of server actions, leaving room for the text fields.
export const MAX_IMAGE_BYTES = 800_000;
export const MAX_THUMBNAIL_BYTES = 60_000;
export const IMAGE_EDGE = 1200;
export const THUMBNAIL_EDGE = 240;

export const PHOTO_ERROR = "This photo could not be saved. Choose it again.";

export type PhotoChange =
  | { kind: "keep" }
  | { kind: "remove" }
  | { kind: "replace"; image: Uint8Array; thumbnail: Uint8Array };

async function readJpeg(entry: FormDataEntryValue | null, maxBytes: number) {
  if (!(entry instanceof Blob) || entry.size === 0 || entry.size > maxBytes) return null;
  const bytes = new Uint8Array(await entry.arrayBuffer());
  return bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff ? bytes : null;
}

// What the form asks to do with the photo. null when the upload is not acceptable.
export async function parsePhoto(form: FormData): Promise<PhotoChange | null> {
  if (form.has("image") || form.has("thumbnail")) {
    const image = await readJpeg(form.get("image"), MAX_IMAGE_BYTES);
    const thumbnail = await readJpeg(form.get("thumbnail"), MAX_THUMBNAIL_BYTES);
    return image && thumbnail ? { kind: "replace", image, thumbnail } : null;
  }
  return { kind: form.get("removePhoto") ? "remove" : "keep" };
}
