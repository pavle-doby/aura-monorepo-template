"use client";

import { useState } from "react";
import { authGoogleUrl } from "@repo/api-client";
import { useT } from "@repo/i18n/client";
import { useErrorHandlingAction } from "@repo/shared";
import { Button } from "@repo/ui-web/components/button";
import { Separator } from "@repo/ui-web/components/separator";
import { toast } from "@repo/ui-web/components/sonner";
import { GoogleIcon } from "./google-icon";

type GoogleButtonProps = {
  next?: string;
};

// "or" divider plus "Continue with Google"; the browser leaves for Google's consent screen
export function GoogleButton({ next }: GoogleButtonProps) {
  const { t } = useT();
  const [isPending, setIsPending] = useState(false);
  const { handleErrorAction } = useErrorHandlingAction({
    t: t as (key: string) => string,
    showToastError: ({ title, description }) => toast.error(title, { description }),
  });

  async function handleClick() {
    setIsPending(true);
    try {
      const { url } = await authGoogleUrl(next && next !== "/" ? { next } : undefined);
      window.location.assign(url);
    } catch (error) {
      handleErrorAction(error as Error);
      setIsPending(false);
    }
  }

  return (
    <>
      <div className="flex items-center gap-3">
        <Separator className="flex-1" />
        <span className="text-sm text-muted-foreground">{t("auth.google.or")}</span>
        <Separator className="flex-1" />
      </div>
      <Button
        variant="outline"
        className="w-full gap-2"
        type="button"
        disabled={isPending}
        onClick={handleClick}
      >
        <GoogleIcon />
        {t("auth.google.continue")}
      </Button>
    </>
  );
}
