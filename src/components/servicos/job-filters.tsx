"use client";

import { cn } from "cn";
import { Search, X } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import * as React from "react";
import { JOB_STATUSES, type JobStatus } from "@/domain/jobs/status";

/**
 * Busca e filtros da lista de serviços. Tudo vai para o endereço (?q=, ?situacao=, ?mes=, ?arquivados=1) e o servidor
 * filtra (sem diferença de acento). A busca espera um pouco depois da última tecla.
 */
export function JobFilters({
  q,
  statuses,
  month,
  archived,
}: {
  q: string;
  statuses: JobStatus[];
  month: string;
  archived: boolean;
}) {
  const t = useTranslations("jobs.list");
  const ts = useTranslations("jobs.status");
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [text, setText] = React.useState(q);
  const [, startTransition] = React.useTransition();
  const timer = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  const push = React.useCallback(
    (patch: Record<string, string | null>) => {
      const next = new URLSearchParams(params.toString());
      next.delete("limite");
      for (const [k, v] of Object.entries(patch)) {
        if (v) next.set(k, v);
        else next.delete(k);
      }
      const qs = next.toString();
      startTransition(() => router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false }));
    },
    [params, pathname, router],
  );
  React.useEffect(() => () => void (timer.current && clearTimeout(timer.current)), []);

  function typed(value: string) {
    setText(value);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => push({ q: value.trim() || null }), 250);
  }
  const toggle = (s: JobStatus) => {
    const next = statuses.includes(s) ? statuses.filter((x) => x !== s) : [...statuses, s];
    push({ situacao: next.length ? next.join(",") : null });
  };

  return (
    <div className="flex flex-col gap-3">
      <form
        role="search"
        onSubmit={(e) => {
          e.preventDefault();
          if (timer.current) clearTimeout(timer.current);
          push({ q: text.trim() || null });
        }}
      >
        <label htmlFor="job-search" className="sr-only">
          {t("searchLabel")}
        </label>
        <div className="relative flex min-h-touch items-center rounded-app border-2 border-ink bg-paper has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-brand-700">
          <Search className="pointer-events-none ml-3 size-5 shrink-0 text-ink" aria-hidden />
          <input
            id="job-search"
            type="search"
            value={text}
            onChange={(e) => typed(e.currentTarget.value)}
            placeholder={t("searchPlaceholder")}
            autoComplete="off"
            spellCheck={false}
            enterKeyHint="search"
            className="w-full min-w-0 bg-transparent px-3 py-2 text-lg text-ink outline-none placeholder:text-ink/60 md:text-base [&::-webkit-search-cancel-button]:hidden"
          />
          {text ? (
            <button
              type="button"
              onClick={() => {
                setText("");
                push({ q: null });
              }}
              aria-label={t("searchClear")}
              className="mr-1 inline-flex size-touch shrink-0 cursor-pointer items-center justify-center rounded-app text-ink hover:bg-brand-50"
            >
              <X className="size-5" aria-hidden />
            </button>
          ) : null}
        </div>
      </form>

      <fieldset className="min-w-0">
        <legend className="sr-only">{t("statusLabel")}</legend>
        <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 md:mx-0 md:flex-wrap md:px-0">
          <button
            type="button"
            aria-pressed={statuses.length === 0}
            onClick={() => push({ situacao: null })}
            className={chip(statuses.length === 0)}
          >
            {t("statusAll")}
          </button>
          {JOB_STATUSES.map((s) => (
            <button
              key={s}
              type="button"
              aria-pressed={statuses.includes(s)}
              onClick={() => toggle(s)}
              className={chip(statuses.includes(s))}
            >
              {ts(s)}
            </button>
          ))}
        </div>
      </fieldset>

      <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
        <label className="flex min-h-touch items-center gap-2 text-ink">
          <span>{t("monthLabel")}</span>
          <input
            type="month"
            value={month}
            onChange={(e) => push({ mes: e.currentTarget.value || null })}
            className="min-h-11 rounded-app border-2 border-ink bg-paper px-2 text-ink"
          />
        </label>
        <label className="flex min-h-touch cursor-pointer items-center gap-2 text-ink">
          <input
            type="checkbox"
            checked={archived}
            onChange={(e) => push({ arquivados: e.currentTarget.checked ? "1" : null })}
            className="size-5 accent-brand-700"
          />
          {t("archivedLabel")}
        </label>
      </div>
    </div>
  );
}

/** Botão de filtro: marcado = preenchido de verde (e `aria-pressed`), não só a cor. */
const chip = (on: boolean) =>
  cn(
    "inline-flex min-h-touch shrink-0 cursor-pointer items-center rounded-app border-2 px-3 font-bold whitespace-nowrap",
    "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700",
    on
      ? "border-brand-700 bg-brand-700 text-paper"
      : "border-line-strong bg-paper text-brand-900 hover:border-brand-700 hover:bg-brand-50",
  );
