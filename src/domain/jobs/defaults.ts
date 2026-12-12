/**
 * Valores iniciais de um serviço novo (docs/F5-PLANO.md decisão 5).
 * Os campos de operação (equipe, horas úteis, perda por vento…) vêm do último serviço da empresa; no primeiro serviço,
 * da planilha. O que é só deste serviço (área, distância, produtos, drones e "fornece os produtos?") começa vazio e
 * obrigatório: o primeiro preço não pode sair "bonito" sem a pessoa informar área e distância (ADR-0011).
 */
import { exampleJob } from "@/domain/calc/examples";
import { shapeDraft, type JobData, type JobDraft } from "./draft";

export const exampleJobData = (): JobData => {
  const { purchases: _purchases, ...data } = structuredClone(exampleJob);
  void _purchases;
  return data;
};

export type NewJobContext = {
  /** Entradas do último serviço da empresa (`null` no primeiro serviço). */
  last: JobData | null;
  /** Drones cadastrados (ids). */
  droneIds: string[];
  noGenerator: boolean;
  noMappingDrone: boolean;
  /** Área da propriedade escolhida (sugere a área do serviço). */
  propertyAreaHa: number | null;
};

export function newJobDraft(ctx: NewJobContext): JobDraft {
  const draft = shapeDraft(ctx.last ?? exampleJobData());

  draft.before.areaHa =
    ctx.propertyAreaHa !== null && ctx.propertyAreaHa > 0 ? ctx.propertyAreaHa : null;
  draft.before.distanceKm = null;
  draft.before.suppliesProducts = null;
  draft.before.products = [];

  const kept = draft.during.dronesInUse.filter((id) => ctx.droneIds.includes(id));
  draft.during.dronesInUse =
    kept.length > 0 ? kept : ctx.droneIds.length === 1 ? [...ctx.droneIds] : [];

  if (ctx.noGenerator) draft.during.generatorEnergyPct = 0;
  if (ctx.noMappingDrone) draft.before.mapping = false;
  draft.marketPricePerHa = 0;
  return draft;
}
