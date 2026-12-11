"use client";

import { useTranslations } from "next-intl";
import * as React from "react";
import { codeSchema, emailOnlySchema } from "@/domain/auth";
import { IDLE } from "@/domain/form-state";
import { requestCodeAction, resendCodeAction, verifyCodeAction } from "@/server/actions/auth";
import { Button } from "@/components/ui/button";
import { TextField } from "@/components/ui/field";
import { AuthField, ErrorSummary, SubmitButton, SuccessNote, useServerForm } from "./form-parts";
import { Turnstile } from "./turnstile";
import { useCountdown } from "./use-countdown";

export function CodeRequestForm({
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
    schema: emailOnlySchema,
    action: requestCodeAction,
    defaultValues: { email: "" },
  });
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
      <Turnstile siteKey={siteKey} nonce={nonce} resetKey={f.attempt} />
      <SubmitButton pending={f.pending} label={t("code.send")} pendingLabel={t("code.sending")} />
    </form>
  );
}

export function CodeVerifyForm({ next }: { next?: string }) {
  const t = useTranslations("auth");
  const f = useServerForm({
    schema: codeSchema,
    action: verifyCodeAction,
    defaultValues: { code: "", next: next ?? "" },
  });
  return (
    <form action={f.formAction} onSubmit={f.onSubmit} noValidate className="flex flex-col gap-5">
      <ErrorSummary code={f.formError} />
      <input type="hidden" {...f.form.register("next")} />
      <AuthField id="code" label={t("fields.code")} help={t("code.help")} error={f.errorOf("code")}>
        {(a11y) => (
          <TextField
            {...a11y}
            {...f.form.register("code")}
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={9}
            invalid={Boolean(a11y["aria-invalid"])}
            className="[&_input]:text-2xl [&_input]:tracking-[0.4em] [&_input]:tabular"
          />
        )}
      </AuthField>
      <SubmitButton
        pending={f.pending}
        label={t("code.submit")}
        pendingLabel={t("code.submitting")}
      />
    </form>
  );
}

/** "Mandar outro código", liberado após 60 s. */
export function CodeResendForm({ siteKey, nonce }: { siteKey?: string; nonce?: string }) {
  const t = useTranslations("auth");
  const [state, action, pending] = React.useActionState(resendCodeAction, IDLE);
  const [sent, setSent] = React.useState(0);
  const left = useCountdown(60, sent);
  return (
    <form
      action={(data) => {
        action(data);
        setSent((n) => n + 1);
      }}
      className="flex flex-col gap-3"
    >
      {state.status === "success" ? <SuccessNote>{t("code.resent")}</SuccessNote> : null}
      {state.status === "error" ? <ErrorSummary code={state.error} /> : null}
      <Turnstile siteKey={siteKey} nonce={nonce} resetKey={sent} />
      {/* Enquanto conta, é texto comum em ink (botão desabilitado ficava apagado e difícil de ler no sol). */}
      {left > 0 ? (
        <p className="flex min-h-touch items-center text-ink">
          {t("code.resendIn", { seconds: left })}
        </p>
      ) : (
        <Button type="submit" variant="quiet" disabled={pending} className="self-start px-0">
          {t("code.resend")}
        </Button>
      )}
    </form>
  );
}
