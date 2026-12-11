import type { CompanySettings } from "@/engine/types";

/** Contas que só dependem dos Parâmetros da empresa. */
export interface SettingsDerived {
  /** Total de custos fixos mensais, R$/mês (Parâmetros!B42) */
  monthlyFixedTotal: number;
  /** Custo fixo rateado por hora de campo, R$/h (B44) */
  fixedCostPerFieldHour: number;
  /** Custo financeiro do prazo de recebimento, fração do preço (B52) */
  financingCostPct: number;
  /** Impostos + inadimplência + taxas + custo financeiro, fração do preço (B55) */
  deductionsPct: number;
}

export function computeSettingsDerived(s: CompanySettings): SettingsDerived {
  const monthlyFixedTotal = s.monthlyFixedCosts.reduce((sum, c) => sum + c.amount, 0);
  const financingCostPct = (s.capitalCostPct * s.paymentTermDays) / 365;
  return {
    monthlyFixedTotal,
    // Sem horas faturadas, a planilha não rateia o custo fixo (B44: IF(B43>0, …, 0)).
    fixedCostPerFieldHour:
      s.billableFieldHoursPerMonth > 0 ? monthlyFixedTotal / s.billableFieldHoursPerMonth : 0,
    financingCostPct,
    deductionsPct: s.taxPct + s.badDebtPct + s.paymentFeesPct + financingCostPct,
  };
}
