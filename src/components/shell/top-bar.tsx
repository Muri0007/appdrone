"use client";

import { cn } from "cn";
import { CircleAlert, CircleCheck, CloudOff, RefreshCw } from "lucide-react";
import { useTranslations } from "next-intl";
import * as React from "react";
import { formatMoney } from "@/lib/format";
import { useShellStatus, type SaveState } from "./shell-status";

const saveStyles: Record<SaveState, { Icon: typeof CircleCheck; cls: string }> = {
  saved: { Icon: CircleCheck, cls: "text-ok" },
  saving: { Icon: RefreshCw, cls: "text-ink" },
  offline: { Icon: CloudOff, cls: "bg-confirm-soft border border-confirm text-ink px-2" },
  error: { Icon: CircleAlert, cls: "bg-alert-soft border border-alert text-alert px-2" },
};

export function SaveIndicator() {
  const t = useTranslations("shell");
  const { save } = useShellStatus();
  const { Icon, cls } = saveStyles[save];
  return (
    <p
      aria-live="polite"
      className={cn(
        "inline-flex min-h-8 items-center gap-1.5 rounded-app text-sm font-bold whitespace-nowrap",
        cls,
      )}
    >
      <Icon
        className={cn("size-4 shrink-0", save === "saving" && "motion-safe:animate-spin")}
        aria-hidden
      />
      {save === "offline" ? (
        <>
          <span className="sm:hidden">{t("offlineShort")}</span>
          <span className="max-sm:hidden">{t("offline")}</span>
        </>
      ) : (
        <span>{t(save)}</span>
      )}
    </p>
  );
}

/** Topo da casca: preço por hectare do serviço aberto, sempre visível (DESIGN §7), e estado de salvamento. */
export function TopBar({ orgName }: { orgName: string }) {
  const t = useTranslations("shell");
  const { job } = useShellStatus();
  // A altura do topo muda (duas linhas no celular, uma no computador): quem fica grudado logo abaixo (faixa de etapas) lê daqui.
  const ref = React.useRef<HTMLElement>(null);
  React.useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const root = document.documentElement;
    const observer = new ResizeObserver(() =>
      root.style.setProperty("--topbar-h", `${el.getBoundingClientRect().height}px`),
    );
    observer.observe(el);
    return () => {
      observer.disconnect();
      root.style.removeProperty("--topbar-h");
    };
  }, []);
  return (
    <header ref={ref} className="sticky top-0 z-30 border-b border-line bg-paper-2 px-4 md:px-8">
      <div className="mx-auto flex max-w-[640px] items-start gap-3 py-2.5 lg:mx-0 lg:max-w-[880px] lg:items-center lg:py-3">
        <div className="flex min-w-0 flex-1 flex-col lg:flex-row lg:items-baseline lg:gap-6">
          <p className="truncate font-bold text-ink">{job ? job.name : orgName}</p>
          <div aria-live="polite" aria-atomic="true">
            {job && job.pricePerHa !== null ? (
              <p className="font-display text-2xl leading-tight font-bold text-brand-900 tabular">
                <span className="sr-only">{t("pricePerHa")}: </span>
                {formatMoney(job.pricePerHa)}
                <span className="ml-1 font-sans text-base font-normal text-ink">{t("perHa")}</span>
              </p>
            ) : (
              <p className="text-sm text-ink">{t("noJob")}</p>
            )}
          </div>
        </div>
        <SaveIndicator />
      </div>
    </header>
  );
}
