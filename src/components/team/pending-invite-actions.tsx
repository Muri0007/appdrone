"use client";

import { useTranslations } from "next-intl";
import * as React from "react";
import { toast } from "sonner";
import type { FormState } from "@/domain/form-state";
import type { InviteErrorCode } from "@/domain/invitation";
import { renewInvitationAction, revokeInvitationAction } from "@/server/actions/team";
import { FormAlert } from "@/components/auth/form-parts";
import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent } from "@/components/ui/dialog";
import { InviteLink } from "./invite-link";

/** Ações de um convite pendente: link novo (o antigo para de valer) e cancelar (com confirmação). */
export function PendingInviteActions({ id, email }: { id: string; email: string }) {
  const t = useTranslations("team");
  const [pending, startTransition] = React.useTransition();
  const [renewed, setRenewed] = React.useState<FormState<InviteErrorCode> | null>(null);
  const [confirmOpen, setConfirmOpen] = React.useState(false);

  function renew() {
    startTransition(async () => setRenewed(await renewInvitationAction(id)));
  }
  function revoke() {
    startTransition(async () => {
      const { ok } = await revokeInvitationAction(id);
      setConfirmOpen(false);
      if (ok) toast.success(t("revoked"));
      else toast.error(t("revokeFailed"));
    });
  }

  return (
    <div className="flex flex-wrap gap-3">
      <Button
        type="button"
        variant="secondary"
        disabled={pending}
        onClick={renew}
        aria-describedby={`renew-help-${id}`}
      >
        {t("newLink")}
      </Button>
      <span id={`renew-help-${id}`} className="sr-only">
        {t("newLinkHelp")}
      </span>
      <Button
        type="button"
        variant="secondary"
        disabled={pending}
        onClick={() => setConfirmOpen(true)}
      >
        {t("revoke")}
      </Button>

      <Dialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <DialogContent title={t("revokeTitle", { email })} description={t("revokeText")}>
          <div className="flex flex-col gap-3 md:flex-row-reverse">
            <Button type="button" variant="danger" disabled={pending} onClick={revoke}>
              {t("revokeConfirm")}
            </Button>
            <DialogClose asChild>
              <Button type="button" variant="secondary">
                {t("keep")}
              </Button>
            </DialogClose>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog
        open={renewed !== null}
        onOpenChange={(open) => (open ? undefined : setRenewed(null))}
      >
        <DialogContent title={t("created.title")}>
          {renewed?.status === "success" && renewed.values ? (
            <div className="flex flex-col gap-4">
              <InviteLink
                email={renewed.values.email ?? email}
                link={renewed.values.link ?? ""}
                mail={renewed.values.mail ?? "off"}
              />
              <DialogClose asChild>
                <Button type="button" variant="secondary" className="w-full">
                  {t("created.done")}
                </Button>
              </DialogClose>
            </div>
          ) : (
            <FormAlert
              message={
                renewed?.status === "error" && renewed.error
                  ? t(`errors.${renewed.error}`)
                  : undefined
              }
            />
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
