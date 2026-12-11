"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";
import { signUpSchema } from "@/domain/auth";
import { signUpAction } from "@/server/actions/auth";
import { TextField } from "@/components/ui/field";
import { AuthField, ErrorSummary, PasswordInput, SubmitButton, useServerForm } from "./form-parts";
import { PasswordRules } from "./password-rules";
import { Turnstile } from "./turnstile";

export function SignUpForm({ siteKey, nonce }: { siteKey?: string; nonce?: string }) {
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
      <PasswordRules id="password-rules" password={password} email={email} />

      <div className="flex flex-col gap-1.5">
        <label
          htmlFor="acceptTerms"
          className="flex min-h-touch cursor-pointer items-start gap-3 py-2 text-ink"
        >
          <input
            id="acceptTerms"
            type="checkbox"
            value="on"
            {...f.form.register("acceptTerms")}
            aria-invalid={termsError ? true : undefined}
            aria-describedby={termsError ? "acceptTerms-error" : undefined}
            className="mt-0.5 size-6 shrink-0 cursor-pointer accent-brand-700"
          />
          <span>
            {t("signUp.termsBefore")}{" "}
            <Link
              href="/termos"
              target="_blank"
              className="font-bold text-brand-700 underline underline-offset-4"
            >
              {t("signUp.terms")}
              <span className="sr-only"> ({t("signUp.newTab")})</span>
            </Link>{" "}
            {t("signUp.termsAnd")}{" "}
            <Link
              href="/privacidade"
              target="_blank"
              className="font-bold text-brand-700 underline underline-offset-4"
            >
              {t("signUp.privacy")}
              <span className="sr-only"> ({t("signUp.newTab")})</span>
            </Link>
          </span>
        </label>
        {termsError ? (
          <p id="acceptTerms-error" role="alert" className="text-sm font-bold text-alert">
            {t(`errors.${termsError}`)}
          </p>
        ) : null}
      </div>

      <Turnstile siteKey={siteKey} nonce={nonce} resetKey={f.attempt} />
      <SubmitButton
        pending={f.pending}
        label={t("signUp.submit")}
        pendingLabel={t("signUp.submitting")}
      />
    </form>
  );
}
