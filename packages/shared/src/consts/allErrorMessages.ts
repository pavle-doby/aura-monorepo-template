import { authErrorMessages } from "./authErrorMessages";
import { userErrorMessages } from "./userErrorMessages";
import { uploadErrorMessages } from "./uploadErrorMessages";
import { sharedErrorMessages } from "./sharedErrorMessages";

export const allErrorMessages = {
  ...sharedErrorMessages,
  ...authErrorMessages,
  ...userErrorMessages,
  ...uploadErrorMessages,
};
