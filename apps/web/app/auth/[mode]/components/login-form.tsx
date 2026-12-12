"use client";

import { useId, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTheme } from "next-themes";
import { AlertCircleIcon, EyeIcon, EyeOffIcon } from "lucide-react";
import { useAuthLogin } from "@repo/api-client";
import { AnalyticsEvent, AuthLoginQuerySchema, type AuthLogInUserReq } from "@repo/contract";
import { useChangeLanguage, useT } from "@repo/i18n/client";
import { useErrorHandlingForm, useZodLocale } from "@repo/shared";
import { Card, CardContent } from "@repo/ui-web/components/card";
import { Field, FieldError, FieldGroup, FieldLabel } from "@repo/ui-web/components/field";
import { Input } from "@repo/ui-web/components/input";
import { Alert, AlertTitle } from "@repo/ui-web/components/alert";
import { Button } from "@repo/ui-web/components/button";
import { cn } from "@repo/ui-web/lib/utils";
import { saveAuthTokens } from "@/utils/token-storage";
import { safeNext } from "@/utils/safe-next";
import { posthogAdapter } from "@/adapters";
import { GoogleButton } from "./google-button";

export function LoginForm({ className, ...props }: React.ComponentProps<"div">) {
  const id = useId();
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = safeNext(searchParams.get("next"));

  const { t, i18n } = useT();
  const changeLanguage = useChangeLanguage();
  const { setTheme } = useTheme();
  useZodLocale(i18n);

  const [showPassword, setShowPassword] = useState(false);

  const { mutate: loginMutate, isPending } = useAuthLogin();

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<AuthLogInUserReq>({
    resolver: zodResolver(AuthLoginQuerySchema),
  });

  const { handleErrorForm } = useErrorHandlingForm<AuthLogInUserReq>({
    t,
    i18n,
    setError,
  });

  function onSubmit(data: AuthLogInUserReq) {
    loginMutate(
      { data },
      {
        onSuccess: async ({ accessToken, refreshToken, preferences, user }) => {
          posthogAdapter.identify(user);
          posthogAdapter.capture(AnalyticsEvent.USER_LOGGED_IN);
          saveAuthTokens(accessToken, refreshToken);
          await changeLanguage(preferences.language);
          setTheme(preferences.theme);
          router.replace(nextPath);
        },
        onError: (error: unknown) => {
          handleErrorForm(error as Error);
        },
      }
    );
  }

  return (
    <div className={cn("flex flex-col gap-6", className)} {...props}>
      <Card>
        <CardContent className="flex flex-col gap-6 pt-6">
          <h1 className="text-3xl font-bold">{t("auth.login.title")}</h1>
          <form onSubmit={handleSubmit(onSubmit)}>
            <FieldGroup>
              <Field>
                <FieldLabel htmlFor={`${id}-email`}>{t("auth.login.emailLabel")}</FieldLabel>
                <Input
                  id={`${id}-email`}
                  type="email"
                  placeholder={t("auth.login.emailPlaceholder")}
                  autoComplete="email"
                  {...register("email")}
                />
                <FieldError errors={[errors.email]} />
              </Field>
              <Field>
                <FieldLabel htmlFor={`${id}-password`}>{t("auth.login.passwordLabel")}</FieldLabel>
                <div className="relative">
                  <Input
                    className="pr-10"
                    id={`${id}-password`}
                    type={showPassword ? "text" : "password"}
                    placeholder={t("auth.login.passwordPlaceholder")}
                    autoComplete="current-password"
                    {...register("password")}
                  />
                  <button
                    className="absolute inset-y-0 right-0 flex items-center px-3 text-muted-foreground hover:text-foreground"
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={
                      showPassword ? t("auth.login.hidePassword") : t("auth.login.showPassword")
                    }
                  >
                    {showPassword ? (
                      <EyeOffIcon className="size-4" />
                    ) : (
                      <EyeIcon className="size-4" />
                    )}
                  </button>
                </div>
                <FieldError errors={[errors.password]} />
                <Link href="/auth/forgot" className="text-sm">
                  {t("auth.login.forgotPassword")} <strong>{t("auth.login.resetPassword")}</strong>
                </Link>
              </Field>
              {errors.root && (
                <Alert variant="destructive" className="max-w-md">
                  <AlertCircleIcon />
                  <AlertTitle>{errors.root.message}</AlertTitle>
                </Alert>
              )}
              <Button type="submit" className="w-full" disabled={isPending}>
                {isPending ? "Logging in…" : t("auth.login.submit")}
              </Button>
            </FieldGroup>
          </form>
          <GoogleButton next={nextPath} />
        </CardContent>
      </Card>
      <div className="flex items-center gap-2">
        <p className="text-sm text-muted-foreground">{t("auth.login.noAccount")}</p>
        <Link href="/auth/signup" className="rounded-md border px-4 py-2 text-sm font-semibold">
          {t("auth.login.signUp")}
        </Link>
      </div>
    </div>
  );
}
