"use client";

import { ArrowRight, RefreshCw } from "lucide-react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import * as React from "react";
import { toast } from "sonner";
import { newQuoteVersionAction, startQuoteAction } from "@/server/actions/quotes";
import { Button } from "@/components/ui/button";

type Props =
  | {
      mode: "start";
      jobId: string;
      before?: () => Promise<unknown>;
      variant?: "primary" | "secondary";
      size?: "default" | "field";
    }
  | {
      mode: "newVersion";
      jobId: string;
      quoteId: string;
      variant?: "primary" | "secondary";
      size?: "default" | "field";
    };

/**
 * "Fazer proposta" (abre o rascunho do serviço, ou o que já existe) e "Nova versão" (rascunho novo com as escolhas da
 * proposta anterior). Nada é emitido aqui: só se chega ao editor.
 */
export function StartQuoteButton(props: Props) {
  const t = useTranslations("quotes.list");
  const te = useTranslations("quotes.errors");
  const router = useRouter();
  const [busy, setBusy] = React.useState(false);

  async function go() {
    setBusy(true);
    try {
      if (props.mode === "start" && props.before) await props.before();
      const res =
        props.mode === "start"
          ? await startQuoteAction({ id: props.jobId })
          : await newQuoteVersionAction({ id: props.quoteId });
      if (res.status === "success") {
        router.push(`/servicos/${props.jobId}/propostas/${res.quoteId}`);
        return;
      }
      toast.error(te(res.error));
    } catch {
      toast.error(te("generic"));
    }
    setBusy(false);
  }

  const label = props.mode === "start" ? t("make") : t("newVersion");
  return (
    <Button
      variant={props.variant ?? "primary"}
      size={props.size ?? "default"}
      disabled={busy}
      onClick={() => void go()}
    >
      {busy ? <RefreshCw className="motion-safe:animate-spin" aria-hidden /> : null}
      {busy ? t("opening") : label}
      {busy || props.mode !== "start" ? null : <ArrowRight aria-hidden />}
    </Button>
  );
}
