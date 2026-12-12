"use client";

import { useCallback, useState } from "react";
import {
  IMAGE_UPLOAD_RULES,
  type InitializeImageUploadRes,
  type InitializeImageUploadReq,
  type UploadRules,
} from "@repo/contract";
import { useT } from "@repo/i18n/client";
import { useErrorHandlingAction } from "@repo/shared";
import { toast } from "@repo/ui-web/components/sonner";
import { r2Adapter } from "@/adapters";

// Comma list for <input type="file" accept>
export function uploadAccept(rules: UploadRules = IMAGE_UPLOAD_RULES): string {
  return rules.mimeTypes.join(",");
}

// Direct-to-R2 image upload: ask the API for a presigned URL (`initialize`), then PUT the
// file there. Saving the returned objectKey is the caller's job. Errors are shown as toasts.
// `rules` is what the slot accepts (images unless given); the API checks the same.
export function useImageUpload(
  initialize: (data: InitializeImageUploadReq) => Promise<InitializeImageUploadRes>,
  rules: UploadRules = IMAGE_UPLOAD_RULES
) {
  const { t } = useT();
  const [progress, setProgress] = useState<number | null>(null);
  const { handleErrorAction } = useErrorHandlingAction({
    t: t as (key: string) => string,
    showToastError: ({ title, description }) => toast.error(title, { description }),
  });

  // Resolves with the uploaded object, or undefined when the upload didn't happen
  const upload = useCallback(
    async (file: File): Promise<InitializeImageUploadRes | undefined> => {
      // Same limits the API enforces, checked first to skip a doomed round trip
      if (!rules.mimeTypes.includes(file.type) || file.size > rules.maxSize) {
        toast.error(t("errors.upload.INVALID_FILE.title"), {
          description: t("errors.upload.INVALID_FILE.message"),
        });
        return undefined;
      }

      setProgress(0);
      try {
        let target: InitializeImageUploadRes;
        try {
          target = await initialize({
            mimeType: file.type as InitializeImageUploadReq["mimeType"],
            size: file.size,
          });
        } catch (error) {
          handleErrorAction(error);
          return undefined;
        }

        try {
          await r2Adapter.upload(
            target.uploadUrl,
            file,
            target.requiredHeaders["Content-Type"],
            setProgress
          );
        } catch {
          // R2 itself failed (network, CORS, expired URL): no API error code to map
          toast.error(t("errors.upload.FAILED.title"), {
            description: t("errors.upload.FAILED.message"),
          });
          return undefined;
        }

        return target;
      } finally {
        setProgress(null);
      }
    },
    [initialize, rules, handleErrorAction, t]
  );

  return { upload, isUploading: progress !== null, progress };
}
