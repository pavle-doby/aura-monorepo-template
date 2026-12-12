"use client";

import { useT } from "@repo/i18n/client";
import { Card, CardContent } from "@repo/ui-web/components/card";
import { GoogleIcon } from "./google-icon";

// The Google "G" inside a spinning ring while the callback swaps the tokens for a session
export function CallbackLoading() {
  const { t } = useT();

  return (
    <Card>
      <CardContent
        className="flex flex-col items-center gap-5 py-10 text-center"
        role="status"
        aria-live="polite"
      >
        <div className="relative flex size-16 items-center justify-center">
          <span className="absolute inset-0 animate-spin rounded-full border-2 border-muted border-t-primary" />
          <span className="flex size-11 items-center justify-center rounded-full bg-muted [&_svg]:size-6">
            <GoogleIcon />
          </span>
        </div>
        <div className="flex flex-col gap-1.5">
          <h1 className="text-2xl font-bold">{t("auth.callback.title")}</h1>
          <p className="text-sm text-muted-foreground">{t("auth.callback.signingIn")}</p>
        </div>
      </CardContent>
    </Card>
  );
}
