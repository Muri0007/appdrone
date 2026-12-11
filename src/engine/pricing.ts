/**
 * Custo, preço e lucro do serviço (aba Resultado e o bloco 6 de Parâmetros).
 *
 * O preço é calculado "por dentro": preço = custo total ÷ (1 − deduções − parte do piloto − margem), com o divisor
 * nunca abaixo de 5%.
 */
import { divIfPositive, round, roundUp, sum } from "@/engine/math";
import type { Productivity } from "@/engine/productivity";
import type { SettingsDerived } from "@/engine/settings";
import {
  type ByDriver,
  COST_CATEGORIES,
  COST_DRIVERS,
  type CostCategory,
  type StagesResult,
} from "@/engine/stages";
import type { CompanySettings, Equipment, JobInput } from "@/engine/types";

/** Menor divisor do preço aceito pela planilha (Parâmetros!B58). */
export const MIN_PRICE_DIVISOR = 0.05;

/** Frações do preço usadas na conta (Parâmetros!B18 e B56 a B58). Dependem do número de pilotos do serviço. */
export interface PriceFactors {
  /** Porcentagem somada dos pilotos, até 90% (B18) */
  pilotsSharePct: number;
  /** Parte do preço que vai para o piloto; 0 quando a base é o lucro (B56) */
  pilotPriceSharePct: number;
  /** Margem usada na conta; na base lucro, sobe para sobrar a margem do dono (B57) */
  pricingMarginPct: number;
  /** Divisor do preço (B58) */
  priceDivisor: number;
}

export type ProfitStatus = "loss" | "below_target" | "ok";

export interface StageShare {
  /** R$ (Resultado, coluna B) */
  cost: number;
  /** R$/ha (coluna C) */
  perHa: number;
  /** Fração do custo direto (coluna D) */
  shareOfDirect: number;
}

export interface Pricing {
  factors: PriceFactors;
  /** Linhas 6 a 8 */
  stages: { before: StageShare; during: StageShare; after: StageShare };
  /** Custo direto total (B9) e por ha (C9) */
  directCost: number;
  directCostPerHa: number;
  /** Contingência e garantia (B10, C10) */
  contingency: number;
  contingencyPerHa: number;
  /** Custo total previsto, sem a porcentagem do piloto (B11, C11; B52 = C11) */
  totalCost: number;
  totalCostPerHa: number;
  /** Preço com lucro zero (B14) e por ha (B16) */
  minimumPrice: number;
  minimumPricePerHa: number;
  /** Preço sugerido com a margem desejada (B15) e por ha (B17) */
  suggestedPrice: number;
  suggestedPricePerHa: number;
  /** R$/h de voo de pulverização (B18) */
  suggestedPricePerFlightHour: number;
  /** R$/h de campo (B19) */
  suggestedPricePerFieldHour: number;
  /** Preço sugerido ÷ custo total − 1 (B20) */
  markupPct: number;
  /** Preço por ha adotado: o informado, ou o sugerido arredondado para cima (B24, ADR-0010) */
  adoptedPricePerHa: number;
  /** Receita do serviço (B25) */
  revenue: number;
  /** Impostos, inadimplência, taxas e custo financeiro (B26) */
  deductions: number;
  /** Ganho do(s) piloto(s), pela porcentagem (B28) */
  pilotEarnings: number;
  /** Lucro líquido do dono depois de pagar o piloto (B29) */
  ownerProfit: number;
  /** Margem líquida real do dono (B30) */
  ownerMarginPct: number;
  /** Lucro do dono por dia de campo (B31) */
  ownerProfitPerFieldDay: number;
  /** Situação do preço (B32) */
  status: ProfitStatus;
  /** Total de diárias dos auxiliares (B35) e de cada um (B36) */
  helpersTotal: number;
  perHelper: number;
  /** Cada piloto: porcentagem + diária fixa (B37) e por dia de campo (B38) */
  perPilot: number;
  perPilotPerFieldDay: number;
  /** Hectares por hora de campo da equipe (B45) */
  haPerFieldHour: number;
  /** Km rodados pelo veículo: viagens, km internos e viagens extras (B50) */
  vehicleKm: number;
  /** Diesel do veículo, L (B51) */
  vehicleDieselL: number;
  /** Custo direto por categoria, na ordem de `COST_CATEGORIES` (linhas 57 a 78) */
  categories: { category: CostCategory; cost: number; perHa: number; shareOfDirect: number }[];
  /** Totais das categorias (linha 79) */
  categoriesTotal: { cost: number; perHa: number; shareOfDirect: number };
  /** Categorias − custo direto, arredondado a centavos; tem de ser 0 (B80) */
  categoriesCheck: number;
  /** Custo direto por direcionador, somando as três etapas: o "motor de cenários" (B84 a B90) */
  costByDriver: ByDriver;
}

export function computePriceFactors(
  settings: CompanySettings,
  pilots: number,
  deductionsPct: number,
): PriceFactors {
  const s = settings;
  const pilotsSharePct = Math.min(s.pilotSharePct * pilots, 0.9);
  const pilotPriceSharePct =
    s.pilotShareBase === "gross_revenue"
      ? pilotsSharePct
      : s.pilotShareBase === "net_revenue"
        ? pilotsSharePct * (1 - s.taxPct)
        : 0;
  const pricingMarginPct =
    s.pilotShareBase === "profit" ? s.targetMarginPct / (1 - pilotsSharePct) : s.targetMarginPct;
  return {
    pilotsSharePct,
    pilotPriceSharePct,
    pricingMarginPct,
    priceDivisor: Math.max(
      MIN_PRICE_DIVISOR,
      1 - deductionsPct - pilotPriceSharePct - pricingMarginPct,
    ),
  };
}

