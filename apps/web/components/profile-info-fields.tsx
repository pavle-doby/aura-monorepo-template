"use client";

import type { FieldErrors, UseFormRegister } from "react-hook-form";
import type { UpdateUserProfileReq } from "@repo/contract";
import { useT } from "@repo/i18n/client";
import { Field, FieldDescription, FieldError, FieldLabel } from "@repo/ui-web/components/field";
import { Input } from "@repo/ui-web/components/input";
import { Textarea } from "@repo/ui-web/components/textarea";

// Username, first / last name and bio: the profile form shared by onboarding and Settings
export function ProfileInfoFields<T extends UpdateUserProfileReq>({
  id,
  register,
  errors,
}: {
  id: string;
  register: UseFormRegister<T>;
  errors: FieldErrors<T>;
}) {
  const { t } = useT();
  // The forms extend UpdateUserProfileReq, so these keys are always theirs
  const reg = register as unknown as UseFormRegister<UpdateUserProfileReq>;
  const err = errors as FieldErrors<UpdateUserProfileReq>;

  return (
    <>
      <Field>
        <FieldLabel htmlFor={`${id}-username`}>
          {t("onboarding.profileInfo.usernameLabel")}
        </FieldLabel>
        <Input
          id={`${id}-username`}
          placeholder={t("onboarding.profileInfo.usernamePlaceholder")}
          autoComplete="username"
          autoCapitalize="none"
          {...reg("username", { setValueAs: (value: string) => value.trim().toLowerCase() })}
        />
        <FieldDescription>{t("onboarding.profileInfo.usernameHint")}</FieldDescription>
        <FieldError errors={[err.username]} />
      </Field>
      <div className="grid grid-cols-2 gap-4">
        <Field>
          <FieldLabel htmlFor={`${id}-first-name`}>
            {t("onboarding.profileInfo.firstNameLabel")}
          </FieldLabel>
          <Input id={`${id}-first-name`} autoComplete="given-name" {...reg("firstName")} />
          <FieldError errors={[err.firstName]} />
        </Field>
        <Field>
          <FieldLabel htmlFor={`${id}-last-name`}>
            {t("onboarding.profileInfo.lastNameLabel")}
          </FieldLabel>
          <Input id={`${id}-last-name`} autoComplete="family-name" {...reg("lastName")} />
          <FieldError errors={[err.lastName]} />
        </Field>
      </div>
      <Field>
        <FieldLabel htmlFor={`${id}-bio`}>{t("onboarding.profileInfo.bioLabel")}</FieldLabel>
        <Textarea
          id={`${id}-bio`}
          placeholder={t("onboarding.profileInfo.bioPlaceholder")}
          maxLength={160}
          {...reg("bio")}
        />
        <FieldError errors={[err.bio]} />
      </Field>
    </>
  );
}
