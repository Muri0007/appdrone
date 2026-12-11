"use client";

import { cn } from "cn";
import { CircleAlert, RefreshCw } from "lucide-react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import * as React from "react";
import {
  CALC_ERROR_CODES,
  type CalcErrorCode,
  type FieldMeta,
  type Unit,
} from "@/domain/calc/fields";
import { isOwnErrorCode } from "@/domain/cadastros/errors";
import { formatNumber } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent } from "@/components/ui/dialog";

/** Como o campo mostra a unidade: "R$" e "%" ficam dentro do campo; as outras, no rótulo. */
export function unitAffix(unit: Unit | undefined) {
  if (!unit) return {};
  if (unit.startsWith("brl")) return { prefix: "R$", minDecimals: 2, labelUnit: unit !== "brl" };
  if (unit === "percent") return { suffix: "%", percent: true, labelUnit: false };
  if (unit === "percentPerYear") return { suffix: "% ao ano", percent: true, labelUnit: false };
  return { labelUnit: true };
}

/** Texto do erro de um campo, a partir do código que o schema devolve. */
export function useFieldError() {
  const own = useTranslations("cadastros.errors");
  const calc = useTranslations("calcErrors");
  const units = useTranslations("calcUnits");
  return (code: string | undefined, meta?: FieldMeta): string | undefined => {
    if (!code) return undefined;
    if (isOwnErrorCode(code)) return own(code);
    if (code === "tooLarge") {
      const percent = meta?.unit === "percent" || meta?.unit === "percentPerYear";
      const max = meta?.max === undefined ? "" : formatNumber(percent ? meta.max * 100 : meta.max);
      const unit =
        meta?.unit && meta.unit !== "brl" && !meta.unit.startsWith("brl")
          ? ` ${units(meta.unit as Exclude<Unit, "brlPerTyped" | "typed" | "typedPerHa">)}`
          : percent
            ? "%"
            : "";
      return calc("tooLarge", { max: `${max}${unit}`.trim() });
    }
    if ((CALC_ERROR_CODES as readonly string[]).includes(code)) {
      return calc(code as Exclude<CalcErrorCode, "tooLarge">);
    }
    return own("generic");
  };
}

/** Resumo dos erros no topo do formulário: recebe o foco ao salvar com erro e liga cada item ao campo. */
export function ErrorSummary({
  items,
}: {
  items: { id: string; label: string; message: string }[];
}) {
  const t = useTranslations("cadastros.form");
  const ref = React.useRef<HTMLDivElement>(null);
  React.useEffect(() => {
    ref.current?.focus();
  }, []);
  if (items.length === 0) return null;
  return (
    <div
      ref={ref}
      tabIndex={-1}
      role="alert"
      className="mb-6 rounded-app border-2 border-alert bg-alert-soft p-4 outline-none"
    >
      <h2 className="flex items-center gap-2 text-lg text-alert">
        <CircleAlert className="size-5 shrink-0" aria-hidden />
        {t("errorSummary", { count: items.length })}
      </h2>
      <ul className="mt-2 flex flex-col">
        {items.map((it) => (
          <li key={it.id}>
            <a
              href={`#${it.id}`}
              className="inline-flex min-h-touch items-center text-ink underline underline-offset-4"
            >
              <span>
                <strong>{it.label}:</strong> {it.message}
              </span>
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}

/**
 * Barra de baixo: no celular mostra o resultado da conta (toque abre a conta inteira); quando há mudança, mostra o
 * botão Salvar. Fica acima da barra de navegação do celular.
 */
export function SaveBar({
  dirtyCount,
  saving,
  saveLabel,
  summary,
  onOpenSummary,
}: {
  dirtyCount: number;
  saving: boolean;
  saveLabel: string;
  summary?: { label: string; value: string; stale?: boolean };
  onOpenSummary?: () => void;
}) {
  const t = useTranslations("cadastros.form");
  const dirty = dirtyCount > 0;
  return (
    <div
      className={cn(
        "sticky bottom-[calc(4rem+env(safe-area-inset-bottom))] z-30 -mx-4 mt-8 flex items-center gap-3 border-t-2 border-ink bg-paper px-4 py-2 md:-mx-8 md:px-8 lg:bottom-0 lg:mx-0 lg:px-0",
        !dirty && "lg:hidden",
      )}
    >
      {summary ? (
        <button
          type="button"
          onClick={onOpenSummary}
          className="flex min-h-touch min-w-0 flex-1 flex-col items-start justify-center text-left lg:hidden"
        >
          <span className="text-sm text-ink">{summary.label}</span>
          <span
            className={cn(
              "font-display text-xl leading-tight font-bold text-brand-900 tabular",
              summary.stale && "opacity-50",
            )}
          >
            {summary.value}
          </span>
        </button>
      ) : null}
      {dirty ? (
        <p className="max-lg:sr-only lg:mr-auto" aria-live="polite">
          {t("unsaved", { count: dirtyCount })}
        </p>
      ) : (
        <span className="lg:hidden" />
      )}
      {dirty ? (
        <Button type="submit" variant="primary" disabled={saving} className="ml-auto lg:ml-0">
          {saving ? <RefreshCw className="motion-safe:animate-spin" aria-hidden /> : null}
          {saving ? t("saving") : saveLabel}
        </Button>
      ) : null}
    </div>
  );
}

/** Avisa antes de sair da tela com mudanças não salvas (fechar a aba ou tocar em um link do app). */
export function UnsavedGuard({ dirty }: { dirty: boolean }) {
  const t = useTranslations("cadastros.form");
  const router = useRouter();
  const [target, setTarget] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (!dirty) return;
    const beforeUnload = (e: BeforeUnloadEvent) => e.preventDefault();
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey)
        return;
      const a = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!a || a.target === "_blank" || a.hasAttribute("download")) return;
      const url = new URL(a.href, window.location.href);
      if (url.origin !== window.location.origin) return;
      if (url.pathname === window.location.pathname && url.search === window.location.search)
        return;
      e.preventDefault();
      e.stopPropagation();
      setTarget(url.pathname + url.search + url.hash);
    };
    window.addEventListener("beforeunload", beforeUnload);
    document.addEventListener("click", onClick, true);
    return () => {
      window.removeEventListener("beforeunload", beforeUnload);
      document.removeEventListener("click", onClick, true);
    };
  }, [dirty]);

  return (
    <Dialog open={target !== null} onOpenChange={(open) => !open && setTarget(null)}>
      <DialogContent title={t("leaveTitle")} description={t("leaveBody")}>
        <div className="flex flex-col gap-3 sm:flex-row-reverse">
          <Button
            variant="danger"
            onClick={() => {
              const to = target;
              setTarget(null);
              if (to) router.push(to);
            }}
          >
            {t("leaveGo")}
          </Button>
          <DialogClose asChild>
            <Button variant="primary">{t("leaveStay")}</Button>
          </DialogClose>
        </div>
      </DialogContent>
    </Dialog>
  );
}
