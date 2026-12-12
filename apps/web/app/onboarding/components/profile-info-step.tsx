"use client";

import { useId } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import type { TFunction } from "@repo/i18n";
import { AlertCircleIcon } from "lucide-react";
import {
  getGetUserSelfQueryKey,
  useAcceptUserTerms,
  useCompleteUserOnboarding,
  useQueryClient,
  useUpdateUserProfile,
  type User,
} from "@repo/api-client";
import { AnalyticsEvent, ErrorCodeUser, UserProfilePutQuerySchema } from "@repo/contract";
import { useT } from "@repo/i18n/client";
import { useErrorHandlingForm, useZodLocale } from "@repo/shared";
import { Alert, AlertTitle } from "@repo/ui-web/components/alert";
import { Button } from "@repo/ui-web/components/button";
import { Card, CardContent } from "@repo/ui-web/components/card";
import { FieldGroup } from "@repo/ui-web/components/field";
import { posthogAdapter } from "@/adapters";
import { AvatarField } from "@/components/avatar-field";
import { ProfileInfoFields } from "@/components/profile-info-fields";
import { AcceptTermsField } from "./accept-terms-field";

// The terms box shows only for accounts that haven't accepted yet
const createProfileInfoSchema = (t: TFunction, needsTerms: boolean) =>
  UserProfilePutQuerySchema.extend({
    acceptTerms: z.boolean(),
  }).refine((data) => !needsTerms || data.acceptTerms, {
    message: t("onboarding.profileInfo.termsRequired"),
    path: ["acceptTerms"],
  });

type ProfileInfoFormData = z.infer<ReturnType<typeof createProfileInfoSchema>>;

export function ProfileInfoStep({ user, onDone }: { user: User; onDone: () => void }) {
  const id = useId();
  const { t, i18n } = useT();
  useZodLocale(i18n);
  const queryClient = useQueryClient();
  const { mutateAsync: acceptTerms, isPending: isAcceptingTerms } = useAcceptUserTerms();
  const { mutateAsync: updateProfile, isPending: isSavingProfile } = useUpdateUserProfile();
  const { mutateAsync: completeOnboarding, isPending: isCompleting } = useCompleteUserOnboarding();
  const isPending = isAcceptingTerms || isSavingProfile || isCompleting;
  const needsTerms = user.termsAcceptedAt === null;

  const {
    register,
    handleSubmit,
    setError,
    setValue,
    control,
    formState: { errors },
  } = useForm<ProfileInfoFormData>({
    resolver: zodResolver(createProfileInfoSchema(t, needsTerms)),
    defaultValues: {
      acceptTerms: false,
      username: user.username ?? "",
      firstName: user.firstName ?? "",
      lastName: user.lastName ?? "",
      bio: user.bio ?? "",
    },
  });
  const { handleErrorForm } = useErrorHandlingForm<ProfileInfoFormData>({ t, i18n, setError });
  const acceptTermsChecked = useWatch({ control, name: "acceptTerms" });

  function handleAcceptTermsChange(accepted: boolean) {
    setValue("acceptTerms", accepted, { shouldValidate: accepted || Boolean(errors.acceptTerms) });
  }

  // Terms first (the schema only lets the form submit with the box ticked), then the profile,
  // then onboarding is done. `acceptTerms` rides along in the profile body; the API strips it.
  async function onSubmit(profile: ProfileInfoFormData) {
    try {
      if (needsTerms) {
        await acceptTerms();
      }
      await updateProfile({ data: profile });
      const updatedUser = await completeOnboarding();
      queryClient.setQueryData(getGetUserSelfQueryKey(), updatedUser);
      posthogAdapter.capture(AnalyticsEvent.ONBOARDING_COMPLETED);
      onDone();
    } catch (error) {
      const code = (error as { response?: { data?: { code?: string } } }).response?.data?.code;

      if (code === ErrorCodeUser.USERNAME_TAKEN) {
        setError("username", { message: t("errors.user.USERNAME_TAKEN.message") });
      } else {
        handleErrorForm(error as Error);
      }
    }
  }

  return (
    <Card>
      <CardContent className="flex flex-col gap-6 pt-6">
        <div className="flex flex-col gap-1">
          <h2 className="text-xl font-semibold">{t("onboarding.profileInfo.title")}</h2>
          <p className="text-sm text-muted-foreground">{t("onboarding.profileInfo.description")}</p>
        </div>
        {/* Saves on its own, outside the form */}
        <AvatarField id={`${id}-avatar`} label={t("onboarding.profileInfo.avatarLabel")} />
        <form onSubmit={handleSubmit(onSubmit)} noValidate>
          <FieldGroup>
            <ProfileInfoFields id={id} register={register} errors={errors} />
            {needsTerms && (
              <AcceptTermsField
                id={`${id}-accept-terms`}
                checked={acceptTermsChecked}
                error={errors.acceptTerms}
                onCheckedChange={handleAcceptTermsChange}
              />
            )}
            {errors.root && (
              <Alert variant="destructive">
                <AlertCircleIcon />
                <AlertTitle>{errors.root.message}</AlertTitle>
              </Alert>
            )}
            <Button type="submit" className="w-full" disabled={isPending}>
              {isPending ? t("onboarding.saving") : t("onboarding.finish")}
            </Button>
          </FieldGroup>
        </form>
      </CardContent>
    </Card>
  );
}
