/**
 * Cenários e sensibilidade (aba Cenários): o preço e a margem do serviço recalculados para outra área, distância,
 * perda por vento ou margem, usando os custos unitários do serviço atual.
 *
 * O "motor de cenários" da planilha divide o custo direto pelo que o faz crescer: o que é por hectare escala com a área,
 * o que é por hora com as horas de campo, o que é por dia com os dias, e o deslocamento é refeito com a nova distância.
 *
 * Duas contas diferem da planilha de propósito (ADR-0018): a margem da grade área × preço de mercado com a base do
 * piloto "Lucro" e prejuízo, e o lucro do dono no cenário personalizado.
 */
import type { EquipmentCosts } from "@/engine/equipment";
import { divIfPositive, round, roundUp } from "@/engine/math";
import { MIN_PRICE_DIVISOR, type Pricing } from "@/engine/pricing";
import type { Productivity } from "@/engine/productivity";
import type { SettingsDerived } from "@/engine/settings";
import type { StagesResult } from "@/engine/stages";
import type { CompanySettings, JobInput, ScenarioInput } from "@/engine/types";

export interface ScenarioTime {
  /** Horas de campo com paradas por clima */
  fieldHours: number;
  /** Dias de campo: pelo menos 1, arredondado para cima */
  fieldDays: number;
}

export interface CustomScenario extends ScenarioTime {
  /** Custo direto (Cenários!B11) */
  directCost: number;
  /** Custo total com contingência (B12) */
  totalCost: number;
  /** Preço total do serviço (B13) */
  price: number;
  /** Preço por hectare (B14) */
  pricePerHa: number;
  /** Lucro líquido do dono nesse preço, já pagando deduções e piloto (B15, ADR-0018) */
  ownerProfit: number;
}

export interface ScenarioGridRow<Key extends string> extends ScenarioTime {
  /** Valor da linha (área ou perda por vento) */
  value: number;
  /** Um valor por coluna, na ordem das colunas da entrada. */
  cells: number[];
  key: Key;
}

export interface Scenarios {
  custom: CustomScenario;
  /** Custo direto refeito pelo motor de cenários com os dados do serviço atual (B18) */
  integrityCost: number;
  /** Diferença para o custo direto do Resultado, arredondada a centavos; tem de ser 0 (B19) */
  integrityCheck: number;
  /** Preço por ha: linhas = áreas, colunas = distâncias (grade B) */
  areaDistance: ScenarioGridRow<"areaHa">[];
  /** Preço por ha: linhas = perdas por vento, colunas = margens (grade C) */
  weatherMargin: ScenarioGridRow<"weatherLossPct">[];
  /** Margem líquida do dono: linhas = áreas, colunas = preços de mercado por ha (grade D) */
  marketPrice: ScenarioGridRow<"areaHa">[];
  /** Margem desejada, referência para destacar a grade D (B56) */
  targetMarginPct: number;
}

