/** O que cada etapa do serviço mostra, em que ordem e agrupado em quê (campos da planilha 1-ANTES, 2-DURANTE, 3-APÓS). */
import type { StageKey } from "@/domain/jobs/summary";

export type StepId = StageKey;
export const STEP_IDS = ["before", "during", "after"] as const satisfies readonly StepId[];
/** Endereço de cada etapa: /servicos/[id]/editar/[etapa]. */
export const STEP_SLUGS = { before: "antes", during: "durante", after: "apos" } as const;
export const SLUG_STEPS = { antes: "before", durante: "during", apos: "after" } as const;

export type FieldKind = "number" | "yesNo" | "ppeMode";
export type FieldDef = { key: string; kind: FieldKind };
export type SectionDef = {
  id: string;
  fields: FieldDef[];
  /** Bloco especial depois dos campos. */
  extra?: "products" | "drones";
  /** Bloco especial antes dos campos. */
  lead?: "header";
};

const n = (key: string): FieldDef => ({ key, kind: "number" });
const yn = (key: string): FieldDef => ({ key, kind: "yesNo" });

export const STEP_SECTIONS: Record<StepId, SectionDef[]> = {
  before: [
    { id: "data", lead: "header", fields: [n("areaHa"), n("applicationRateLHa")] },
    { id: "team", fields: [n("pilots"), n("helpers")] },
    {
      id: "travel",
      fields: [
        n("distanceKm"),
        yn("returnsDaily"),
        n("helperTravelDays"),
        n("inFarmKmPerDay"),
        n("tollsPerTrip"),
      ],
    },
    { id: "visit", fields: [yn("technicalVisit"), n("visitHoursOnSite"), n("visitPeople")] },
    {
      id: "planning",
      fields: [n("planningHours"), n("permitsFees"), n("agronomistFee"), n("extraInsurance")],
    },
    {
      id: "mapping",
      fields: [
        yn("mapping"),
        n("mappingProcessingHoursPer100Ha"),
        n("mappingDeliveryHours"),
        n("mappingSoftwareLicense"),
      ],
    },
    {
      id: "setup",
      fields: [
        n("setupHoursPerDay"),
        { key: "ppeMode", kind: "ppeMode" },
        n("sprayWaterCostPerM3"),
      ],
    },
    { id: "products", fields: [yn("suppliesProducts")], extra: "products" },
  ],
  during: [
    {
      id: "window",
      fields: [n("usefulFlightHoursPerDay"), n("weatherLossPct"), n("generatorEnergyPct")],
    },
    { id: "drones", fields: [], extra: "drones" },
  ],
  after: [
    {
      id: "cleaning",
      fields: [
        n("washHoursPerDay"),
        n("ppeWashingPerDay"),
        n("packagesPer100Ha"),
        n("packageReturnCost"),
        n("leftoverDisposalCost"),
      ],
    },
    { id: "report", fields: [n("reportHours")] },
    {
      id: "monitoring",
      fields: [
        yn("monitoring"),
        n("monitoringAreaPct"),
        n("monitoringProcessingHoursPer100Ha"),
        n("monitoringDeliveryHours"),
        n("monitoringSoftwareLicense"),
      ],
    },
  ],
};

/** Em qual etapa mora um caminho como "before.areaHa" (para o resumo "ir para o primeiro campo que falta"). */
export function stepOfPath(path: string): StepId | null {
  const head = path.split(".")[0];
  return head === "before" || head === "during" || head === "after" ? head : null;
}
