"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";
import * as React from "react";
import { SuccessNote } from "@/components/auth/form-parts";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { ReauthPanel, type CaptchaProps } from "./reauth-panel";

type Go = { href: string; label: string; download?: boolean };

/**
 * Ação sensível (trocar e-mail ou senha, baixar dados, excluir conta). Sem login nos últimos 10 minutos, o botão
 * abre "Confirme que é você"; confirmado, a página se atualiza e o mesmo diálogo mostra a ação.
 * Ações que são só um endereço (`go`) viram link direto quando já está confirmado.
 */
export function SensitiveDialog({
  locked,
  label,
  title,
  description,
  variant = "secondary",
  captcha,
  maskedEmail,
  go,
  children,
}: {
  locked: boolean;
  label: string;
  title: string;
  description?: string;
  variant?: "secondary" | "danger";
  captcha: CaptchaProps;
  maskedEmail: string;
  go?: Go;
  children?: React.ReactNode;
}) {
  const t = useTranslations("account.reauth");
  const [open, setOpen] = React.useState(false);
  const trigger =
    !locked && go ? (
      <GoLink go={go} label={label} variant={variant} className="w-full md:w-auto" />
    ) : (
      <DialogTrigger asChild>
        <Button type="button" variant={variant} className="w-full md:w-auto">
          {label}
        </Button>
      </DialogTrigger>
    );
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      {trigger}
      {locked ? (
        <DialogContent title={t("title")}>
          <ReauthPanel {...captcha} maskedEmail={maskedEmail} />
        </DialogContent>
      ) : (
        <DialogContent title={title} description={description}>
          {go ? (
            <div className="flex flex-col gap-4">
              <SuccessNote>{t("done")}</SuccessNote>
              <GoLink go={go} label={go.label} variant="primary" onClick={() => setOpen(false)} />
            </div>
          ) : (
            children
          )}
        </DialogContent>
      )}
    </Dialog>
  );
}

/** Link com cara de botão. Download é `<a>` comum: a resposta é um arquivo (ou volta para a tela com um aviso). */
function GoLink({
  go,
  label,
  variant,
  className,
  onClick,
}: {
  go: Go;
  label: string;
  variant: "primary" | "secondary" | "danger";
  className?: string;
  onClick?: () => void;
}) {
  return (
    <Button asChild variant={variant} className={className}>
      {go.download ? (
        <a href={go.href} onClick={onClick}>
          {label}
        </a>
      ) : (
        <Link href={go.href} onClick={onClick}>
          {label}
        </Link>
      )}
    </Button>
  );
}
