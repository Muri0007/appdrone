"use client";

import { cn } from "cn";
import { CircleAlert, CircleCheck, TriangleAlert } from "lucide-react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import type { MissingField } from "@/domain/jobs/draft";
import { formatMoney, formatPercent } from "@/lib/format";
import { STEP_SLUGS, stepOfPath } from "./step-config";
import { useJobWorkspace } from "./job-workspace";

/** Nome do campo que falta, na linguagem da planilha ("Área a aplicar"). */
export function useMissingLabel() {
  const t = useTranslations("calcFields");
  return (path: string): string => {
    const [stage, key, , sub] = path.split(".");
    if (stage === "before" && key === "products" && sub) return t(`product.${sub}.label` as never);
    return t(`${stage}.${key}.label` as never);
  };
}

/** Primeiro campo que falta + endereço da etapa onde ele está. */
export function firstMissingHref(jobId: string, missing: MissingField[]): string | null {
  const first = missing[0];
  if (!first) return null;
  const step = stepOfPath(first.path);
  if (!step) return null;
  const product = /^before\.products\.(\d+)\.(name|dosePerHa|unit|unitPrice)$/.exec(first.path);
  const anchor = product
    ? `p-${product[1]}-${{ name: "name", dosePerHa: "dose", unit: "unit", unitPrice: "price" }[product[2] as "name"]}`
    : `f-${first.path.replace(/\./g, "-")}`;
  return `/servicos/${jobId}/editar/${STEP_SLUGS[step]}#${anchor}`;
}

export function StatusBadge({ status }: { status: "ok" | "below_target" | "loss" }) {
  const t = useTranslations("jobs.bar");
  const map = {
    ok: { Icon: CircleCheck, cls: "border-ok bg-ok-soft", icon: "text-ok", text: t("ok") },
    below_target: {
      Icon: TriangleAlert,
      cls: "border-confirm bg-confirm-soft",
      icon: "text-ink",
      text: t("below_target"),
    },
    loss: {
      Icon: CircleAlert,
      cls: "border-alert bg-alert-soft",
      icon: "text-alert",
      text: t("loss"),
    },
  } as const;
  const { Icon, cls, icon, text } = map[status];
  return (
    <span
      data-status={status}
      className={cn(
        "inline-flex w-fit items-center gap-1.5 rounded-app border-2 px-2 py-1 text-sm font-bold text-ink",
        cls,
      )}
    >
      <Icon className={cn("size-4 shrink-0", icon)} aria-hidden />
      {text}
    </span>
  );
}

/** O que falta preencher, em vez de preço (nunca NaN). */
export function MissingNotice({ onNavigate }: { onNavigate?: () => void }) {
  const ws = useJobWorkspace();
  const t = useTranslations("jobs.bar");
  const label = useMissingLabel();
  const href = firstMissingHref(ws.job.id, ws.missing);
  const names = [...new Set(ws.missing.map((m) => label(m.path)))];
  if (!ws.calc.ok && ws.calc.tooBig) {
    return <p className="text-ink">{t("tooBig")}</p>;
  }
  return (
    <div className="flex flex-col gap-2 text-ink">
      <p>
        <strong>{t("incomplete", { count: names.length })}:</strong> {names.slice(0, 4).join(", ")}
        {names.length > 4 ? `…` : ""}
      </p>
      {href ? (
        <Link
          href={href}
          onClick={onNavigate}
          className="inline-flex min-h-touch items-center font-bold text-brand-700 underline underline-offset-4 hover:text-brand-900"
        >
          {t("goTo")}
        </Link>
      ) : null}
    </div>
  );
}

function Row({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return (
    <div className="flex items-baseline justify-between gap-3 border-b border-line py-2 last:border-b-0">
      <dt className="text-ink">{label}</dt>
      <dd
        className={cn(
          "text-right text-ink tabular",
          strong && "font-display text-lg font-bold text-brand-900",
        )}
      >
        {value}
      </dd>
    </div>
  );
}

function StageRow({ label, total, perHa }: { label: string; total: string; perHa: string }) {
  return (
    <div className="grid grid-cols-[1fr_auto] gap-x-3 border-b border-line py-1.5 last:border-b-0">
      <dt className="text-ink">{label}</dt>
      <dd className="text-right text-ink tabular">{total}</dd>
      <dd className="col-span-2 text-right text-sm text-ink tabular">{perHa}</dd>
    </div>
  );
}

/** A conta do serviço: painel da direita no computador e folha "Ver conta" no celular. */
export function ResultBody({ onNavigate }: { onNavigate?: () => void }) {
  const ws = useJobWorkspace();
  const t = useTranslations("jobs.bar");
  const tp = useTranslations("jobs.panel");
  const ts = useTranslations("jobs.steps");
  const s = ws.summary;
  if (!s) return <MissingNotice onNavigate={onNavigate} />;
  return (
    <div className="flex flex-col gap-3">
      <StatusBadge status={s.status} />
      <dl>
        <Row label={tp("price")} value={formatMoney(s.adoptedPricePerHa)} strong />
        <Row label={tp("suggested")} value={formatMoney(s.suggestedPricePerHa)} />
        <Row label={t("minimum")} value={formatMoney(s.minimumPricePerHa)} />
        <Row label={t("totalCost")} value={formatMoney(s.totalCost)} />
        <Row label={t("flightHour")} value={formatMoney(s.pricePerFlightHour)} />
        <Row label={t("profit")} value={formatMoney(s.ownerProfit)} />
        <Row label={t("marginLabel")} value={formatPercent(s.ownerMarginPct)} />
      </dl>
      <h3 className="mt-1 text-base">{tp("stages")}</h3>
      <dl>
        {s.stages.map((st) => (
          <StageRow
            key={st.key}
            label={ts(st.key)}
            total={formatMoney(st.cost)}
            perHa={ts("perHaShort", { value: formatMoney(st.perHa) })}
          />
        ))}
        <StageRow
          label={tp("contingency")}
          total={formatMoney(s.contingency)}
          perHa={ts("perHaShort", { value: formatMoney(s.contingencyPerHa) })}
        />
      </dl>
    </div>
  );
}
