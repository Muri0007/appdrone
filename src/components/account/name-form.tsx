"use client";

import { useTranslations } from "next-intl";
import { useWatch } from "react-hook-form";
import { nameSchema, type AccountErrorCode } from "@/domain/account";
import { updateNameAction } from "@/server/actions/account";
import { FormAlert, SubmitButton, SuccessNote, useServerForm } from "@/components/auth/form-parts";
import { FieldWithHelp, TextField } from "@/components/ui/field";
import { useAccountError } from "./account-form";

/** Nome que a equipe vê. */
export function NameForm({ fullName }: { fullName: string }) {
  const t = useTranslations("account.profile");
  const err = useAccountError();
  const f = useServerForm<typeof nameSchema, AccountErrorCode>({
    schema: nameSchema,
    action: updateNameAction,
    defaultValues: { fullName },
  });
  const current = useWatch({ control: f.form.control, name: "fullName" });
  // "Nome salvo" some assim que a pessoa muda o nome de novo.
  const saved = f.state.status === "success" && f.state.values?.fullName === current;
  return (
    <form action={f.formAction} onSubmit={f.onSubmit} noValidate className="flex flex-col gap-4">
      <FormAlert message={err(f.formError)} />
      <FieldWithHelp
        id="fullName"
        label={t("name")}
        help={t("nameHelp")}
        error={err(f.errorOf("fullName"))}
      >
        {(a11y) => (
          <TextField
            {...a11y}
            {...f.form.register("fullName")}
            autoComplete="name"
            maxLength={120}
          />
        )}
      </FieldWithHelp>
      {saved ? <SuccessNote>{t("saved")}</SuccessNote> : null}
      <div>
        <SubmitButton
          pending={f.pending}
          label={t("save")}
          pendingLabel={t("saving")}
          variant="secondary"
          className="md:w-auto"
        />
      </div>
    </form>
  );
}
