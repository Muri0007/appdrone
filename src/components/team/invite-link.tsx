"use client";

import { Copy } from "lucide-react";
import { useTranslations } from "next-intl";
import * as React from "react";
import { toast } from "sonner";
import { SuccessNote } from "@/components/auth/form-parts";
import { Button } from "@/components/ui/button";
import { Notice } from "@/components/ui/notice";

/** Convite criado: o link (só aparece agora) + copiar. Diz com clareza se o e-mail saiu ou não. */
export function InviteLink({ email, link, mail }: { email: string; link: string; mail: string }) {
  const t = useTranslations("team.created");
  const inputRef = React.useRef<HTMLInputElement>(null);

  async function copy() {
    try {
      await navigator.clipboard.writeText(link);
      toast.success(t("copied"));
    } catch {
      inputRef.current?.select();
      toast.error(t("copyFailed"));
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <SuccessNote>{t("forEmail", { email })}</SuccessNote>
      <Notice tone="confirm">
        {t(mail === "sent" ? "sent" : mail === "failed" ? "failed" : "off")}
      </Notice>
      <div className="flex flex-col gap-1.5">
        <label htmlFor="invite-link" className="font-bold text-ink">
          {t("linkLabel")}
        </label>
        <input
          ref={inputRef}
          id="invite-link"
          readOnly
          value={link}
          onFocus={(e) => e.currentTarget.select()}
          aria-describedby="invite-link-help"
          className="min-h-touch w-full rounded-app border-2 border-line-strong bg-paper-2 px-3 text-base break-all text-ink"
        />
        <p id="invite-link-help" className="text-sm text-ink">
          {t("onlyNow")}
        </p>
      </div>
      <Button type="button" variant="primary" className="w-full" onClick={() => void copy()}>
        <Copy aria-hidden />
        {t("copy")}
      </Button>
    </div>
  );
}
