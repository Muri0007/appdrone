"use client";

import { useTranslations } from "next-intl";
import { changeEmailSchema, type AccountErrorCode } from "@/domain/account";
import { changeEmailAction } from "@/server/actions/account";
import { FormAlert, SubmitButton, SuccessNote, useServerForm } from "@/components/auth/form-parts";
import { FieldWithHelp, TextField } from "@/components/ui/field";
import { useAccountError } from "./account-form";

export function ChangeEmailForm() {
  const t = useTranslations("account.email");
  const err = useAccountError();
  const f = useServerForm<typeof changeEmailSchema, AccountErrorCode>({
    schema: changeEmailSchema,
    action: changeEmailAction,
    defaultValues: { email: "" },
  });
  if (f.state.status === "success") {
    return <SuccessNote>{t("sent", { email: f.state.values?.email ?? "" })}</SuccessNote>;
  }
  return (
    <form action={f.formAction} onSubmit={f.onSubmit} noValidate className="flex flex-col gap-5">
      <FormAlert message={err(f.formError)} />
      <FieldWithHelp id="new-email" label={t("new")} error={err(f.errorOf("email"))}>
        {(a11y) => (
          <TextField
            {...a11y}
            {...f.form.register("email")}
            type="email"
            inputMode="email"
            autoComplete="email"
            autoCapitalize="none"
            spellCheck={false}
          />
        )}
      </FieldWithHelp>
      <SubmitButton pending={f.pending} label={t("submit")} pendingLabel={t("submitting")} />
    </form>
  );
}
