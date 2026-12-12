import { ErrorCodeUpload } from "@repo/contract";

export const uploadErrorMessages = {
  [ErrorCodeUpload.INVALID_FILE]: {
    title: "errors.upload.INVALID_FILE.title",
    message: "errors.upload.INVALID_FILE.message",
  },
} as const satisfies Record<ErrorCodeUpload, { title: string; message: string }>;
