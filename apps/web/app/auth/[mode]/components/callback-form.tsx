"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useTheme } from "next-themes";
import { CircleAlertIcon } from "lucide-react";
import { authGoogle, type AuthWithTokens } from "@repo/api-client";
import { AnalyticsEvent } from "@repo/contract";
import { useChangeLanguage, useT } from "@repo/i18n/client";
import { getAccessToken, saveAuthTokens } from "@/utils/token-storage";
import { safeNext } from "@/utils/safe-next";
import { posthogAdapter } from "@/adapters";
import { AuthStatusCard } from "./auth-status-card";
import { CallbackLoading } from "./callback-loading";

type CallbackTokens = { accessToken: string; refreshToken: string };

// The session Supabase put in the URL fragment, or null when it's not there (a refresh after the
// fragment was cleared, cancelled consent, or a Supabase error)
function readCallbackTokens(): CallbackTokens | null {
  const hash = new URLSearchParams(window.location.hash.slice(1));
  const accessToken = hash.get("access_token");
  const refreshToken = hash.get("refresh_token");
  return accessToken && refreshToken ? { accessToken, refreshToken } : null;
}

// Supabase redirects here after Google consent with the session in the URL fragment.
// useSearchParams keeps this page client-rendered, so reading `window` while rendering is safe.
export function CallbackForm() {
  const router = useRouter();
  const nextPath = safeNext(useSearchParams().get("next"));
  const { t, i18n } = useT();
  const changeLanguage = useChangeLanguage();
  const { resolvedTheme, setTheme } = useTheme();
  const [tokens] = useState(readCallbackTokens);
  // No tokens and no saved session: nothing to sign in with, so fail without calling the API
  const [failed, setFailed] = useState(() => tokens === null && !getAccessToken());
  const started = useRef(false);

  useEffect(() => {
    // Strict Mode runs effects twice; the tokens must be exchanged once
    if (started.current) {
      return;
    }
    started.current = true;

    // Keep the tokens out of the address bar and history
    window.history.replaceState(null, "", window.location.pathname + window.location.search);

    if (!tokens) {
      // A refresh after a sign-in that already saved its session: just carry on
      if (getAccessToken()) {
        router.replace(nextPath);
      }
      return;
    }

    async function handleSignedIn({
      accessToken,
      refreshToken,
      preferences,
      user,
    }: AuthWithTokens) {
      posthogAdapter.identify(user);
      posthogAdapter.capture(AnalyticsEvent.USER_LOGGED_IN);
      saveAuthTokens(accessToken, refreshToken);
      await changeLanguage(preferences.language);
      setTheme(preferences.theme);
      router.replace(user.onboardingCompletedAt ? nextPath : "/onboarding");
    }

    function handleFailed() {
      setFailed(true);
    }

    // The plain request, not `useAuthGoogle`: React Query drops a mutation's per-call callbacks
    // once the observer that started it unsubscribes, which Strict Mode's remount does, and
    // the page then spins forever.
    authGoogle({
      ...tokens,
      language: i18n.language === "sr" ? "sr" : "en",
      theme: resolvedTheme === "light" ? "light" : "dark",
    })
      .then(handleSignedIn)
      .catch(handleFailed);
  }, [tokens, i18n.language, resolvedTheme, changeLanguage, setTheme, router, nextPath]);

  if (failed) {
    return (
      <AuthStatusCard
        icon={CircleAlertIcon}
        iconClassName="text-destructive"
        title={t("errors.auth.GOOGLE_FAILED.title")}
        message={t("errors.auth.GOOGLE_FAILED.message")}
        linkHref="/auth/login"
        linkLabel={t("auth.callback.backToLogin")}
      />
    );
  }

  return <CallbackLoading />;
}
