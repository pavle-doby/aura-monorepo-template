// Images a browser may upload straight to R2 (e.g. the avatar). No SVG: the bucket serves
// files as-is from a public origin, and an SVG can carry script.
export const IMAGE_UPLOAD_MIME_TYPES = ["image/jpeg", "image/png", "image/webp"] as const;

export const MAX_IMAGE_UPLOAD_SIZE = 5 * 1024 * 1024; // 5 MB

// What one upload slot accepts. Add e.g. VIDEO_UPLOAD_RULES next to this for a video slot.
export type UploadRules = { mimeTypes: readonly string[]; maxSize: number };

export const IMAGE_UPLOAD_RULES: UploadRules = {
  mimeTypes: IMAGE_UPLOAD_MIME_TYPES,
  maxSize: MAX_IMAGE_UPLOAD_SIZE,
};
