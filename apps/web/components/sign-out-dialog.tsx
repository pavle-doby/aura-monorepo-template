"use client";

import type { ReactNode } from "react";
import { useT } from "@repo/i18n/client";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@repo/ui-web/components/alert-dialog";
import { useSignOut } from "@/hooks/use-sign-out";

// Wraps a Log Out trigger and asks for confirmation before signing out
export function SignOutDialog({ children }: { children: ReactNode }) {
  const { t } = useT();
  const signOut = useSignOut();

  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>{children}</AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{t("nav.logOutConfirmTitle")}</AlertDialogTitle>
          <AlertDialogDescription>{t("nav.logOutConfirmDescription")}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>{t("nav.logOutConfirmCancel")}</AlertDialogCancel>
          <AlertDialogAction variant="destructive" onClick={signOut}>
            {t("nav.logOutConfirmAction")}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
