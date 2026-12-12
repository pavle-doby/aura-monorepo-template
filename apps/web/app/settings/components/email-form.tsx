"use client";

import { useId } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { AlertCircleIcon } from "lucide-react";
import {
  getGetUserSelfQueryKey,
  useQueryClient,
  useUpdateUserEmail,
  type User,
} from "@repo/api-client";
import { UserEmailPutQuerySchema, type UpdateUserEmailReq } from "@repo/contract";
import { useT } from "@repo/i18n/client";
import { useErrorHandlingForm, useZodLocale } from "@repo/shared";
import { Alert, AlertTitle } from "@repo/ui-web/components/alert";
import { Button } from "@repo/ui-web/components/button";
import { Field, FieldError, FieldGroup, FieldLabel } from "@repo/ui-web/components/field";
import { Input } from "@repo/ui-web/components/input";
import { toast } from "@repo/ui-web/components/sonner";
import { SignOutOthersField } from "./sign-out-others-field";

export function EmailForm({ user }: { user: User }) {
  const id = useId();
  const { t, i18n } = useT();
  useZodLocale(i18n);
  const queryClient = useQueryClient();
  const { mutate: updateEmail, isPending } = useUpdateUserEmail();

  const {
    register,
    handleSubmit,
    reset,
    setError,
    control,
    formState: { errors, isDirty },
  } = useForm<UpdateUserEmailReq>({
    resolver: zodResolver(UserEmailPutQuerySchema),
    defaultValues: { email: user.email, currentPassword: "", signOutOthers: false },
  });
  const { handleErrorForm } = useErrorHandlingForm<UpdateUserEmailReq>({ t, i18n, setError });

  function onSubmit(data: UpdateUserEmailReq) {
    updateEmail(
      { data },
      {
        onSuccess: (updatedUser) => {
          queryClient.setQueryData(getGetUserSelfQueryKey(), updatedUser);
          reset({ email: updatedUser.email, currentPassword: "", signOutOthers: false });
          toast.success(t("settings.emailUpdated"));
        },
        onError: (error: unknown) => {
          handleErrorForm(error as Error);
        },
      }
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate>
      <FieldGroup>
        <Field>
          <FieldLabel htmlFor={`${id}-email`}>{t("settings.emailLabel")}</FieldLabel>
          <Input id={`${id}-email`} type="email" autoComplete="email" {...register("email")} />
          <FieldError errors={[errors.email]} />
        </Field>
        <Field>
          <FieldLabel htmlFor={`${id}-current-password`}>
            {t("settings.currentPasswordLabel")}
          </FieldLabel>
          <Input
            id={`${id}-current-password`}
            type="password"
            autoComplete="current-password"
            {...register("currentPassword")}
          />
          <FieldError errors={[errors.currentPassword]} />
        </Field>
        <SignOutOthersField control={control} />
        {errors.root && (
          <Alert variant="destructive">
            <AlertCircleIcon />
            <AlertTitle>{errors.root.message}</AlertTitle>
          </Alert>
        )}
        <Button type="submit" className="md:w-fit" disabled={!isDirty || isPending}>
          {isPending ? t("settings.saving") : t("settings.changeEmail")}
        </Button>
      </FieldGroup>
    </form>
  );
}
