// Longest side of a cropped image; keeps a re-encoded photo well under the 5 MB upload limit
const MAX_OUTPUT_PX = 2048;

// What a crop frame shows: the frame's size, the zoom over "cover" fit, and how far the
// image's center is dragged from the frame's center (all in CSS px)
export type CropState = {
  frame: { width: number; height: number };
  zoom: number;
  offset: { x: number; y: number };
};

// CSS px per image px: "cover" fit (the image fills the frame) times the zoom
export function cropScale(image: { width: number; height: number }, crop: CropState): number {
  const cover = Math.max(crop.frame.width / image.width, crop.frame.height / image.height);
  return cover * crop.zoom;
}

// Keeps the image covering the whole frame: the center can't move past the overhang
export function clampOffset(
  image: { width: number; height: number },
  crop: CropState
): CropState["offset"] {
  const scale = cropScale(image, crop);
  const maxX = Math.max(0, (image.width * scale - crop.frame.width) / 2);
  const maxY = Math.max(0, (image.height * scale - crop.frame.height) / 2);
  return {
    x: Math.min(maxX, Math.max(-maxX, crop.offset.x)),
    y: Math.min(maxY, Math.max(-maxY, crop.offset.y)),
  };
}

// Draws the framed part of the image to a new file. JPEG stays JPEG; PNG / WebP become WebP,
// which keeps transparency (cutouts) at a fraction of PNG's size. A browser that can't encode
// WebP hands back PNG instead, so the file takes the blob's actual type.
export async function cropImage(image: ImageBitmap, crop: CropState, file: File): Promise<File> {
  const scale = cropScale(image, crop);
  const sourceWidth = crop.frame.width / scale;
  const sourceHeight = crop.frame.height / scale;
  const sourceX = image.width / 2 - (crop.frame.width / 2 + crop.offset.x) / scale;
  const sourceY = image.height / 2 - (crop.frame.height / 2 + crop.offset.y) / scale;
  const outputScale = Math.min(1, MAX_OUTPUT_PX / Math.max(sourceWidth, sourceHeight));

  const canvas = document.createElement("canvas");
  canvas.width = Math.round(sourceWidth * outputScale);
  canvas.height = Math.round(sourceHeight * outputScale);
  canvas
    .getContext("2d")
    ?.drawImage(
      image,
      sourceX,
      sourceY,
      sourceWidth,
      sourceHeight,
      0,
      0,
      canvas.width,
      canvas.height
    );

  const type = file.type === "image/jpeg" ? "image/jpeg" : "image/webp";
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, 0.9));

  if (!blob) {
    throw new Error("Could not crop the image");
  }

  return new File([blob], file.name, { type: blob.type });
}
