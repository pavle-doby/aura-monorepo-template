import { z } from "zod";
import {
  ImageUploadBodySchema,
  ImageUploadCompleteBodySchema,
  ImageUploadResponseSchema,
} from "./schemas";

export type ImageUploadMimeType = InitializeImageUploadReq["mimeType"];

export type InitializeImageUploadReq = z.infer<typeof ImageUploadBodySchema>;
export type InitializeImageUploadRes = z.infer<typeof ImageUploadResponseSchema>;
export type CompleteImageUploadReq = z.infer<typeof ImageUploadCompleteBodySchema>;
