import { describe, expect, it } from "vitest";
import { MAX_IMAGE_BYTES, MAX_THUMBNAIL_BYTES, parsePhoto } from "../../src/features/coffees/photo";

const jpeg = (size = 10) => {
  const bytes = new Uint8Array(size);
  bytes.set([0xff, 0xd8, 0xff]);
  return new Blob([bytes], { type: "image/jpeg" });
};
const form = (fields: Record<string, string | Blob>) => {
  const data = new FormData();
  for (const [name, value] of Object.entries(fields)) data.set(name, value);
  return data;
};

describe("parsePhoto", () => {
  it("keeps or removes the photo when nothing is uploaded", async () => {
    expect(await parsePhoto(form({}))).toEqual({ kind: "keep" });
    expect(await parsePhoto(form({ removePhoto: "1" }))).toEqual({ kind: "remove" });
  });

  it("accepts two JPEG files up to their size limits", async () => {
    const change = await parsePhoto(form({ image: jpeg(MAX_IMAGE_BYTES), thumbnail: jpeg(MAX_THUMBNAIL_BYTES) }));
    expect(change?.kind).toBe("replace");
  });

  it.each([
    ["a missing thumbnail", { image: jpeg() }],
    ["a missing image", { thumbnail: jpeg() }],
    ["a too large image", { image: jpeg(MAX_IMAGE_BYTES + 1), thumbnail: jpeg() }],
    ["a too large thumbnail", { image: jpeg(), thumbnail: jpeg(MAX_THUMBNAIL_BYTES + 1) }],
    ["an empty file", { image: new Blob([]), thumbnail: jpeg() }],
    ["a file that is not a JPEG", { image: new Blob(["<svg/>"], { type: "image/jpeg" }), thumbnail: jpeg() }],
    ["a text field", { image: "hello", thumbnail: jpeg() }],
  ])("rejects %s", async (_label, fields) => {
    expect(await parsePhoto(form(fields as Record<string, string | Blob>))).toBeNull();
  });
});
