"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";
import * as React from "react";
import { signInSchema } from "@/domain/auth";
import { signInAction } from "@/server/actions/auth";
import { TextField } from "@/components/ui/field";
import { AuthField, ErrorSummary, PasswordInput, SubmitButton, useServerForm } from "./form-parts";
import { Turnstile } from "./turnstile";

export function SignInForm({
  next,
  siteKey,
  nonce,
}: {
  next?: string;
  siteKey?: string;
  nonce?: string;
}) {
  const t = useTranslations("auth");
  const f = useServerForm({
    schema: signInSchema,
    action: signInAction,
    defaultValues: { email: "", password: "", next: next ?? "" },
  });

  return (
    <form action={f.formAction} onSubmit={f.onSubmit} noValidate className="flex flex-col gap-5">
      <ErrorSummary
        code={f.formError}
        extra={
          f.formError === "invalidCredentials" ? (
            <Link
              href="/entrar/codigo"
              className="font-bold text-brand-700 underline underline-offset-4"
            >
              {t("signIn.withCode")}
            </Link>
          ) : null
        }
      />
      <input type="hidden" {...f.form.register("next")} />
      <AuthField id="email" label={t("fields.email")} error={f.errorOf("email")}>
        {(a11y) => (
          <TextField
            {...a11y}
            {...f.form.register("email")}
            type="email"
            inputMode="email"
            autoComplete="username"
            autoCapitalize="none"
            spellCheck={false}
            invalid={Boolean(a11y["aria-invalid"])}
          />
        )}
      </AuthField>
      <div className="flex flex-col gap-1.5">
        <AuthField id="password" label={t("fields.password")} error={f.errorOf("password")}>
          {(a11y) => (
            <PasswordInput
              {...a11y}
              {...f.form.register("password")}
              autoComplete="current-password"
              invalid={Boolean(a11y["aria-invalid"])}
            />
          )}
        </AuthField>
        <Link
          href="/recuperar-senha"
          className="flex min-h-touch items-center self-start font-bold text-brand-700 underline underline-offset-4 hover:text-brand-900"
        >
          {t("signIn.forgot")}
        </Link>
      </div>
      <Turnstile siteKey={siteKey} nonce={nonce} resetKey={f.attempt} />
      <SubmitButton
        pending={f.pending}
        label={t("signIn.submit")}
        pendingLabel={t("signIn.submitting")}
      />
    </form>
  );
}
