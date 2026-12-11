"use client";

import { useTranslations } from "next-intl";
import * as React from "react";
import {
  reauthCodeRequestSchema,
  reauthCodeSchema,
  reauthPasswordSchema,
  type AccountErrorCode,
} from "@/domain/account";
import {
  reauthCodeRequestAction,
  reauthCodeVerifyAction,
  reauthPasswordAction,
} from "@/server/actions/account";
import {
  FormAlert,
  PasswordInput,
  SubmitButton,
  useServerForm,
} from "@/components/auth/form-parts";
import { Turnstile } from "@/components/auth/turnstile";
import { Button } from "@/components/ui/button";
import { FieldWithHelp, TextField } from "@/components/ui/field";
import { useAccountError } from "./account-form";

export type CaptchaProps = { siteKey?: string; nonce?: string };

function PasswordStep({ siteKey, nonce }: CaptchaProps) {
  const t = useTranslations("account.reauth");
  const err = useAccountError();
  const f = useServerForm<typeof reauthPasswordSchema, AccountErrorCode>({
    schema: reauthPasswordSchema,
    action: reauthPasswordAction,
    defaultValues: { password: "" },
  });
  return (
    <form action={f.formAction} onSubmit={f.onSubmit} noValidate className="flex flex-col gap-4">
      <FormAlert message={err(f.formError)} />
      <FieldWithHelp id="reauth-password" label={t("password")} error={err(f.errorOf("password"))}>
        {(a11y) => (
          <PasswordInput
            {...a11y}
            {...f.form.register("password")}
            autoComplete="current-password"
            invalid={Boolean(a11y["aria-invalid"])}
          />
        )}
      </FieldWithHelp>
      <Turnstile siteKey={siteKey} nonce={nonce} resetKey={f.attempt} />
      <SubmitButton pending={f.pending} label={t("submit")} pendingLabel={t("submitting")} />
    </form>
  );
}

/** Código no e-mail: pedir (com anti-robô) e depois digitar. "Mandar outro código" fica embaixo. */
function CodeSteps({ siteKey, nonce, maskedEmail }: CaptchaProps & { maskedEmail: string }) {
  const t = useTranslations("account.reauth");
  const err = useAccountError();
  const f = useServerForm<typeof reauthCodeRequestSchema, AccountErrorCode>({
    schema: reauthCodeRequestSchema,
    action: reauthCodeRequestAction,
    defaultValues: {},
  });
  const sent = f.state.status === "success";
  return (
    <>
      <p className="text-ink">
        {sent ? t("codeSent", { email: maskedEmail }) : t("codeText", { email: maskedEmail })}
      </p>
      {sent ? <CodeVerifyStep /> : null}
      <form action={f.formAction} onSubmit={f.onSubmit} noValidate className="flex flex-col gap-4">
        <FormAlert message={err(f.formError)} />
        <Turnstile siteKey={siteKey} nonce={nonce} resetKey={f.attempt} />
        <SubmitButton
          pending={f.pending}
          label={sent ? t("resendCode") : t("sendCode")}
          pendingLabel={t("sendingCode")}
          variant={sent ? "secondary" : "primary"}
        />
      </form>
    </>
  );
}

function CodeVerifyStep() {
  const t = useTranslations("account.reauth");
  const err = useAccountError();
  const f = useServerForm<typeof reauthCodeSchema, AccountErrorCode>({
    schema: reauthCodeSchema,
    action: reauthCodeVerifyAction,
    defaultValues: { code: "" },
  });
  return (
    <form action={f.formAction} onSubmit={f.onSubmit} noValidate className="flex flex-col gap-4">
      <FormAlert message={err(f.formError)} />
      <FieldWithHelp
        id="reauth-code"
        label={t("code")}
        help={t("codeHelp")}
        error={err(f.errorOf("code"))}
      >
        {(a11y) => (
          <TextField
            {...a11y}
            {...f.form.register("code")}
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={9}
            className="[&_input]:text-2xl [&_input]:tracking-[0.4em] [&_input]:tabular"
          />
        )}
      </FieldWithHelp>
      <SubmitButton pending={f.pending} label={t("submitCode")} pendingLabel={t("submitting")} />
    </form>
  );
}

/**
 * "Confirme que é você" (ADR-0016 §9): senha atual, ou um código no e-mail para quem entrou com Google ou não
 * lembra a senha. Deu certo, a página se atualiza e mostra a ação que a pessoa pediu.
 */
export function ReauthPanel({
  siteKey,
  nonce,
  maskedEmail,
}: CaptchaProps & { maskedEmail: string }) {
  const t = useTranslations("account.reauth");
  const [mode, setMode] = React.useState<"password" | "code">("password");
  return (
    <div className="flex flex-col gap-4">
      {mode === "password" ? (
        <>
          <p className="text-ink">{t("text")}</p>
          <PasswordStep siteKey={siteKey} nonce={nonce} />
        </>
      ) : (
        <CodeSteps siteKey={siteKey} nonce={nonce} maskedEmail={maskedEmail} />
      )}
      <Button
        type="button"
        variant="quiet"
        className="self-start"
        onClick={() => setMode(mode === "password" ? "code" : "password")}
      >
        {mode === "password" ? t("useCode") : t("usePassword")}
      </Button>
    </div>
  );
}
