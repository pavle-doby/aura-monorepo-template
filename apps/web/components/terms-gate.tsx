"use client";

import {
  getGetUserSelfQueryKey,
  useAcceptUserTerms,
  useGetUserSelf,
  useQueryClient,
  type User,
} from "@repo/api-client";
import { useT } from "@repo/i18n/client";
import { useErrorHandlingAction } from "@repo/shared";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@repo/ui-web/components/alert-dialog";
import { Button } from "@repo/ui-web/components/button";
import { toast } from "@repo/ui-web/components/sonner";
import { useSignOut } from "@/hooks/use-sign-out";
import { legalUrl } from "@/utils/legal-url";

const LINK_CLASSES = "font-medium text-foreground underline underline-offset-4";

/**
 * Blocks the signed-in app until the user has accepted the Terms of Service and Privacy Policy:
 * accounts made with Google from the login page, and accounts from before the terms existed.
 * It can't be dismissed; the only ways out are accepting or logging out.
 */
export function TermsGate() {
  const { t, i18n } = useT();
  const queryClient = useQueryClient();
  const signOut = useSignOut();
  const { data: user } = useGetUserSelf();
  const { mutate: acceptTerms, isPending } = useAcceptUserTerms();
  const { handleErrorAction } = useErrorHandlingAction({
    t: t as (key: string) => string,
    showToastError: ({ title, description }) => toast.error(title, { description }),
  });

  function handleAccepted(updatedUser: User) {
    queryClient.setQueryData(getGetUserSelfQueryKey(), updatedUser);
  }

  function handleAcceptError(error: unknown) {
    handleErrorAction(error as Error);
  }

  function handleAccept() {
    acceptTerms(undefined, { onSuccess: handleAccepted, onError: handleAcceptError });
  }

  // No onOpenChange: Escape and outside clicks leave it open
  return (
    <AlertDialog open={user?.termsAcceptedAt === null}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{t("auth.termsGate.title")}</AlertDialogTitle>
          <AlertDialogDescription>
            {t("auth.termsGate.descriptionPrefix")}{" "}
            <a
              href={legalUrl("terms", i18n.language)}
              target="_blank"
              rel="noopener noreferrer"
              className={LINK_CLASSES}
            >
              {t("auth.signup.termsLink")}
            </a>{" "}
            {t("auth.signup.acceptTermsAnd")}{" "}
            <a
              href={legalUrl("privacy", i18n.language)}
              target="_blank"
              rel="noopener noreferrer"
              className={LINK_CLASSES}
            >
              {t("auth.signup.privacyLink")}
            </a>
            {t("auth.termsGate.descriptionSuffix")}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <Button type="button" variant="outline" onClick={signOut} disabled={isPending}>
            {t("auth.termsGate.logOut")}
          </Button>
          <Button type="button" onClick={handleAccept} disabled={isPending}>
            {isPending ? t("auth.termsGate.accepting") : t("auth.termsGate.accept")}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