export function computeScenarios(
  input: ScenarioInput,
  job: JobInput,
  settings: CompanySettings,
  settingsDerived: SettingsDerived,
  costs: EquipmentCosts,
  productivity: Productivity,
  stages: StagesResult,
  pricing: Pricing,
): Scenarios {
  const b = job.before;
  const byDriver = pricing.costByDriver;
  const { pilotsSharePct, pilotPriceSharePct } = pricing.factors;
  const deductionsPct = settingsDerived.deductionsPct;
  const profitBase = settings.pilotShareBase === "profit";
  const costPerKm = costs.vehicle.costPerKm;

  // Custo por unidade de cada direcionador no serviço atual. Base 0 (área 0, que o formulário bloqueia, ou serviço
  // sem horas de campo) dá taxa 0, em vez do #DIV/0! da planilha (ADR-0018).
  const perHaRate = divIfPositive(byDriver.perHa, b.areaHa);
  const perHourRate = divIfPositive(byDriver.perFieldHour, productivity.fieldHours);
  const perDayRate = divIfPositive(byDriver.perFieldDay, productivity.fieldDays);

  const time = (areaHa: number, weatherLossPct: number): ScenarioTime => {
    // IFERROR(…, 0): perda por vento de 100% não tem horas.
    const fieldHours =
      1 - weatherLossPct === 0 ? 0 : (areaHa * productivity.fieldHoursPerHa) / (1 - weatherLossPct);
    return {
      fieldHours,
      fieldDays: Math.max(1, roundUp(fieldHours / job.during.usefulFlightHoursPerDay)),
    };
  };
  const directCost = (areaHa: number, distanceKm: number, t: ScenarioTime) => {
    const trips = b.returnsDaily ? t.fieldDays : 1;
    return (
      perHaRate * areaHa +
      perHourRate * t.fieldHours +
      perDayRate * t.fieldDays +
      b.tollsPerTrip * trips +
      costPerKm * trips * 2 * distanceKm +
      byDriver.fixed +
      stages.travel.extraTrips * (b.tollsPerTrip + 2 * distanceKm * costPerKm)
    );
  };
  const withContingency = (cost: number) => cost * (1 + settings.contingencyPct);
  const divisorFor = (marginPct: number) =>
    Math.max(
      MIN_PRICE_DIVISOR,
      1 -
        deductionsPct -
        pilotPriceSharePct -
        (profitBase ? marginPct / (1 - pilotsSharePct) : marginPct),
    );

  // A. Cenário personalizado.
  const c = input.custom;
  const customTime = time(c.areaHa, c.weatherLossPct);
  const customDirect = directCost(c.areaHa, c.distanceKm, customTime);
  const customTotal = withContingency(customDirect);
  const price = customTotal / divisorFor(c.targetMarginPct);
  const deductions = price * deductionsPct;
  // ADR-0018: lucro de verdade nesse preço, com a mesma regra do Resultado; a planilha usa preço × margem, que só vale
  // enquanto o divisor não bate no piso de 5%.
  const pilot = profitBase
    ? pilotsSharePct * Math.max(0, price - deductions - customTotal)
    : pilotPriceSharePct * price;

  // Teste de integridade: o motor de cenários com os dados do serviço atual refaz o custo direto.
  const integrityCost = directCost(b.areaHa, b.distanceKm, {
    fieldHours: productivity.fieldHours,
    fieldDays: productivity.fieldDays,
  });

  const jobWeatherLoss = job.during.weatherLossPct;
  return {
    custom: {
      ...customTime,
      directCost: customDirect,
      totalCost: customTotal,
      price,
      pricePerHa: divIfPositive(price, c.areaHa),
      ownerProfit: price - deductions - customTotal - pilot,
    },
    integrityCost,
    integrityCheck: round(integrityCost - pricing.directCost, 2),
    areaDistance: input.areaDistance.areas.map((areaHa) => {
      const t = time(areaHa, jobWeatherLoss);
      return {
        key: "areaHa" as const,
        value: areaHa,
        ...t,
        cells: input.areaDistance.distances.map((distanceKm) =>
          divIfPositive(
            withContingency(directCost(areaHa, distanceKm, t)) / pricing.factors.priceDivisor,
            areaHa,
          ),
        ),
      };
    }),
    weatherMargin: input.weatherMargin.weatherLosses.map((weatherLossPct) => {
      const t = time(b.areaHa, weatherLossPct);
      const total = withContingency(directCost(b.areaHa, b.distanceKm, t));
      return {
        key: "weatherLossPct" as const,
        value: weatherLossPct,
        ...t,
        cells: input.weatherMargin.margins.map((m) =>
          divIfPositive(total / divisorFor(m), b.areaHa),
        ),
      };
    }),
    marketPrice: input.marketPrice.areas.map((areaHa) => {
      const t = time(areaHa, jobWeatherLoss);
      const total = withContingency(directCost(areaHa, b.distanceKm, t));
      return {
        key: "areaHa" as const,
        value: areaHa,
        ...t,
        cells: input.marketPrice.pricesPerHa.map((pricePerHa) => {
          const revenue = pricePerHa * areaHa;
          if (revenue === 0) return 0; // IFERROR da planilha
          // Margem antes do piloto: receita − deduções − custo, sobre a receita.
          const beforePilot = 1 - deductionsPct - total / revenue;
          if (!profitBase) return beforePilot - pilotPriceSharePct;
          // ADR-0018: com prejuízo, o piloto não recebe e a perda é toda do dono (igual ao Resultado).
          return beforePilot >= 0 ? (1 - pilotsSharePct) * beforePilot : beforePilot;
        }),
      };
    }),
    targetMarginPct: settings.targetMarginPct,
  };
}
