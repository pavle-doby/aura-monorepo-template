"use client";

import { useGetUserSelf } from "@repo/api-client";
import { useT } from "@repo/i18n/client";
import { Card, CardContent, CardHeader, CardTitle } from "@repo/ui-web/components/card";
import { Separator } from "@repo/ui-web/components/separator";
import { Skeleton } from "@repo/ui-web/components/skeleton";
import { EmailForm } from "./email-form";
import { PasswordForm } from "./password-form";

export function AccessCard() {
  const { t } = useT();
  const { data: user } = useGetUserSelf();

  return (
    <Card className="w-full max-w-2xl">
      <CardHeader className="border-b">
        <CardTitle>{t("settings.access")}</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-6">
        {user ? <EmailForm user={user} /> : <Skeleton className="h-36 w-full" />}
        <Separator />
        <PasswordForm />
      </CardContent>
    </Card>
  );
}
