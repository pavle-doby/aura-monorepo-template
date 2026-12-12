import { IMAGE_UPLOAD_RULES, type UploadRules } from "../uploads/consts";

// ⚠️ LEGAL: change only together with the Terms of Service / Privacy Policy text.
// Version of the Terms of Service and Privacy Policy a user accepts, stored with the acceptance.
// Use the legal pages' "last updated" date. Bumping it makes every user accept again
// (the web app's TermsGate shows for anyone whose accepted version is older).
export const TERMS_VERSION = "2026-12-11";

// The user's own images, each uploaded and removed on its own. Add a kind here (plus its
// `<kind>ObjectKey` column in @repo/db-schema) for e.g. a cover photo.
export const USER_IMAGE_KINDS = ["avatar"] as const;

// What each kind accepts
export const USER_IMAGE_UPLOAD_RULES: Record<(typeof USER_IMAGE_KINDS)[number], UploadRules> = {
  avatar: IMAGE_UPLOAD_RULES,
};
