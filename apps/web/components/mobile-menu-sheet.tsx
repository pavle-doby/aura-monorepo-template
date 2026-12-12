"use client";

import Link from "next/link";
import { LogOutIcon, MenuIcon } from "lucide-react";
import { Button } from "@repo/ui-web/components/button";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@repo/ui-web/components/sheet";
import { useT } from "@repo/i18n/client";
import { SignOutDialog } from "@/components/sign-out-dialog";
import { FOOTER_ITEMS } from "@/utils/nav-items";

// Mobile hamburger: the secondary items the sidebar keeps in its footer
export function MobileMenuSheet() {
  const { t } = useT();
  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon" aria-label={t("nav.menu")}>
          <MenuIcon className="size-5" />
        </Button>
      </SheetTrigger>
      <SheetContent side="right" className="gap-0">
        <SheetHeader className="border-b">
          <SheetTitle>{t("nav.menu")}</SheetTitle>
        </SheetHeader>
        <nav className="flex flex-col gap-3 p-2">
          {FOOTER_ITEMS.map(({ href, icon: Icon, labelKey }) => (
            <SheetClose key={href} asChild>
              <Button variant="outline" className="w-full justify-start gap-2" asChild>
                <Link href={href}>
                  <Icon className="size-4" />
                  {t(labelKey)}
                </Link>
              </Button>
            </SheetClose>
          ))}
        </nav>
        {/* Log out pinned to the bottom of the sheet */}
        <div className="mt-auto border-t p-2 pb-6">
          {/* No SheetClose: closing the sheet would unmount the dialog it opens */}
          <SignOutDialog>
            <Button variant="outline" className="w-full justify-start gap-2">
              <LogOutIcon className="size-4" />
              {t("nav.logOut")}
            </Button>
          </SignOutDialog>
        </div>
      </SheetContent>
    </Sheet>
  );
}
