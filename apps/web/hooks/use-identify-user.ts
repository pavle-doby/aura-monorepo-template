"use client";

import { useEffect } from "react";
import { useGetUserSelf } from "@repo/api-client";
import { posthogAdapter } from "@/adapters";

// PostHog keeps its identity in memory only (no cookie consent banner yet), so every page load
// starts anonymous. Re-identify the signed-in user once their profile has loaded.
export function useIdentifyUser(): void {
  const { data: user } = useGetUserSelf();

  useEffect(() => {
    if (user) {
      posthogAdapter.identify(user);
    }
  }, [user]);
}
