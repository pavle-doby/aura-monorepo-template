/** Route the user lands on after logging out or when their session expires. */
export const LOGIN_ROUTE = "/auth/login";

/**
 * The site that hosts the Terms of Service and Privacy Policy (e.g. the landing site), at
 * /<lang>/terms and /<lang>/privacy. Defaults to a local landing dev server.
 */
export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3001";

/**
 * Uploaded images (R2) go through next/image's optimizer, resized to their displayed size, only
 * when their host is allowed in next.config (NEXT_PUBLIC_FILES_URL); otherwise they load as is.
 */
export const OPTIMIZE_UPLOADED_IMAGES = Boolean(process.env.NEXT_PUBLIC_FILES_URL);
