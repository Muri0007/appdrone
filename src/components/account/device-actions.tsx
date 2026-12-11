"use client";

import { useTranslations } from "next-intl";
import * as React from "react";
import { toast } from "sonner";
import { revokeSessionAction, signOutOtherDevicesAction } from "@/server/actions/account";
import { Button } from "@/components/ui/button";

/** "Sair" de outro aparelho. */
export function RevokeDeviceButton({ id, name }: { id: string; name: string }) {
  const t = useTranslations("account.devices");
  const [pending, startTransition] = React.useTransition();
  return (
    <Button
      type="button"
      variant="secondary"
      disabled={pending}
      aria-label={t("signOutNamed", { name })}
      onClick={() =>
        startTransition(async () => {
          const { ok } = await revokeSessionAction(id);
          if (ok) toast.success(t("signedOutOne"));
          else toast.error(t("failed"));
        })
      }
    >
      {t("signOutOne")}
    </Button>
  );
}

/** "Sair de todos os outros". */
export function SignOutOthersButton() {
  const t = useTranslations("account.devices");
  const [pending, startTransition] = React.useTransition();
  return (
    <Button
      type="button"
      variant="secondary"
      disabled={pending}
      className="w-full md:w-auto"
      onClick={() =>
        startTransition(async () => {
          const { ok } = await signOutOtherDevicesAction();
          if (ok) toast.success(t("signedOutOthers"));
          else toast.error(t("failed"));
        })
      }
    >
      {t("signOutOthers")}
    </Button>
  );
}
