"use client";

import { useTranslations } from "next-intl";
import { signUpSchema } from "@/domain/auth";
import { signUpAction } from "@/server/actions/auth";
import { TextField } from "@/components/ui/field";
import { AuthField, ErrorSummary, PasswordInput, SubmitButton, useServerForm } from "./form-parts";
import { PasswordRules } from "./password-rules";
import { TermsCheckbox } from "./terms-checkbox";
import { Turnstile } from "./turnstile";

export function SignUpForm({
  siteKey,
  nonce,
  next,
}: {
  siteKey?: string;
  nonce?: string;
  /** Para onde ir depois de confirmar o e-mail (ex.: o convite que trouxe a pessoa). */
  next?: string;
}) {
  const t = useTranslations("auth");
  const f = useServerForm({
    schema: signUpSchema,
    action: signUpAction,
    defaultValues: { email: "", password: "" },
  });
  const password = f.form.watch("password") ?? "";
  const email = f.form.watch("email") ?? "";
  const termsError = f.errorOf("acceptTerms");

  return (
    <form action={f.formAction} onSubmit={f.onSubmit} noValidate className="flex flex-col gap-5">
      <ErrorSummary code={f.formError} />
      {next ? <input type="hidden" name="next" value={next} /> : null}
      <AuthField id="email" label={t("fields.email")} error={f.errorOf("email")}>
        {(a11y) => (
          <TextField
            {...a11y}
            {...f.form.register("email")}
            type="email"
            inputMode="email"
            autoComplete="email"
            autoCapitalize="none"
            spellCheck={false}
            invalid={Boolean(a11y["aria-invalid"])}
          />
        )}
      </AuthField>
      <AuthField
        id="password"
        label={t("fields.password")}
        help={t("signUp.passwordHelp")}
        error={f.errorOf("password")}
      >
        {(a11y) => (
          <PasswordInput
            {...a11y}
            aria-describedby={[a11y["aria-describedby"], "password-rules"]
              .filter(Boolean)
              .join(" ")}
            {...f.form.register("password")}
            autoComplete="new-password"
            invalid={Boolean(a11y["aria-invalid"])}
          />
        )}
      </AuthField>
      <PasswordRules
        id="password-rules"
        password={password}
        email={email}
        invalid={Boolean(f.errorOf("password"))}
      />

      <TermsCheckbox
        registration={f.form.register("acceptTerms")}
        error={termsError ? t(`errors.${termsError}`) : undefined}
      />

      <Turnstile siteKey={siteKey} nonce={nonce} resetKey={f.attempt} />
      <SubmitButton
        pending={f.pending}
        label={t("signUp.submit")}
        pendingLabel={t("signUp.submitting")}
      />
    </form>
  );
}
