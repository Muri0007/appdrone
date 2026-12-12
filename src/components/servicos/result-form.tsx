"use client";

import { cn } from "cn";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { pricePartsOf, type PricePartKey } from "@/domain/jobs/summary";
import { formatMoney, formatNumber, formatPercent } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { FieldWithHelp, NumberField } from "@/components/ui/field";
import { CostDetail } from "./cost-detail";
import { PrimaryAction } from "./job-actions";
import { MissingNotice, StatusBadge } from "./result-body";
import { useJobWorkspace } from "./job-workspace";

/** Régua do preço: onde o preço cobrado está entre o mínimo (lucro zero) e o sugerido, com as três marcas escritas. */
function PriceRuler({ min, suggested, yours }: { min: number; suggested: number; yours: number }) {
  const t = useTranslations("jobs.result");
  const lo = Math.min(min, suggested, yours) * 0.9;
  const hi = Math.max(min, suggested, yours) * 1.1;
  const at = (v: number) => `${((v - lo) / (hi - lo)) * 100}%`;
  const marks = [
    { id: "min", value: min, label: t("min"), where: "below", line: "border-dashed border-ink" },
    {
      id: "suggested",
      value: suggested,
      label: t("suggested"),
      where: "above",
      line: "border-solid border-ink",
    },
    {
      id: "yours",
      value: yours,
      label: t("yours"),
      where: "below",
      line: "border-solid border-brand-700",
    },
  ] as const;
  return (
    <div
      role="group"
      aria-label={t("rulerLabel")}
      className="relative mx-12 h-28 select-none"
      data-testid="price-ruler"
    >
      <div className="absolute inset-x-0 top-1/2 border-t-2 border-ink" aria-hidden />
      {marks.map((m) => (
        <div key={m.id} data-mark={m.id}>
          <span
            aria-hidden
            className={cn(
              "absolute top-1/2 h-9 -translate-x-1/2 -translate-y-1/2 border-l-4",
              m.line,
              m.id === "yours" && "h-12",
            )}
            style={{ left: at(m.value) }}
          />
          <span
            className={cn(
              "absolute -translate-x-1/2 text-center text-sm leading-tight whitespace-nowrap",
              m.where === "above" ? "bottom-[calc(50%+1.5rem)]" : "top-[calc(50%+1.5rem)]",
              m.id === "yours" && "font-bold",
            )}
            style={{ left: at(m.value) }}
          >
            {m.label}
            <br />
            <span className="tabular">{formatMoney(m.value)}</span>
          </span>
        </div>
      ))}
    </div>
  );
}

const PART_STYLE: Partial<Record<PricePartKey, string>> = {
  profit: "bg-brand-700",
};

