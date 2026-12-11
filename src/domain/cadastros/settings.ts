/**
 * Formulário dos Parâmetros da empresa (F4 T4.2/T4.8).
 * O schema de entrada do motor (`companySettingsSchema`) continua o mesmo; aqui entram só as regras **entre campos** que
 * impedem configurações que dão preço absurdo ou somem com custo em silêncio (docs/F4-PLANO.md, decisão 12).
 */
import { companySettingsSchema } from "@/domain/calc/schemas";
import {
  computePriceFactors,
  computeSettingsDerived,
  MIN_PRICE_DIVISOR,
  type CompanySettings,
} from "@/engine";

/** Com custo fixo no mês, é preciso faturar pelo menos isto por mês (a planilha, com 0, some com o rateio em silêncio). */
export const MIN_BILLABLE_HOURS = 1;
/** Abaixo disto a tela avisa (sem bloquear) quanto cada hora de campo carrega de custo fixo. */
export const LOW_BILLABLE_HOURS = 20;

/** O que sobra do preço para pagar os custos, antes do piso do motor (`MIN_PRICE_DIVISOR`). */
export function rawPriceDivisor(settings: CompanySettings, pilots: 1 | 2): number {
  const derived = computeSettingsDerived(settings);
  const f = computePriceFactors(settings, pilots, derived.deductionsPct);
  return 1 - derived.deductionsPct - f.pilotPriceSharePct - f.pricingMarginPct;
}

export const settingsFormSchema = companySettingsSchema.superRefine((s, ctx) => {
  const derived = computeSettingsDerived(s);
  if (derived.monthlyFixedTotal > 0 && s.billableFieldHoursPerMonth < MIN_BILLABLE_HOURS) {
    ctx.addIssue({
      code: "custom",
      path: ["billableFieldHoursPerMonth"],
      message: "hoursRequired",
    });
  }
  // Com 1 piloto sobra menos que o piso: o preço seria dezenas de vezes o custo. Com 2 pilotos é só aviso (settingsWarnings).
  if (rawPriceDivisor(s, 1) < MIN_PRICE_DIVISOR) {
    ctx.addIssue({ code: "custom", path: ["targetMarginPct"], message: "dividerTooSmall" });
  }
});

export type SettingsWarning =
  | { code: "fewHours"; field: "billableFieldHoursPerMonth"; hours: number; perHour: number }
  | { code: "dividerTwoPilots"; field: "targetMarginPct"; leftover: number };

/** Avisos que não impedem salvar. */
export function settingsWarnings(s: CompanySettings): SettingsWarning[] {
  const out: SettingsWarning[] = [];
  const derived = computeSettingsDerived(s);
  if (
    derived.monthlyFixedTotal > 0 &&
    s.billableFieldHoursPerMonth >= MIN_BILLABLE_HOURS &&
    s.billableFieldHoursPerMonth < LOW_BILLABLE_HOURS
  ) {
    out.push({
      code: "fewHours",
      field: "billableFieldHoursPerMonth",
      hours: s.billableFieldHoursPerMonth,
      perHour: derived.fixedCostPerFieldHour,
    });
  }
  const one = rawPriceDivisor(s, 1);
  const two = rawPriceDivisor(s, 2);
  if (one >= MIN_PRICE_DIVISOR && two < MIN_PRICE_DIVISOR) {
    out.push({ code: "dividerTwoPilots", field: "targetMarginPct", leftover: Math.max(two, 0) });
  }
  return out;
}
