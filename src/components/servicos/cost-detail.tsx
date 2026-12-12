"use client";

import { useTranslations } from "next-intl";
import * as React from "react";
import { explainCosts, type CostExplanation, type ExplainFactor } from "@/engine/explain";
import { formatMoney, formatNumber } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import type { StageKey } from "@/domain/jobs/summary";
import { useJobWorkspace } from "./job-workspace";

/** Valor de um fator com a unidade ("6,40 R$/L", "200 ha", "R$ 40,00"). */
function useFactorText() {
  const tu = useTranslations("calcUnits");
  return (f: ExplainFactor): string => {
    const unit = f.unit;
    if (unit === "brl") return formatMoney(f.value);
    if (unit === "multiplier") return formatNumber(f.value, { max: 4 });
    const typed = f.typedUnit ?? "";
    const label =
      unit === "typed" || unit === "typedPerHa" || unit === "brlPerTyped"
        ? tu(unit, { unit: typed })
        : tu(unit as Exclude<typeof unit, "typed" | "typedPerHa" | "brlPerTyped" | "multiplier">);
    return `${formatNumber(f.value, { min: unit.startsWith("brl") ? 2 : 0, max: 4 })} ${label}`;
  };
}

function Explanation({ line }: { line: CostExplanation }) {
  const t = useTranslations("jobs.explain");
  const tc = useTranslations("calcExplain");
  const factorText = useFactorText();
  if (line.off) {
    return <p>{t("off", { reason: tc(`off.${line.off}` as "off.noMapping") })}</p>;
  }
  return (
    <ul className="flex flex-col divide-y divide-line border-y border-line">
      {line.parts.map((part, i) => (
        <li key={i} className="flex flex-col gap-1 py-3">
          <p className="font-bold">
            {tc(`drivers.${part.driver}` as "drivers.perHa")}
            {part.ref ? ` · ${tc(`refs.${part.ref.kind}`, { n: part.ref.index + 1 })}` : ""}
          </p>
          <p className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
            {part.factors.map((fa, k) => (
              <React.Fragment key={k}>
                {k > 0 ? <span aria-hidden>×</span> : null}
                <span>
                  {tc(`terms.${fa.term}` as "terms.areaHa")}{" "}
                  <strong className="tabular">({factorText(fa)})</strong>
                </span>
              </React.Fragment>
            ))}
            {part.divisor !== 1 ? (
              <span>{tc("divisor", { n: formatNumber(part.divisor) })}</span>
            ) : null}
            <span className="font-bold tabular">= {formatMoney(part.value)}</span>
          </p>
        </li>
      ))}
    </ul>
  );
}

/** Linhas de custo de cada etapa, cada uma com "Por que este valor?" (a receita da conta, sem fórmula escondida). */
export function CostDetail() {
  const ws = useJobWorkspace();
  const t = useTranslations("jobs.result");
  const te = useTranslations("jobs.explain");
  const ts = useTranslations("jobs.steps");
  const tc = useTranslations("calcExplain");
  const [open, setOpen] = React.useState<CostExplanation | null>(null);
  const calc = ws.calc;
  const explanations = React.useMemo(
    () => (calc.ok ? explainCosts(calc.input, ws.settings, ws.equipment, calc.result) : []),
    [calc, ws.settings, ws.equipment],
  );
  if (!calc.ok) return null;
  const stages: StageKey[] = ["before", "during", "after"];

  return (
    <section aria-labelledby="cost-detail" className="border-t border-line pt-6">
      <h2 id="cost-detail" className="text-xl">
        {t("details")}
      </h2>
      <p className="mt-1 mb-3 max-w-prose">{t("detailsHelp")}</p>
      <div className="flex flex-col gap-6">
        {stages.map((stage) => {
          const lines = calc.result.stages[stage].lines.filter((l) => l.total > 0);
          return (
            <div key={stage}>
              <h3 className="mb-1 text-lg">
                {ts(stage)}{" "}
                <span className="font-sans text-base font-normal tabular">
                  {formatMoney(calc.result.stages[stage].total)}
                </span>
              </h3>
              {lines.length === 0 ? (
                <p>{t("noLines")}</p>
              ) : (
                <ul className="divide-y divide-line border-y border-line">
                  {lines.map((line) => {
                    const exp = explanations.find((x) => x.stage === stage && x.item === line.item);
                    return (
                      <li
                        key={line.item}
                        className="flex flex-wrap items-center gap-x-3 gap-y-1 py-1"
                      >
                        <span className="min-w-0 flex-1 basis-48 text-ink">
                          {tc(`items.${stage}.${line.item}` as "items.before.products")}
                        </span>
                        <span className="font-bold tabular">{formatMoney(line.total)}</span>
                        {exp ? (
                          <Button
                            type="button"
                            variant="quiet"
                            onClick={() => setOpen(exp)}
                            aria-label={`${te("title")} ${tc(`items.${stage}.${line.item}` as "items.before.products")}`}
                          >
                            {te("title")}
                          </Button>
                        ) : null}
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          );
        })}
      </div>
      <Dialog open={open !== null} onOpenChange={(v) => !v && setOpen(null)}>
        {open ? (
          <DialogContent
            title={tc(`items.${open.stage}.${open.item}` as "items.before.products")}
            description={`${te("total")}: ${formatMoney(open.total)}`}
          >
            <Explanation line={open} />
          </DialogContent>
        ) : null}
      </Dialog>
    </section>
  );
}
