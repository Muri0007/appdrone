/**
 * Foto do cálculo (F5, docs/F5-PLANO.md decisão 2): entradas + compras + parâmetros + equipamentos + resultado.
 * Guardada em `job_results` ao orçar, aprovar, concluir e fechar. A foto da aprovação passa a valer no lugar dos
 * cadastros: parâmetro ou equipamento que mudar depois não mexe no serviço aprovado.
 */
import { z } from "zod";
import { companySettingsSchema, equipmentSchema, jobPurchaseSchema } from "@/domain/calc/schemas";
import type { CompanySettings, Equipment, JobPurchase, ScenarioInput } from "@/engine";
import { jobDataSchema, type JobData } from "./draft";

export const SNAPSHOT_VERSION = 1;

export type JobSnapshot = {
  version: typeof SNAPSHOT_VERSION;
  data: JobData;
  purchases: JobPurchase[];
  settings: CompanySettings;
  equipment: Equipment;
  scenarios: ScenarioInput | null;
};

const snapshotSchema = z.object({
  version: z.literal(SNAPSHOT_VERSION),
  data: jobDataSchema,
  purchases: z.array(jobPurchaseSchema),
  settings: companySettingsSchema,
  equipment: equipmentSchema,
});

export const buildSnapshot = (parts: Omit<JobSnapshot, "version">): JobSnapshot => ({
  version: SNAPSHOT_VERSION,
  ...parts,
});

/** Lê uma foto gravada. `null` se não passa no schema atual (foto de versão muito antiga ou corrompida). */
export function parseSnapshot(json: unknown): JobSnapshot | null {
  const parsed = snapshotSchema.safeParse(json);
  if (!parsed.success) return null;
  const scenarios = (json as { scenarios?: ScenarioInput | null }).scenarios ?? null;
  return { ...(parsed.data as Omit<JobSnapshot, "scenarios">), scenarios };
}

/** De onde vêm parâmetros e equipamentos do serviço: dos cadastros de hoje ou da foto da aprovação. */
export function calcSource(args: {
  useApprovedSnapshot: boolean;
  approved: JobSnapshot | null;
  live: { settings: CompanySettings; equipment: Equipment };
}): { settings: CompanySettings; equipment: Equipment; frozen: boolean } {
  if (args.useApprovedSnapshot && args.approved) {
    return { settings: args.approved.settings, equipment: args.approved.equipment, frozen: true };
  }
  return { ...args.live, frozen: false };
}
