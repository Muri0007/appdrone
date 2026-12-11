"use client";

import { useTranslations } from "next-intl";
import * as React from "react";
import { emailOnlySchema, newPasswordSchema } from "@/domain/auth";
import { IDLE } from "@/domain/form-state";
import {
  confirmLinkAction,
  forgotPasswordAction,
  resendLinkAction,
  resendSignupAction,
  updatePasswordAction,
} from "@/server/actions/auth";
import { Button } from "@/components/ui/button";
import { TextField } from "@/components/ui/field";
import {
  AuthField,
  ErrorSummary,
  PasswordInput,
  SubmitButton,
  SuccessNote,
  useServerForm,
} from "./form-parts";
import { PasswordRules } from "./password-rules";
import { Turnstile } from "./turnstile";
import { useCountdown } from "./use-countdown";

/** "Mandar de novo" na tela Confira seu e-mail (liberado após 60 s). */
export function ResendSignupForm({ siteKey, nonce }: { siteKey?: string; nonce?: string }) {
  const t = useTranslations("auth.checkEmail");
  const [state, action, pending] = React.useActionState(resendSignupAction, IDLE);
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
      {state.status === "success" ? <SuccessNote>{t("resent")}</SuccessNote> : null}
      {state.status === "error" ? <ErrorSummary code={state.error} /> : null}
      <Turnstile siteKey={siteKey} nonce={nonce} resetKey={sent} />
      {/* Enquanto conta, é texto comum em ink (botão desabilitado ficava apagado e difícil de ler no sol). */}
      {left > 0 && !pending ? (
        <p className="flex min-h-touch items-center text-ink">{t("resendIn", { seconds: left })}</p>
      ) : (
        <Button type="submit" variant="secondary" disabled={pending} className="w-full">
          {pending ? t("resending") : t("resend")}
        </Button>
      )}
    </form>
  );
}

/** Recuperar senha: a resposta é sempre a mesma, exista conta ou não. */
export function ForgotPasswordForm({ siteKey, nonce }: { siteKey?: string; nonce?: string }) {
  const t = useTranslations("auth");
  const f = useServerForm({
    schema: emailOnlySchema,
    action: forgotPasswordAction,
    defaultValues: { email: "" },
  });
  if (f.state.status === "success") {
    return <SuccessNote>{t("forgot.sent", { email: f.state.values?.email ?? "" })}</SuccessNote>;
  }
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
      <Turnstile siteKey={siteKey} nonce={nonce} resetKey={f.attempt} />
      <SubmitButton
        pending={f.pending}
        label={t("forgot.submit")}
        pendingLabel={t("forgot.submitting")}
      />
    </form>
  );
}

/** Link vencido: pede outro link do mesmo tipo. */
export function ExpiredLinkForm({
  tipo,
  siteKey,
  nonce,
}: {
  tipo: string;
  siteKey?: string;
  nonce?: string;
}) {
  const t = useTranslations("auth");
  const f = useServerForm({
    schema: emailOnlySchema,
    action: resendLinkAction,
    defaultValues: { email: "" },
  });
  if (f.state.status === "success") {
    return <SuccessNote>{t("expired.sent", { email: f.state.values?.email ?? "" })}</SuccessNote>;
  }
  return (
    <form action={f.formAction} onSubmit={f.onSubmit} noValidate className="flex flex-col gap-5">
      <ErrorSummary code={f.formError} />
      <input type="hidden" name="tipo" value={tipo} />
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
      <SubmitButton
        pending={f.pending}
        label={t("expired.submit")}
        pendingLabel={t("expired.submitting")}
      />
    </form>
  );
}

/** Senha nova (depois do link de recuperação). */
export function NewPasswordForm({ email }: { email: string }) {
  const t = useTranslations("auth");
  const f = useServerForm({
    schema: newPasswordSchema,
    action: updatePasswordAction,
    defaultValues: { password: "", email },
  });
  const password = f.form.watch("password") ?? "";
  return (
    <form action={f.formAction} onSubmit={f.onSubmit} noValidate className="flex flex-col gap-5">
      <ErrorSummary code={f.formError} />
      <input type="hidden" {...f.form.register("email")} />
      {/* Ajuda o gerenciador de senhas a salvar a senha nova na conta certa. */}
      <input type="email" name="username" autoComplete="username" value={email} readOnly hidden />
      <AuthField id="password" label={t("fields.newPassword")} error={f.errorOf("password")}>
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
      <SubmitButton
        pending={f.pending}
        label={t("newPassword.submit")}
        pendingLabel={t("newPassword.submitting")}
      />
    </form>
  );
}

/** Botão que confirma o link do e-mail (POST, para robôs de e-mail não gastarem o token). */
export function ConfirmLinkForm({
  tokenHash,
  type,
  fluxo,
  next,
  label,
}: {
  tokenHash: string;
  type: string;
  fluxo: string;
  next?: string;
  label: string;
}) {
  const t = useTranslations("auth.confirm");
  const [, action, pending] = React.useActionState(confirmLinkAction, IDLE);
  return (
    <form action={action} className="flex flex-col gap-5">
      <input type="hidden" name="token_hash" value={tokenHash} />
      <input type="hidden" name="type" value={type} />
      <input type="hidden" name="fluxo" value={fluxo} />
      {next ? <input type="hidden" name="next" value={next} /> : null}
      <SubmitButton pending={pending} label={label} pendingLabel={t("submitting")} />
    </form>
  );
}