/** Preço sugerido a partir do custo total: custo ÷ divisor do preço (usado no cálculo e na tela de Parâmetros). */
export function priceFromCost(
  totalCost: number,
  factors: Pick<PriceFactors, "priceDivisor">,
): number {
  return totalCost / factors.priceDivisor;
}

export function computePricing(
  job: JobInput,
  settings: CompanySettings,
  settingsDerived: SettingsDerived,
  equipment: Equipment,
  productivity: Productivity,
  stages: StagesResult,
): Pricing {
  const s = settings;
  const b = job.before;
  const area = b.areaHa;
  const perHa = (value: number) => divIfPositive(value, area);
  const deductionsPct = settingsDerived.deductionsPct;
  const factors = computePriceFactors(s, b.pilots, deductionsPct);

  const directCost = sum([stages.before.total, stages.during.total, stages.after.total]);
  const share = (cost: number): StageShare => ({
    cost,
    perHa: perHa(cost),
    shareOfDirect: divIfPositive(cost, directCost),
  });
  const contingency = directCost * s.contingencyPct;
  const totalCost = directCost + contingency;
  const minimumPrice = totalCost / (1 - deductionsPct - factors.pilotPriceSharePct);
  const suggestedPrice = priceFromCost(totalCost, factors);
  const suggestedPricePerHa = perHa(suggestedPrice);

  const adoptedPricePerHa =
    job.marketPricePerHa > 0 ? job.marketPricePerHa : roundUp(suggestedPricePerHa);
  const revenue = adoptedPricePerHa * area;
  const deductions = revenue * deductionsPct;
  const pilotEarnings =
    s.pilotShareBase === "profit"
      ? factors.pilotsSharePct * Math.max(0, revenue - deductions - totalCost)
      : factors.pilotPriceSharePct * revenue;
  const ownerProfit = revenue - deductions - totalCost - pilotEarnings;
  const ownerMarginPct = divIfPositive(ownerProfit, revenue);
  let status: ProfitStatus = "ok";
  if (ownerProfit < 0) status = "loss";
  else if (ownerMarginPct < s.targetMarginPct - 0.0001) status = "below_target";

  const fieldDays = productivity.fieldDays;
  const travel = stages.travel;
  const helpersTotal =
    b.helpers *
    (fieldDays * s.helperFieldDailyRate + travel.paidHelperTravelDays * s.helperTravelDailyRate) *
    (1 + s.helperChargesPct);
  const perPilot =
    b.pilots > 0 ? (pilotEarnings + b.pilots * fieldDays * s.pilotFixedDailyRate) / b.pilots : 0;
  const vehicleKm =
    travel.roadKm + b.inFarmKmPerDay * fieldDays + travel.extraTrips * 2 * b.distanceKm;

  const stageLists = [stages.before.lines, stages.during.lines, stages.after.lines];
  const categories = COST_CATEGORIES.map((category) => {
    // SUMIF em cada etapa, somados na ordem Antes + Durante + Após, como na planilha.
    const cost = sum(
      stageLists.map((lines) =>
        sum(lines.filter((l) => l.category === category).map((l) => l.total)),
      ),
    );
    return { category, cost, perHa: perHa(cost), shareOfDirect: divIfPositive(cost, directCost) };
  });
  const categoriesTotal = {
    cost: sum(categories.map((c) => c.cost)),
    perHa: sum(categories.map((c) => c.perHa)),
    shareOfDirect: sum(categories.map((c) => c.shareOfDirect)),
  };

  return {
    factors,
    stages: {
      before: share(stages.before.total),
      during: share(stages.during.total),
      after: share(stages.after.total),
    },
    directCost,
    directCostPerHa: perHa(directCost),
    contingency,
    contingencyPerHa: perHa(contingency),
    totalCost,
    totalCostPerHa: perHa(totalCost),
    minimumPrice,
    minimumPricePerHa: perHa(minimumPrice),
    suggestedPrice,
    suggestedPricePerHa,
    suggestedPricePerFlightHour: divIfPositive(suggestedPrice, productivity.flightHours),
    suggestedPricePerFieldHour: divIfPositive(suggestedPrice, productivity.fieldHours),
    markupPct: totalCost > 0 ? suggestedPrice / totalCost - 1 : 0,
    adoptedPricePerHa,
    revenue,
    deductions,
    pilotEarnings,
    ownerProfit,
    ownerMarginPct,
    ownerProfitPerFieldDay: divIfPositive(ownerProfit, fieldDays),
    status,
    helpersTotal,
    perHelper: divIfPositive(helpersTotal, b.helpers),
    perPilot,
    perPilotPerFieldDay: divIfPositive(perPilot, fieldDays),
    haPerFieldHour: divIfPositive(area, productivity.fieldHours),
    vehicleKm,
    vehicleDieselL: divIfPositive(vehicleKm, equipment.vehicle.kmPerL),
    categories,
    categoriesTotal,
    categoriesCheck: round(categoriesTotal.cost - directCost, 2),
    costByDriver: Object.fromEntries(
      COST_DRIVERS.map((d) => [
        d,
        stages.before.byDriver[d] + stages.during.byDriver[d] + stages.after.byDriver[d],
      ]),
    ) as ByDriver,
  };
}
