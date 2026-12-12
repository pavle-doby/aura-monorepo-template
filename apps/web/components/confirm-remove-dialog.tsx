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

// Every Remove / Delete action asks first: wrap its button (the trigger) in this. A disabled
// trigger doesn't open it.
export function ConfirmRemoveDialog({
  title,
  description,
  onConfirm,
  children,
}: {
  title: string;
  // What removing does, e.g. whether it's saved right away or only on Save
  description: string;
  onConfirm: () => void;
  children: ReactNode;
}) {
  const { t } = useT();

  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>{children}</AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription>{description}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>{t("confirmRemove.cancel")}</AlertDialogCancel>
          <AlertDialogAction variant="destructive" onClick={onConfirm}>
            {t("confirmRemove.confirm")}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
