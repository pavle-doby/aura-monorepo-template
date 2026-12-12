"use client";

import { useId } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import type { TFunction } from "@repo/i18n";
import { AlertCircleIcon } from "lucide-react";
import { useUpdateUserPassword } from "@repo/api-client";
import { UserPasswordPutQuerySchema } from "@repo/contract";
import { useT } from "@repo/i18n/client";
import { useErrorHandlingForm, useZodLocale } from "@repo/shared";
import { Alert, AlertTitle } from "@repo/ui-web/components/alert";
import { Button } from "@repo/ui-web/components/button";
import { Field, FieldError, FieldGroup, FieldLabel } from "@repo/ui-web/components/field";
import { Input } from "@repo/ui-web/components/input";
import { toast } from "@repo/ui-web/components/sonner";
import { SignOutOthersField } from "./sign-out-others-field";

const createPasswordFormSchema = (t: TFunction) =>
  UserPasswordPutQuerySchema.extend({
    confirmPassword: z.string(),
  }).refine((data) => data.password === data.confirmPassword, {
    message: t("settings.passwordsMismatch"),
    path: ["confirmPassword"],
  });

type PasswordFormData = z.infer<ReturnType<typeof createPasswordFormSchema>>;

const EMPTY: PasswordFormData = {
  currentPassword: "",
  password: "",
  confirmPassword: "",
  signOutOthers: false,
};

export function PasswordForm() {
  const id = useId();
  const { t, i18n } = useT();
  useZodLocale(i18n);
  const { mutate: updatePassword, isPending } = useUpdateUserPassword();

  const {
    register,
    handleSubmit,
    reset,
    setError,
    control,
    formState: { errors, isDirty },
  } = useForm<PasswordFormData>({
    resolver: zodResolver(createPasswordFormSchema(t)),
    defaultValues: EMPTY,
  });
  const { handleErrorForm } = useErrorHandlingForm<PasswordFormData>({ t, i18n, setError });

  function onSubmit({ currentPassword, password, signOutOthers }: PasswordFormData) {
    updatePassword(
      { data: { currentPassword, password, signOutOthers } },
      {
        onSuccess: () => {
          reset(EMPTY);
          toast.success(t("settings.passwordUpdated"));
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
        <div className="grid gap-4 md:grid-cols-2">
          <Field>
            <FieldLabel htmlFor={`${id}-password`}>{t("settings.newPasswordLabel")}</FieldLabel>
            <Input
              id={`${id}-password`}
              type="password"
              autoComplete="new-password"
              {...register("password")}
            />
            <FieldError errors={[errors.password]} />
          </Field>
          <Field>
            <FieldLabel htmlFor={`${id}-confirm-password`}>
              {t("settings.confirmPasswordLabel")}
            </FieldLabel>
            <Input
              id={`${id}-confirm-password`}
              type="password"
              autoComplete="new-password"
              {...register("confirmPassword")}
            />
            <FieldError errors={[errors.confirmPassword]} />
          </Field>
        </div>
        <SignOutOthersField control={control} />
        {errors.root && (
          <Alert variant="destructive">
            <AlertCircleIcon />
            <AlertTitle>{errors.root.message}</AlertTitle>
          </Alert>
        )}
        <Button type="submit" className="md:w-fit" disabled={!isDirty || isPending}>
          {isPending ? t("settings.saving") : t("settings.changePassword")}
        </Button>
      </FieldGroup>
    </form>
  );
}
