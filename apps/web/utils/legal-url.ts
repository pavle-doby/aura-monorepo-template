import { SITE_URL } from "./consts";

/** The landing site's Terms of Service or Privacy Policy, in the app's current language. */
export function legalUrl(page: "terms" | "privacy", language: string): string {
  return `${SITE_URL}/${language.startsWith("sr") ? "sr" : "en"}/${page}`;
}
