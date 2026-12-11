import "server-only";
import { cache } from "react";
import { buildChecklist, type Step } from "@/domain/cadastros/checklist";
import { createClient } from "@/server/supabase/server";
import { loadEquipment } from "./equipment";

/** Passos de configuração da empresa, com o que ainda é valor de exemplo. */
export const loadChecklist = cache(async (orgId: string): Promise<Step[]> => {
  const db = await createClient();
  const [state, org] = await Promise.all([
    loadEquipment(orgId),
    db.from("organizations").select("services").eq("id", orgId).maybeSingle(),
  ]);
  if (org.error) throw new Error(`Falha ao ler a empresa: ${org.error.message}`);
  const marks = (r: { flags: string[] }) => ({ flags: r.flags.length });
  return buildChecklist({
    settingsExamples: state.settings.flags.length,
    drones: state.drones.map((d) => ({ flags: d.flags.length, kit: d.kit ? marks(d.kit) : null })),
    generator: state.generator ? marks(state.generator) : null,
    noGenerator: state.settings.noGenerator,
    vehicle: state.vehicle ? marks(state.vehicle) : null,
    mapping: state.mapping ? marks(state.mapping) : null,
    noMappingDrone: state.settings.noMappingDrone,
    doesMapping: (org.data?.services ?? []).includes("mapping"),
    ppe: state.ppe.map(marks),
    support: state.support.map(marks),
  });
});