/** Aba "Resumo" do serviço: preço a praticar, régua, para onde vai cada hectare e o detalhe de cada linha de custo. */
export function ResultForm() {
  const ws = useJobWorkspace();
  const t = useTranslations("jobs.result");
  const ts = useTranslations("jobs.steps");
  const s = ws.summary;
  const calc = ws.calc;

  const price = ws.draft.marketPricePerHa;
  const priceField = (
    <div data-field="marketPricePerHa">
      <FieldWithHelp
        id="f-marketPricePerHa"
        label={t("priceField")}
        unit="R$/ha"
        help={s ? t("priceHelp", { value: formatMoney(s.suggestedPricePerHa) }) : undefined}
      >
        {(a11y) => (
          <NumberField
            {...a11y}
            value={price ? price : null}
            onValueChange={(v) => ws.setField(["marketPricePerHa"], v ?? 0)}
            prefix="R$"
            minDecimals={2}
            disabled={!ws.editable}
            className="max-w-xs"
          />
        )}
      </FieldWithHelp>
      {s && !price ? (
        <p className="mt-1 font-bold tabular">
          {t("priceAuto", { value: formatMoney(s.adoptedPricePerHa) })}
        </p>
      ) : null}
    </div>
  );

  if (!s || !calc.ok) {
    return (
      <div className="flex flex-col gap-6">
        <h2 className="text-xl">{t("title")}</h2>
        <div className="max-w-prose rounded-app border-2 border-line-strong p-4">
          <MissingNotice />
        </div>
        {priceField}
      </div>
    );
  }

  const area = calc.input.before.areaHa;
  const parts = pricePartsOf(calc.result, area);
  const statusText = { ok: t("statusOk"), below_target: t("statusBelow"), loss: t("statusLoss") }[
    s.status
  ];

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-3">
        <h2 className="text-xl">{t("title")}</h2>
        <div className="flex flex-wrap items-center gap-3">
          <StatusBadge status={s.status} />
          <span>{statusText}</span>
        </div>
      </div>

      {priceField}

      <section aria-labelledby="ruler-title">
        <h2 id="ruler-title" className="mb-1 text-xl">
          {t("ruler")}
        </h2>
        <PriceRuler
          min={s.minimumPricePerHa}
          suggested={s.suggestedPricePerHa}
          yours={s.adoptedPricePerHa}
        />
      </section>

      <section aria-labelledby="where-title" className="border-t border-line pt-6">
        <h2 id="where-title" className="text-xl">
          {t("where")}
        </h2>
        <p className="mt-1 mb-3 max-w-prose">{t("whereHelp")}</p>
        <ul className="divide-y divide-line border-y border-line">
          {parts.map((part) => {
            const label =
              part.key === "before" || part.key === "during" || part.key === "after"
                ? ts(part.key)
                : t(`parts.${part.key}` as "parts.profit");
            const width = Math.max(0, Math.min(100, (part.perHa / s.adoptedPricePerHa) * 100));
            return (
              <li key={part.key} data-part={part.key} className="flex flex-col gap-1 py-2">
                <span className="flex items-baseline justify-between gap-3">
                  <span className={cn(part.key === "profit" && "font-bold")}>{label}</span>
                  <span className="tabular">
                    <strong>{formatMoney(part.perHa)}</strong>{" "}
                    <span className="text-sm">
                      ({formatPercent(part.perHa / s.adoptedPricePerHa)})
                    </span>
                  </span>
                </span>
                <span
                  aria-hidden
                  className="block h-3 border-2 border-ink"
                  style={{ width: `${Math.max(width, 1)}%` }}
                >
                  {PART_STYLE[part.key] ? (
                    <span className={cn("block h-full", PART_STYLE[part.key])} />
                  ) : null}
                </span>
              </li>
            );
          })}
          <li className="flex items-baseline justify-between gap-3 py-2 font-bold">
            <span>{t("yours")}</span>
            <span className="tabular">{formatMoney(s.adoptedPricePerHa)}</span>
          </li>
        </ul>
      </section>

      <section aria-labelledby="facts-title" className="border-t border-line pt-6">
        <h2 id="facts-title" className="mb-2 text-xl">
          {t("facts")}
        </h2>
        <dl className="max-w-sm">
          {[
            [t("area"), `${formatNumber(area)} ha`],
            [t("fieldDays"), formatNumber(s.fieldDays, { max: 1 })],
            [t("fieldHours"), formatNumber(s.fieldHours, { max: 1 })],
          ].map(([label, value]) => (
            <div key={label} className="flex justify-between gap-3 border-b border-line py-1.5">
              <dt>{label}</dt>
              <dd className="font-bold tabular">{value}</dd>
            </div>
          ))}
        </dl>
      </section>

      <CostDetail />

      <nav aria-label={t("explore")} className="border-t border-line pt-6">
        <h2 className="mb-2 text-xl">{t("explore")}</h2>
        <ul className="flex flex-wrap gap-3">
          <li>
            <Button asChild variant="secondary">
              <Link href={`/servicos/${ws.job.id}/imprevistos`}>{t("extrasLink")}</Link>
            </Button>
          </li>
          <li>
            <Button asChild variant="secondary">
              <Link href={`/servicos/${ws.job.id}/cenarios`}>{t("scenariosLink")}</Link>
            </Button>
          </li>
          <li>
            <Button asChild variant="secondary">
              <Link href={`/servicos/${ws.job.id}/propostas`}>{t("quotesLink")}</Link>
            </Button>
          </li>
        </ul>
      </nav>

      <div className="border-t-2 border-ink pt-6">
        <PrimaryAction />
      </div>
    </div>
  );
}
