import { ErrorCodeUser } from "@repo/contract";

export const userErrorMessages = {
  [ErrorCodeUser.NOT_FOUND]: {
    title: "errors.user.NOT_FOUND.title",
    message: "errors.user.NOT_FOUND.message",
  },
  [ErrorCodeUser.ALREADY_EXISTS]: {
    title: "errors.user.ALREADY_EXISTS.title",
    message: "errors.user.ALREADY_EXISTS.message",
  },
  [ErrorCodeUser.USERNAME_TAKEN]: {
    title: "errors.user.USERNAME_TAKEN.title",
    message: "errors.user.USERNAME_TAKEN.message",
  },
  [ErrorCodeUser.EMAIL_TAKEN]: {
    title: "errors.user.EMAIL_TAKEN.title",
    message: "errors.user.EMAIL_TAKEN.message",
  },
  [ErrorCodeUser.WRONG_PASSWORD]: {
    title: "errors.user.WRONG_PASSWORD.title",
    message: "errors.user.WRONG_PASSWORD.message",
  },
} as const satisfies Record<ErrorCodeUser, { title: string; message: string }>;
