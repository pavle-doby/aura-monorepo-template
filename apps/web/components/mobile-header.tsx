"use client";

import { usePathname } from "next/navigation";
import { useT } from "@repo/i18n/client";
import { MobileMenuSheet } from "@/components/mobile-menu-sheet";
import { getNavTitleKey } from "@/utils/get-nav-title-key";

export function MobileHeader() {
  const { t } = useT();
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-40 flex h-15 items-center justify-between border-b bg-background px-4 md:hidden">
      <span className="text-lg font-bold">{t(getNavTitleKey(pathname))}</span>
      <MobileMenuSheet />
    </header>
  );
}
