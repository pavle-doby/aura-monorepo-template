"use client";

import type { FieldError as FormFieldError } from "react-hook-form";
import { useT } from "@repo/i18n/client";
import { Checkbox } from "@repo/ui-web/components/checkbox";
import { Field, FieldError, FieldLabel } from "@repo/ui-web/components/field";
import { legalUrl } from "@/utils/legal-url";

type AcceptTermsFieldProps = {
  id: string;
  checked: boolean;
  error?: FormFieldError;
  onCheckedChange: (checked: boolean) => void;
};

const LINK_CLASSES = "font-medium text-foreground underline underline-offset-4";

/** Required "I agree to the Terms of Service and Privacy Policy" checkbox in onboarding. */
export function AcceptTermsField({ id, checked, error, onCheckedChange }: AcceptTermsFieldProps) {
  const { t, i18n } = useT();

  function handleCheckedChange(value: boolean | "indeterminate") {
    onCheckedChange(value === true);
  }

  return (
    <Field orientation="horizontal" data-invalid={Boolean(error)}>
      <Checkbox
        id={id}
        checked={checked}
        onCheckedChange={handleCheckedChange}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : undefined}
      />
      <div className="flex flex-col gap-1">
        {/* Links open in a new tab, so the half-filled form stays put */}
        <FieldLabel htmlFor={id} className="block font-normal">
          {t("auth.signup.acceptTermsPrefix")}{" "}
          <a
            href={legalUrl("terms", i18n.language)}
            target="_blank"
            rel="noopener noreferrer"
            className={LINK_CLASSES}
          >
            {t("auth.signup.termsLink")}
          </a>{" "}
          {t("auth.signup.acceptTermsAnd")}{" "}
          <a
            href={legalUrl("privacy", i18n.language)}
            target="_blank"
            rel="noopener noreferrer"
            className={LINK_CLASSES}
          >
            {t("auth.signup.privacyLink")}
          </a>
        </FieldLabel>
        <FieldError id={`${id}-error`} errors={[error]} />
      </div>
    </Field>
  );
}
