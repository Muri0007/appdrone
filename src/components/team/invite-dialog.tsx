"use client";

import { UserPlus } from "lucide-react";
import { useTranslations } from "next-intl";
import * as React from "react";
import { INVITE_ROLES, inviteSchema, type InviteErrorCode } from "@/domain/invitation";
import { createInvitationAction } from "@/server/actions/team";
import { FormAlert, SubmitButton, useServerForm } from "@/components/auth/form-parts";
import { Button } from "@/components/ui/button";
import { ChoiceRow } from "@/components/ui/choice-row";
import { Dialog, DialogClose, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { FieldWithHelp, TextField } from "@/components/ui/field";
import { InviteLink } from "./invite-link";

function InviteForm() {
  const t = useTranslations("team");
  const f = useServerForm<typeof inviteSchema, InviteErrorCode>({
    schema: inviteSchema,
    action: createInvitationAction,
    defaultValues: { email: "", role: "member" },
  });
  const err = (code?: InviteErrorCode) => (code ? t(`errors.${code}`) : undefined);
  const roleError = f.errorOf("role");

  if (f.state.status === "success" && f.state.values) {
    const { email = "", link = "", mail = "off" } = f.state.values;
    return (
      <div className="flex flex-col gap-4">
        <InviteLink email={email} link={link} mail={mail} />
        <DialogClose asChild>
          <Button type="button" variant="secondary" className="w-full">
            {t("created.done")}
          </Button>
        </DialogClose>
      </div>
    );
  }

  return (
    <form action={f.formAction} onSubmit={f.onSubmit} noValidate className="flex flex-col gap-5">
      <FormAlert message={err(f.formError)} />
      <FieldWithHelp id="invite-email" label={t("form.email")} error={err(f.errorOf("email"))}>
        {(a11y) => (
          <TextField
            {...a11y}
            {...f.form.register("email")}
            type="email"
            inputMode="email"
            autoComplete="off"
            autoCapitalize="none"
            spellCheck={false}
          />
        )}
      </FieldWithHelp>
      <fieldset
        aria-describedby={roleError ? "invite-role-error" : undefined}
        className="flex flex-col gap-3"
      >
        <legend className="mb-3 font-bold text-ink">{t("form.role")}</legend>
        {INVITE_ROLES.map((role) => (
          <ChoiceRow
            key={role}
            type="radio"
            value={role}
            {...f.form.register("role")}
            invalid={Boolean(roleError)}
            title={t(`roles.${role}`)}
            help={t(`form.${role}Help`)}
          />
        ))}
        {roleError ? (
          <p id="invite-role-error" role="alert" className="text-sm font-bold text-alert">
            {err(roleError)}
          </p>
        ) : null}
      </fieldset>
      <SubmitButton
        pending={f.pending}
        label={t("form.submit")}
        pendingLabel={t("form.submitting")}
      />
    </form>
  );
}

/** "Convidar pessoa": ação principal da tela Equipe. O formulário abre por cima (embaixo, no celular). */
export function InviteDialog() {
  const t = useTranslations("team");
  // Formulário novo a cada abertura (depois de um convite criado, o próximo começa vazio).
  const [round, setRound] = React.useState(0);
  return (
    <Dialog onOpenChange={(open) => (open ? setRound((r) => r + 1) : undefined)}>
      <DialogTrigger asChild>
        <Button type="button" variant="primary" className="w-full md:w-auto">
          <UserPlus aria-hidden />
          {t("invite")}
        </Button>
      </DialogTrigger>
      <DialogContent title={t("form.title")} description={t("form.intro")}>
        <InviteForm key={round} />
      </DialogContent>
    </Dialog>
  );
}
