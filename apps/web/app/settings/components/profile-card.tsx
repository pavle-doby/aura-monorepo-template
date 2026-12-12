"use client";

import { useEffect, useId } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { AlertCircleIcon } from "lucide-react";
import {
  getGetUserSelfQueryKey,
  useGetUserSelf,
  useQueryClient,
  useUpdateUserProfile,
  type User,
} from "@repo/api-client";
import { UserProfilePutQuerySchema, type UpdateUserProfileReq } from "@repo/contract";
import { useT } from "@repo/i18n/client";
import { useErrorHandlingForm, useZodLocale } from "@repo/shared";
import { Alert, AlertTitle } from "@repo/ui-web/components/alert";
import { Button } from "@repo/ui-web/components/button";
import { Card, CardContent, CardHeader, CardTitle } from "@repo/ui-web/components/card";
import { FieldGroup } from "@repo/ui-web/components/field";
import { Skeleton } from "@repo/ui-web/components/skeleton";
import { toast } from "@repo/ui-web/components/sonner";
import { AvatarField } from "@/components/avatar-field";
import { ProfileInfoFields } from "@/components/profile-info-fields";

function toFormValues(user: User): UpdateUserProfileReq {
  return {
    username: user.username ?? "",
    firstName: user.firstName ?? "",
    lastName: user.lastName ?? "",
    bio: user.bio ?? "",
  };
}

export function ProfileCard() {
  const id = useId();
  const { t, i18n } = useT();
  useZodLocale(i18n);
  const queryClient = useQueryClient();
  const { data: user } = useGetUserSelf();
  const { mutate: updateProfile, isPending } = useUpdateUserProfile();

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isDirty },
  } = useForm<UpdateUserProfileReq>({
    resolver: zodResolver(UserProfilePutQuerySchema),
  });
  const { handleErrorForm } = useErrorHandlingForm<UpdateUserProfileReq>({ t, i18n, setError });

  useEffect(() => {
    if (user) {
      reset(toFormValues(user));
    }
  }, [user, reset]);

  function onSubmit(data: UpdateUserProfileReq) {
    updateProfile(
      { data },
      {
        onSuccess: (updatedUser) => {
          queryClient.setQueryData(getGetUserSelfQueryKey(), updatedUser);
          toast.success(t("settings.profileUpdated"));
        },
        onError: (error: unknown) => {
          handleErrorForm(error as Error);
        },
      }
    );
  }

  return (
    <Card className="w-full max-w-2xl">
      <CardHeader className="border-b">
        <CardTitle>{t("settings.profile")}</CardTitle>
      </CardHeader>
      <CardContent>
        {user ? (
          <div className="flex flex-col gap-6">
            {/* Saves on its own, outside the form */}
            <AvatarField id={`${id}-avatar`} label={t("onboarding.profileInfo.avatarLabel")} />
            <form onSubmit={handleSubmit(onSubmit)} noValidate>
              <FieldGroup>
                <ProfileInfoFields id={id} register={register} errors={errors} />
                {errors.root && (
                  <Alert variant="destructive">
                    <AlertCircleIcon />
                    <AlertTitle>{errors.root.message}</AlertTitle>
                  </Alert>
                )}
                <Button type="submit" className="md:w-fit" disabled={!isDirty || isPending}>
                  {isPending ? t("settings.saving") : t("settings.save")}
                </Button>
              </FieldGroup>
            </form>
          </div>
        ) : (
          <div className="flex flex-col gap-6">
            <Skeleton className="h-16 w-full" />
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-20 w-full" />
          </div>
        )}
      </CardContent>
    </Card>
  );
}
