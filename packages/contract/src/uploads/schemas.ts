import { z } from "zod";
import { IMAGE_UPLOAD_MIME_TYPES, MAX_IMAGE_UPLOAD_SIZE } from "./consts";

// Start of a direct upload: the browser says what it will send before getting a URL
export const ImageUploadBodySchema = z.object({
  mimeType: z.enum(IMAGE_UPLOAD_MIME_TYPES),
  size: z.int().positive().max(MAX_IMAGE_UPLOAD_SIZE),
});

// End of a direct upload: the key the browser PUT the file to
export const ImageUploadCompleteBodySchema = z.object({
  objectKey: z.string().min(1),
});

// Presigned PUT the browser sends the file to, plus the public URL it will have
export const ImageUploadResponseSchema = z.object({
  objectKey: z.string(),
  uploadUrl: z.url(),
  requiredHeaders: z.object({ "Content-Type": z.string() }),
  publicUrl: z.url(),
});
