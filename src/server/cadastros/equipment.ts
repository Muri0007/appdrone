import "server-only";
import { cache } from "react";
import {
  batteryFromRow,
  buildEngineEquipment,
  droneFromRow,
  generatorFromRow,
  mappingFromRow,
  ppeFromRow,
  supportFromRow,
  vehicleFromRow,
  type Row,
} from "@/domain/cadastros/equipment-rows";
import type {
  BatteryForm,
  DroneForm,
  GeneratorForm,
  MappingDroneForm,
  PpeItemForm,
  SupportItemForm,
  VehicleForm,
} from "@/domain/cadastros/equipment";
import { computeEquipmentCosts, type CompanySettings, type Equipment } from "@/engine";
import { createClient } from "@/server/supabase/server";
import type { Flagged } from "@/domain/cadastros/equipment-rows";
import type { SoftTable } from "./rows";
import { loadSettings, type SettingsRecord } from "./settings";

export type DroneRecord = Flagged<DroneForm> & {
  slot: number;
  presetKey: string | null;
  /** Kit de baterias do drone (`null` = ainda sem kit cadastrado). */
  kit: Flagged<BatteryForm> | null;
};

export type EquipmentState = {
  settings: SettingsRecord;
  drones: DroneRecord[];
  generator: Flagged<GeneratorForm> | null;
  vehicle: Flagged<VehicleForm> | null;
  mapping: Flagged<MappingDroneForm> | null;
  ppe: Flagged<PpeItemForm>[];
  support: Flagged<SupportItemForm>[];
};

const flagsOf = (row: Row): string[] =>
  Array.isArray(row.example_fields) ? (row.example_fields as string[]) : [];

function flagged<T>(row: Row, values: T): Flagged<T> {
  return {
    id: row.id as string,
    values,
    flags: flagsOf(row),
    updatedAt: row.updated_at as string,
    sourceNote: (row.source_note as string | null | undefined) ?? null,
  };
}

/** Tudo que a empresa cadastrou nos Equipamentos (só o que não foi removido). */
export const loadEquipment = cache(async (orgId: string): Promise<EquipmentState> => {
  const supabase = await createClient();
  // O nome da tabela vem da lista fechada de equipamentos; o cliente tipado não aceita nome dinâmico (ver rows.ts).
  const active = (table: SoftTable) =>
    supabase
      .from(table as "drones")
      .select("*")
      .eq("organization_id", orgId)
      .is("deleted_at", null);

  const [settings, drones, batteries, generators, vehicles, mappings, ppe, support] =
    await Promise.all([
      loadSettings(orgId),
      active("drones").order("slot"),
      supabase.from("batteries").select("*").eq("organization_id", orgId),
      active("generators").limit(1),
      active("vehicles").limit(1),
      active("mapping_drones").limit(1),
      active("ppe_items").order("sort_order").order("created_at"),
      active("support_gear").order("sort_order").order("created_at"),
    ]);
  for (const r of [drones, batteries, generators, vehicles, mappings, ppe, support]) {
    if (r.error) throw new Error(`Falha ao ler os equipamentos: ${r.error.message}`);
  }

  const kitByDrone = new Map<string, Flagged<BatteryForm>>();
  for (const b of batteries.data ?? []) {
    kitByDrone.set(b.drone_id, flagged(b as Row, batteryFromRow(b as Row)));
  }
  const one = <V>(rows: { data: Row[] | null }, from: (r: Row) => V): Flagged<V> | null => {
    const r = rows.data?.[0];
    return r ? flagged<V>(r, from(r)) : null;
  };

  return {
    settings,
    drones: (drones.data ?? []).map((d) => ({
      ...flagged(d as Row, droneFromRow(d as Row)),
      slot: d.slot,
      presetKey: d.preset_key,
      kit: kitByDrone.get(d.id) ?? null,
    })),
    generator: one(generators as { data: Row[] | null }, generatorFromRow),
    vehicle: one(vehicles as { data: Row[] | null }, vehicleFromRow),
    mapping: one(mappings as { data: Row[] | null }, mappingFromRow),
    ppe: (ppe.data ?? []).map((r) => flagged(r as Row, ppeFromRow(r as Row))),
    support: (support.data ?? []).map((r) => flagged(r as Row, supportFromRow(r as Row))),
  };
});

/** O `Equipment` do motor para o que está cadastrado (peça que falta usa o exemplo só para o motor não ter lacuna). */
export function engineEquipmentOf(state: EquipmentState): Equipment {
  return buildEngineEquipment({
    drones: state.drones.map((d) => ({
      id: d.id,
      values: d.values,
      battery: d.kit?.values ?? null,
    })),
    generator: state.generator?.values ?? null,
    vehicle: state.vehicle?.values ?? null,
    mapping: state.mapping?.values ?? null,
    ppe: state.ppe.map((p) => p.values),
    support: state.support.map((s) => s.values),
  });
}

/** Custos de tudo que está cadastrado, pelo motor. */
export function costsOf(
  state: EquipmentState,
  settings: CompanySettings = state.settings.settings,
) {
  return computeEquipmentCosts(engineEquipmentOf(state), settings);
}
