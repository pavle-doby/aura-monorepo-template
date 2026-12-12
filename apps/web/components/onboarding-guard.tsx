"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useGetUserSelf } from "@repo/api-client";

// Sends users who haven't finished onboarding to the wizard
export function OnboardingGuard({ children }: React.PropsWithChildren) {
  const router = useRouter();
  const { data: user } = useGetUserSelf();
  const needsOnboarding = user?.onboardingCompletedAt === null;

  useEffect(() => {
    if (needsOnboarding) {
      router.replace("/onboarding");
    }
  }, [needsOnboarding, router]);

  return children;
}
