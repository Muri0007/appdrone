"use client";

import { cn } from "cn";
import { CircleAlert, CircleCheck, CloudOff, CloudUpload, RefreshCw } from "lucide-react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";

export type SyncView = {
  state: "idle" | "sending" | "signed-out" | "error";
  pending: number;
  /** Conflitos e recusas esperando a pessoa. */
  needsYou: number;
  sent: number;
  total: number;
  online: boolean;
};

function describe(v: SyncView) {
  if (v.needsYou > 0) return { key: "needsYou", tone: "alert", Icon: CircleAlert } as const;
  if (v.state === "signed-out")
    return { key: "signedOut", tone: "alert", Icon: CircleAlert } as const;
  if (!v.online) {
    const key = v.pending > 0 ? "offlinePending" : "offline";
    return { key, tone: "confirm", Icon: CloudOff } as const;
  }
  if (v.state === "sending") return { key: "sending", tone: "plain", Icon: RefreshCw } as const;
  if (v.state === "error") return { key: "error", tone: "alert", Icon: CircleAlert } as const;
  if (v.pending > 0) return { key: "pending", tone: "confirm", Icon: CloudUpload } as const;
  return { key: "allSent", tone: "ok", Icon: CircleCheck } as const;
}

const tones = {
  ok: "border-line text-ok",
  plain: "border-line text-ink",
  confirm: "border-confirm bg-confirm-soft text-ink",
  alert: "border-alert bg-alert-soft text-alert",
};

/** Estado de envio, sempre visível no modo campo: cor, ícone e frase (nunca só a cor). */
export function SyncChipView({ view, onSend }: { view: SyncView; onSend: () => void }) {
  const t = useTranslations("campo.sync");
  const { key, tone, Icon } = describe(view);
  const count = key === "needsYou" ? view.needsYou : view.pending;
  const current = Math.min(view.sent + 1, view.total);
  const canSend = view.online && view.pending > view.needsYou && view.state !== "sending";
  return (
    <div
      className={cn(
        "flex min-h-14 flex-wrap items-center gap-x-3 gap-y-2 rounded-app border-2 px-3 py-2 text-base font-bold",
        tones[tone],
      )}
    >
      <p role="status" className="flex min-w-0 flex-1 items-center gap-2">
        <Icon
          className={cn("size-5 shrink-0", key === "sending" && "motion-safe:animate-spin")}
          aria-hidden
        />
        {t(key, { count, current, total: view.total })}
      </p>
      {canSend ? (
        <Button type="button" variant="secondary" className="min-h-14" onClick={onSend}>
          {t("sendNow")}
        </Button>
      ) : null}
    </div>
  );
}
