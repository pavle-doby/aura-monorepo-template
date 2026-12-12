import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { Card, CardContent } from "@repo/ui-web/components/card";
import { Skeleton } from "@repo/ui-web/components/skeleton";

import { LoginForm } from "./components/login-form";
import { SignupForm } from "./components/signup-form";
import { ForgotForm } from "./components/forgot-form";
import { ResetForm } from "./components/reset-form";
import { CallbackForm } from "./components/callback-form";
import { pageTitle } from "@/utils/page-title";

const MODES = ["login", "signup", "forgot", "reset", "callback"] as const;

type Mode = (typeof MODES)[number];

export function generateStaticParams() {
  return MODES.map((mode) => ({ mode }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ mode: string }>;
}): Promise<Metadata> {
  const { mode } = await params;
  return MODES.includes(mode as Mode) ? pageTitle(`auth.${mode as Mode}.title`)() : {};
}

export default async function AuthPage({ params }: { params: Promise<{ mode: string }> }) {
  const { mode } = await params;

  if (!MODES.includes(mode as Mode)) {
    notFound();
  }

  return (
    <div className="flex min-h-svh items-center justify-center p-6">
      <div className="w-full max-w-sm">
        <Suspense
          fallback={
            <Card>
              <CardContent className="flex flex-col gap-6 pt-6">
                <Skeleton className="h-8 w-40" />
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-10 w-full" />
              </CardContent>
            </Card>
          }
        >
          {mode === "login" && <LoginForm />}
          {mode === "signup" && <SignupForm />}
          {mode === "forgot" && <ForgotForm />}
          {mode === "reset" && <ResetForm />}
          {mode === "callback" && <CallbackForm />}
        </Suspense>
      </div>
    </div>
  );
}
