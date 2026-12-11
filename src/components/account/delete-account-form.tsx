"use client";

import { LoaderCircle } from "lucide-react";
import { useTranslations } from "next-intl";
import { deleteAccountSchema, type AccountErrorCode } from "@/domain/account";
import { deleteAccountAction } from "@/server/actions/account";
import { FormAlert, useServerForm } from "@/components/auth/form-parts";
import { Button } from "@/components/ui/button";
import { FieldWithHelp, TextField } from "@/components/ui/field";
import { useAccountError } from "./account-form";

/** Confirmação digitando o e-mail da conta; o botão é vermelho e diz exatamente o que faz. */
export function DeleteAccountForm({ email }: { email: string }) {
  const t = useTranslations("account.delete");
  const err = useAccountError();
  const f = useServerForm<typeof deleteAccountSchema, AccountErrorCode>({
    schema: deleteAccountSchema,
    action: deleteAccountAction,
    defaultValues: { confirmEmail: "" },
  });
  const values = f.state.status === "error" ? f.state.values : undefined;
  return (
    <form action={f.formAction} onSubmit={f.onSubmit} noValidate className="flex flex-col gap-5">
      <FormAlert message={err(f.formError, values)} />
      <FieldWithHelp
        id="confirm-email"
        label={t("confirmLabel", { email })}
        error={err(f.errorOf("confirmEmail"))}
      >
        {(a11y) => (
          <TextField
            {...a11y}
            {...f.form.register("confirmEmail")}
            type="email"
            inputMode="email"
            autoComplete="off"
            autoCapitalize="none"
            spellCheck={false}
          />
        )}
      </FieldWithHelp>
      <Button type="submit" variant="danger" disabled={f.pending} aria-disabled={f.pending}>
        {f.pending ? (
          <>
            <LoaderCircle className="motion-safe:animate-spin" aria-hidden />
            {t("submitting")}
          </>
        ) : (
          t("submit")
        )}
      </Button>
    </form>
  );
}
