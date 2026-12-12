"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useGetUserSelf } from "@repo/api-client";
import { useT } from "@repo/i18n/client";
import { Skeleton } from "@repo/ui-web/components/skeleton";
import { ProfileInfoStep } from "./profile-info-step";

// One step for now (profile info + terms). Add steps here, each saving before the next, and
// complete onboarding after the last one.
export function OnboardingWizard() {
  const router = useRouter();
  const { t } = useT();
  const { data: user } = useGetUserSelf();
  const isCompleted = Boolean(user?.onboardingCompletedAt);

  useEffect(() => {
    if (isCompleted) {
      router.replace("/");
    }
  }, [isCompleted, router]);

  function handleDone() {
    router.replace("/");
  }

  if (!user || isCompleted) {
    return <Skeleton className="h-96 w-full" />;
  }

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-3xl font-bold">{t("onboarding.title")}</h1>
      <ProfileInfoStep user={user} onDone={handleDone} />
    </div>
  );
}
