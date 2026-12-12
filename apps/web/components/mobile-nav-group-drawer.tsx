"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Button } from "@repo/ui-web/components/button";
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@repo/ui-web/components/drawer";
import { useT } from "@repo/i18n/client";
import type { NavGroup } from "@/utils/nav-items";
import { isActivePath } from "@/utils/is-active-path";

// A bottom-nav group: the icon opens a drawer listing the group's sub pages
export function MobileNavGroupDrawer({ group }: { group: NavGroup }) {
  const { t } = useT();
  const pathname = usePathname();
  const isActive = group.items.some(({ href }) => isActivePath(pathname, href));

  return (
    <Drawer>
      <DrawerTrigger asChild>
        <Button
          variant="ghost"
          size="icon-lg"
          className={isActive ? "text-primary" : "text-muted-foreground"}
          aria-label={t(group.labelKey)}
        >
          <group.icon className="size-5" />
        </Button>
      </DrawerTrigger>
      <DrawerContent className="p-0">
        <DrawerHeader className="border-b text-left">
          <DrawerTitle>{t(group.labelKey)}</DrawerTitle>
        </DrawerHeader>
        <div className="flex flex-col gap-3 p-2 pb-16">
          {group.items.map(({ href, icon: Icon, labelKey }) => (
            <DrawerClose key={href} asChild>
              <Button
                variant={isActivePath(pathname, href) ? "secondary" : "outline"}
                className="w-full justify-start gap-2"
                asChild
              >
                <Link href={href}>
                  <Icon className="size-4" />
                  {t(labelKey)}
                </Link>
              </Button>
            </DrawerClose>
          ))}
        </div>
      </DrawerContent>
    </Drawer>
  );
}
