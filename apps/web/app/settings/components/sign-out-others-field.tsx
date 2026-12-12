"use client";

import { useId } from "react";
import { Controller, type Control, type FieldValues, type Path } from "react-hook-form";
import { useT } from "@repo/i18n/client";
import { Checkbox } from "@repo/ui-web/components/checkbox";
import { Field, FieldContent, FieldDescription, FieldLabel } from "@repo/ui-web/components/field";

type SignOutOthersFieldProps<T extends FieldValues & { signOutOthers?: boolean }> = {
  control: Control<T>;
};

// Opt-in for the Access forms: revoke every other session once the change is saved
export function SignOutOthersField<T extends FieldValues & { signOutOthers?: boolean }>({
  control,
}: SignOutOthersFieldProps<T>) {
  const id = useId();
  const { t } = useT();

  return (
    <Controller
      control={control}
      name={"signOutOthers" as Path<T>}
      render={({ field }) => (
        <Field orientation="horizontal">
          <Checkbox id={id} checked={field.value === true} onCheckedChange={field.onChange} />
          <FieldContent>
            <FieldLabel htmlFor={id}>{t("settings.signOutOthersLabel")}</FieldLabel>
            <FieldDescription>{t("settings.signOutOthersHint")}</FieldDescription>
          </FieldContent>
        </Field>
      )}
    />
  );
}
