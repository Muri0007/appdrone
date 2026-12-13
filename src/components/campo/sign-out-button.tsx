"use client";

import { useTranslations } from "next-intl";
import * as React from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { clearFieldDevice, pendingOnDevice } from "@/lib/campo/device";

/** "Sair" de dentro de um `<form action={signOutAction}>`: nunca apaga lançamento não enviado sem a pessoa confirmar. */
export function SignOutButton({
  children,
  ...props
}: Omit<React.ComponentProps<typeof Button>, "type" | "onClick">) {
  const t = useTranslations("campo.signOut");
  const button = React.useRef<HTMLButtonElement>(null);
  const [pending, setPending] = React.useState(0);

  async function leave() {
    const form = button.current?.form;
    // Falha ao limpar o aparelho não pode impedir a pessoa de sair.
    await clearFieldDevice().catch(() => {});
    form?.requestSubmit();
  }

  async function ask() {
    const count = await pendingOnDevice().catch(() => 0);
    if (count > 0) setPending(count);
    else await leave();
  }

  return (
    <>
      <Button {...props} ref={button} type="button" onClick={() => void ask()}>
        {children}
      </Button>
      <Dialog open={pending > 0} onOpenChange={(open) => !open && setPending(0)}>
        <DialogContent title={t("title")} description={t("warning", { count: pending })}>
          <div className="flex flex-col gap-3">
            <Button type="button" onClick={() => setPending(0)}>
              {t("stay")}
            </Button>
            <Button
              type="button"
              variant="secondary"
              onClick={() => {
                setPending(0);
                void leave();
              }}
            >
              {t("discard")}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
