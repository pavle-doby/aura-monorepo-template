"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Button } from "@repo/ui-web/components/button";
import { useT } from "@repo/i18n/client";
import { ChBottomNav } from "@/components/ch-bottom-nav";
import { MobileNavGroupDrawer } from "@/components/mobile-nav-group-drawer";
import { NAV_ITEMS, isNavGroup } from "@/utils/nav-items";
import { isActivePath } from "@/utils/is-active-path";

export function MobileBottomNav() {
  const { t } = useT();
  const pathname = usePathname();

  return (
    <ChBottomNav>
      <div className="flex items-center justify-around">
        {NAV_ITEMS.map((item) =>
          isNavGroup(item) ? (
            <MobileNavGroupDrawer key={item.labelKey} group={item} />
          ) : (
            <Button
              key={item.labelKey}
              variant="ghost"
              size="icon-lg"
              className={
                isActivePath(pathname, item.href) ? "text-primary" : "text-muted-foreground"
              }
              asChild
            >
              <Link href={item.href} aria-label={t(item.labelKey)}>
                <item.icon className="size-5" />
              </Link>
            </Button>
          )
        )}
      </div>
    </ChBottomNav>
  );
}
