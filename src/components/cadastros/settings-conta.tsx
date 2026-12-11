"use client";

import { useTranslations } from "next-intl";
import { RadioGroup } from "radix-ui";
import {
  computePriceFactors,
  computeSettingsDerived,
  priceFromCost,
  type CompanySettings,
} from "@/engine";
import { rawPriceDivisor } from "@/domain/cadastros/settings";
import { formatMoney, formatNumber, formatPercent } from "@/lib/format";
import { Conta, type ContaLine } from "./conta";

/** Qual linha da conta cada campo alimenta (o campo em foco acende as linhas dele). */
export const SETTINGS_LINKS: Partial<
  Record<keyof CompanySettings, { panel: "fixed" | "price"; lines: string[] }>
> = {
  monthlyFixedCosts: { panel: "fixed", lines: ["total"] },
  billableFieldHoursPerMonth: { panel: "fixed", lines: ["hours"] },
  taxPct: { panel: "price", lines: ["deductions"] },
  badDebtPct: { panel: "price", lines: ["deductions"] },
  paymentFeesPct: { panel: "price", lines: ["deductions"] },
  paymentTermDays: { panel: "price", lines: ["deductions"] },
  capitalCostPct: { panel: "price", lines: ["deductions"] },
  pilotSharePct: { panel: "price", lines: ["pilot", "margin"] },
  pilotShareBase: { panel: "price", lines: ["pilot", "margin"] },
  targetMarginPct: { panel: "price", lines: ["margin"] },
};

const REF_PRICE = 100;
const REF_COST = 1000;

/** Os números das duas contas dos Parâmetros, todos vindos do motor. */
export function settingsNumbers(settings: CompanySettings, pilots: 1 | 2) {
  const derived = computeSettingsDerived(settings);
  const factors = computePriceFactors(settings, pilots, derived.deductionsPct);
  return { derived, factors, leftover: rawPriceDivisor(settings, pilots) };
}

export function PilotsToggle({ value, onChange }: { value: 1 | 2; onChange: (v: 1 | 2) => void }) {
  const t = useTranslations("cadastros.settings.conta.price");
  return (
    <RadioGroup.Root
      value={String(value)}
      onValueChange={(v) => onChange(v === "2" ? 2 : 1)}
      aria-label={t("pilotsLabel")}
      orientation="horizontal"
      className="inline-grid grid-cols-2 overflow-hidden rounded-app border-2 border-ink bg-paper"
    >
      {([1, 2] as const).map((n) => (
        <RadioGroup.Item
          key={n}
          value={String(n)}
          className="min-h-touch cursor-pointer px-4 font-bold text-ink outline-none first:border-r-2 first:border-ink focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-brand-700 data-[state=checked]:bg-brand-700 data-[state=checked]:text-paper"
        >
          {t("pilots", { count: n })}
        </RadioGroup.Item>
      ))}
    </RadioGroup.Root>
  );
}

export function SettingsConta({
  settings,
  pilots,
  onPilotsChange,
  linked,
  stale,
  idSuffix,
}: {
  settings: CompanySettings;
  pilots: 1 | 2;
  onPilotsChange: (v: 1 | 2) => void;
  /** Linhas acesas, por painel. */
  linked: { fixed: string[]; price: string[] };
  stale: boolean;
  idSuffix: string;
}) {
  const t = useTranslations("cadastros.settings.conta");
  const form = useTranslations("cadastros.form");
  const { derived, factors, leftover } = settingsNumbers(settings, pilots);
  const hours = settings.billableFieldHoursPerMonth;

  const fixedLines: ContaLine[] = [
    { id: "total", label: t("fixed.total"), value: formatMoney(derived.monthlyFixedTotal) },
    {
      id: "hours",
      label: t("fixed.hours"),
      sign: "÷",
      value: `${formatNumber(hours, { max: 2 })} h`,
    },
  ];

  const pct = (v: number) => formatPercent(v);
  const money100 = (fraction: number) => formatMoney(fraction * REF_PRICE);
  const priceLines: ContaLine[] = [
    {
      id: "deductions",
      label: t("price.deductions"),
      formula: t("price.deductionsFormula", {
        tax: pct(settings.taxPct),
        badDebt: pct(settings.badDebtPct),
        fees: pct(settings.paymentFeesPct),
        financing: pct(derived.financingCostPct),
      }),
      value: money100(derived.deductionsPct),
    },
    {
      id: "pilot",
      label: t("price.pilot"),
      formula: t(`price.pilotFormula.${settings.pilotShareBase}`, {
        share: pct(factors.pilotsSharePct),
      }),
      value: money100(factors.pilotPriceSharePct),
    },
    {
      id: "margin",
      label: t("price.margin"),
      formula:
        settings.pilotShareBase === "profit"
          ? t("price.marginProfitFormula", { margin: pct(settings.targetMarginPct) })
          : t("price.marginFormula", { margin: pct(settings.targetMarginPct) }),
      value: money100(factors.pricingMarginPct),
    },
  ];

  return (
    <div className="flex flex-col gap-4">
      <Conta
        headingId={`conta-fixed-${idSuffix}`}
        title={t("fixed.title")}
        lines={fixedLines}
        totalLabel={t("fixed.result")}
        total={formatMoney(derived.fixedCostPerFieldHour)}
        note={hours > 0 ? undefined : t("fixed.none")}
        linked={linked.fixed}
        stale={stale}
        staleNote={form("staleNote")}
      />
      <Conta
        headingId={`conta-price-${idSuffix}`}
        title={t("price.title", { amount: formatMoney(REF_PRICE) })}
        lines={priceLines}
        totalLabel={t("price.result")}
        total={formatMoney(leftover * REF_PRICE)}
        totalNote={t("price.rule", {
          divisor: formatNumber(factors.priceDivisor, { min: 4, max: 4 }),
        })}
        note={t("price.example", {
          cost: formatMoney(REF_COST),
          price: formatMoney(priceFromCost(REF_COST, factors)),
        })}
        linked={linked.price}
        stale={stale}
        staleNote={form("staleNote")}
      >
        <PilotsToggle value={pilots} onChange={onPilotsChange} />
      </Conta>
    </div>
  );
}
