"use client";

import { useT } from "@repo/i18n/client";
import { legalUrl } from "@/utils/legal-url";

const LINK_CLASSES = "underline-offset-4 hover:text-foreground hover:underline";

/** Terms of Service and Privacy Policy on the landing site, below the settings cards. */
export function LegalLinks() {
  const { t, i18n } = useT();

  return (
    <nav
      aria-label={t("settings.legal")}
      className="flex w-full max-w-2xl flex-wrap justify-center gap-x-5 gap-y-2 text-sm text-muted-foreground"
    >
      <a
        href={legalUrl("terms", i18n.language)}
        target="_blank"
        rel="noopener noreferrer"
        className={LINK_CLASSES}
      >
        {t("settings.terms")}
      </a>
      <a
        href={legalUrl("privacy", i18n.language)}
        target="_blank"
        rel="noopener noreferrer"
        className={LINK_CLASSES}
      >
        {t("settings.privacy")}
      </a>
    </nav>
  );
}
