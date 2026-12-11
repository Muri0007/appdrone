"use client";

import { useTranslations } from "next-intl";
import * as React from "react";
import { IDLE, type FormState } from "@/domain/form-state";
import type { AcceptErrorCode } from "@/domain/invitation";
import { acceptInvitationAction } from "@/server/actions/team";
import { FormAlert, SubmitButton } from "@/components/auth/form-parts";

export function AcceptInvitationForm({ token }: { token: string }) {
  const t = useTranslations("invite");
  const [state, action, pending] = React.useActionState(
    acceptInvitationAction,
    IDLE as FormState<AcceptErrorCode>,
  );
  return (
    <form action={action} className="flex flex-col gap-4">
      <FormAlert
        message={state.status === "error" && state.error ? t(`errors.${state.error}`) : undefined}
      />
      <input type="hidden" name="token" value={token} />
      <SubmitButton pending={pending} label={t("accept")} pendingLabel={t("accepting")} />
    </form>
  );
}
