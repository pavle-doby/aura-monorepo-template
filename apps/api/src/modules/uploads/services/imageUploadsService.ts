import {
  BadRequestError,
  ErrorCode,
  ErrorCodeUpload,
  ForbiddenError,
  IMAGE_UPLOAD_RULES,
  InitializeImageUploadReq,
  InitializeImageUploadRes,
  UploadRules,
} from "@repo/contract";
import { logger } from "api/logger";
import { r2Adapter } from "api/adapters";

// Every key starts with the app name, so the bucket can be shared with other apps.
// Rename it together with the app (see README.init.md).
const BUCKET_PREFIX = "aura";

// Where each kind of image lives in the bucket
export type ImageUploadFolder = "avatar";

// The flow for every image:
// 1. `initialize` hands the browser a presigned PUT under the user's own prefix.
// 2. The browser uploads the file straight to R2.
// 3. `verify` checks the key is the user's and the stored object is an allowed image,
//    before the key is saved in the DB.
export const imageUploadsService = {
  keyPrefix: (userId: string, folder: ImageUploadFolder): string => {
    return `${BUCKET_PREFIX}/${userId}/${folder}/`;
  },

  initialize: async (
    prefix: string,
    { mimeType, size }: InitializeImageUploadReq,
    rules: UploadRules = IMAGE_UPLOAD_RULES
  ): Promise<InitializeImageUploadRes> => {
    if (!rules.mimeTypes.includes(mimeType) || size > rules.maxSize) {
      throw new BadRequestError({ code: ErrorCodeUpload.INVALID_FILE });
    }

    const objectKey = `${prefix}${crypto.randomUUID()}`;
    const uploadUrl = await r2Adapter.createUploadUrl(objectKey, mimeType);

    return {
      objectKey,
      uploadUrl,
      requiredHeaders: { "Content-Type": mimeType },
      publicUrl: r2Adapter.publicUrl(objectKey),
    };
  },

  // The presigned URL only fixes the key and Content-Type, so size (and that the upload
  // happened at all) is checked here against what R2 actually stored
  verify: async (
    objectKey: string,
    prefix: string,
    rules: UploadRules = IMAGE_UPLOAD_RULES
  ): Promise<void> => {
    if (!objectKey.startsWith(prefix)) {
      throw new ForbiddenError({ code: ErrorCode.FORBIDDEN });
    }

    let contentType: string | undefined;
    let contentLength: number | undefined;
    try {
      const object = await r2Adapter.headObject(objectKey);
      contentType = object.ContentType;
      contentLength = object.ContentLength;
    } catch {
      throw new BadRequestError({ code: ErrorCodeUpload.INVALID_FILE });
    }

    const isAllowedType = rules.mimeTypes.includes(contentType ?? "");
    if (!isAllowedType || !contentLength || contentLength > rules.maxSize) {
      throw new BadRequestError({ code: ErrorCodeUpload.INVALID_FILE });
    }
  },

  // Cleanup after the DB no longer points at these objects. A failure only leaves an
  // orphaned file, so it's logged instead of failing the request.
  deleteQuietly: async (objectKeys: string[]): Promise<void> => {
    const results = await Promise.allSettled(objectKeys.map(r2Adapter.deleteObject));
    results.forEach((result, index) => {
      if (result.status === "rejected") {
        logger.warn({ err: result.reason, objectKey: objectKeys[index] }, "R2 delete failed");
      }
    });
  },
};
