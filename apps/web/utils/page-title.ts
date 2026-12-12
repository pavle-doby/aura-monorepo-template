import type { Metadata } from "next";
import type { TranslationResources } from "@repo/i18n";
import { getT } from "@repo/i18n/server";

// Page names: the nav labels, the auth screens' titles and onboarding's
type TitleKey =
  | `nav.${keyof TranslationResources["nav"]}`
  | `auth.${"login" | "signup" | "forgot" | "reset" | "callback"}.title`
  | "onboarding.title";

/**
 * A page's `generateMetadata`: its translated title, which the root layout's template turns
 * into "<title> | Aura". Usage: `export const generateMetadata = pageTitle("nav.settings");`
 */
export function pageTitle(key: TitleKey): () => Promise<Metadata> {
  return async () => {
    const { t } = await getT();
    return { title: t(key) };
  };
}
