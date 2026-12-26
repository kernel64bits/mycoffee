import { IMAGE_EDGE, MAX_IMAGE_BYTES, MAX_THUMBNAIL_BYTES, THUMBNAIL_EDGE } from "./photo";

// Browser only.

const QUALITIES = [0.85, 0.75, 0.65, 0.5, 0.4];

export type ResizedPhoto = { image: Blob; thumbnail: Blob };

function load(url: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("Unreadable picture"));
    image.src = url;
  });
}

// Lowers the quality, then the dimensions, until the JPEG fits (noisy pictures compress badly).
async function encode(source: HTMLImageElement, maxEdge: number, maxBytes: number) {
  const canvas = document.createElement("canvas");
  try {
    for (let edge = maxEdge; edge >= 1; edge = Math.floor(edge * 0.8)) {
      // An <img> is drawn with its EXIF orientation applied, and natural sizes account for it.
      const scale = Math.min(1, edge / Math.max(source.naturalWidth, source.naturalHeight));
      canvas.width = Math.max(1, Math.round(source.naturalWidth * scale));
      canvas.height = Math.max(1, Math.round(source.naturalHeight * scale));
      const context = canvas.getContext("2d");
      if (!context) break;
      // Pixel value, not a UI color: JPEG has no transparency and would turn it black.
      context.fillStyle = "white";
      context.fillRect(0, 0, canvas.width, canvas.height);
      context.imageSmoothingQuality = "high";
      context.drawImage(source, 0, 0, canvas.width, canvas.height);
      for (const quality of QUALITIES) {
        const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", quality));
        if (blob && blob.size <= maxBytes) return blob;
      }
    }
    throw new Error("Could not encode the picture");
  } finally {
    // Safari keeps canvas memory until garbage collection otherwise.
    canvas.width = canvas.height = 0;
  }
}

export async function resizePhoto(file: Blob): Promise<ResizedPhoto> {
  const url = URL.createObjectURL(file);
  try {
    const source = await load(url);
    return {
      image: await encode(source, IMAGE_EDGE, MAX_IMAGE_BYTES),
      thumbnail: await encode(source, THUMBNAIL_EDGE, MAX_THUMBNAIL_BYTES),
    };
  } finally {
    URL.revokeObjectURL(url);
  }
}
