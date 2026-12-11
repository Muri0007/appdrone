"use server";

import { revalidatePath } from "next/cache";
import { getTranslations } from "next-intl/server";
import { z } from "zod";
import {
  batteryFormSchema,
  droneFormSchema,
  generatorFormSchema,
  MAX_SPRAY_DRONES,
  mappingDroneFormSchema,
  ppeItemFormSchema,
  supportItemFormSchema,
  vehicleFormSchema,
} from "@/domain/cadastros/equipment";
import {
  BATTERY_EXAMPLE_KEYS,
  batteryFromRow,
  batteryToRow,
  DRONE_EXAMPLE_KEYS,
  droneFromRow,
  droneToRow,
  exampleBattery,
  exampleDrone,
  exampleGenerator,
  exampleMapping,
  examplePpe,
  exampleSupport,
  exampleVehicle,
  GENERATOR_EXAMPLE_KEYS,
  generatorFromRow,
  generatorToRow,
  MAPPING_EXAMPLE_KEYS,
  mappingFromRow,
  mappingToRow,
  PPE_EXAMPLE_KEYS,
  ppeFromRow,
  ppeToRow,
  SUPPORT_EXAMPLE_KEYS,
  supportFromRow,
  supportToRow,
  VEHICLE_EXAMPLE_KEYS,
  vehicleFromRow,
  vehicleToRow,
  type Row,
} from "@/domain/cadastros/equipment-rows";
import { fieldErrorsOf, type CadastroErrorCode } from "@/domain/cadastros/errors";
import { reconcileExampleFlags } from "@/domain/cadastros/example-flags";
import { findSprayPreset, presetDraft, presetSourceNote } from "@/domain/presets";
import { roleAtLeast } from "@/domain/roles";
import { requireMember } from "@/server/auth/organization";
import {
  insertRow,
  restoreRow,
  softDelete,
  updateVersioned,
  type EquipmentTable,
  type SaveOutcome,
  type SoftTable,
} from "@/server/cadastros/rows";
import { createClient } from "@/server/supabase/server";

export type SaveEquipmentResult =
  | { status: "success"; id: string; updatedAt: string; flags: string[] }
  | {
      status: "error";
      error: CadastroErrorCode;
      fieldErrors?: Record<string, CadastroErrorCode>;
      /** Versão que está no banco agora (só no conflito): permite "salvar as minhas por cima". */
      currentUpdatedAt?: string | null;
    };
export type SimpleResult = { status: "success" } | { status: "error"; error: CadastroErrorCode };

const fail = (
  error: CadastroErrorCode,
  extra: { fieldErrors?: Record<string, CadastroErrorCode>; currentUpdatedAt?: string | null } = {},
): SaveEquipmentResult => ({ status: "error", error, ...extra });

const saveInput = z.object({
  values: z.unknown(),
  /** Campos que a tela ainda mostra como exemplo. Só serve para tirar o aviso, nunca para pôr. */
  flags: z.array(z.string().max(80)).max(60),
  /** `updated_at` que a tela carregou; `null` = ainda não existia linha. */
  expectedUpdatedAt: z.string().max(60).nullable(),
});
const id = z.uuid();

function revalidate() {
  revalidatePath("/mais/equipamentos", "layout");
  revalidatePath("/mais");
  revalidatePath("/inicio");
}

/** Resultado de gravação → resposta da ação. */
function done(outcome: SaveOutcome, flags: string[]): SaveEquipmentResult {
  if (!outcome.ok) return fail(outcome.error, { currentUpdatedAt: outcome.currentUpdatedAt });
  revalidate();
  return { status: "success", id: outcome.id, updatedAt: outcome.updatedAt, flags };
}

const flagsOfRow = (row: Row): string[] =>
  Array.isArray(row.example_fields) ? (row.example_fields as string[]) : [];

type Db = Awaited<ReturnType<typeof createClient>>;
type Kit = {
  table: EquipmentTable;
  schema: z.ZodType;
  toRow: (v: never) => Row;
  fromRow: (r: Row) => unknown;
  exampleKeys: readonly string[];
  example: () => unknown;
};

/** Gerador, veículo e drone de mapeamento: um por empresa; cria no primeiro salvamento e atualiza depois. */
const SINGLES = {
  generator: {
    table: "generators",
    schema: generatorFormSchema,
    toRow: generatorToRow,
    fromRow: generatorFromRow,
    exampleKeys: GENERATOR_EXAMPLE_KEYS,
    example: exampleGenerator,
  },
  vehicle: {
    table: "vehicles",
    schema: vehicleFormSchema,
    toRow: vehicleToRow,
    fromRow: vehicleFromRow,
    exampleKeys: VEHICLE_EXAMPLE_KEYS,
    example: exampleVehicle,
  },
  mapping: {
    table: "mapping_drones",
    schema: mappingDroneFormSchema,
    toRow: mappingToRow,
    fromRow: mappingFromRow,
    exampleKeys: MAPPING_EXAMPLE_KEYS,
    example: exampleMapping,
  },
} as const satisfies Record<string, Kit>;
type SingleKind = keyof typeof SINGLES;

const singleInput = saveInput.extend({ kind: z.enum(["generator", "vehicle", "mapping"]) });

/** Se a empresa tinha marcado "Não tenho" e agora cadastra a peça, tira a marca. */
async function clearOptOut(db: Db, orgId: string, kind: SingleKind) {
  if (kind === "vehicle") return;
  const patch = kind === "generator" ? { no_generator: false } : { no_mapping_drone: false };
  await db.from("org_settings").update(patch).eq("organization_id", orgId);
}

async function saveWithFlags(params: {
  db: Db;
  table: EquipmentTable;
  orgId: string;
  userId: string;
  rowId: string | null;
  schema: z.ZodType;
  values: unknown;
  requestedFlags: string[];
  expectedUpdatedAt: string | null;
  toRow: (v: never) => Row;
  fromRow: (r: Row) => unknown;
  /** Valores e marcas de partida de uma linha nova. */
  base: { values: unknown; flags: readonly string[] };
  /** Colunas fixas de uma linha nova (empresa, drone, posição…). */
  insertExtra?: Row;
}): Promise<SaveEquipmentResult> {
  const parsed = params.schema.safeParse(params.values);
  if (!parsed.success) return fail("generic", { fieldErrors: fieldErrorsOf(parsed.error.issues) });
  const next = parsed.data as object;

  let stored: { values: unknown; flags: string[]; updatedAt: string } | null = null;
  if (params.rowId) {
    let read = params.db
      .from(params.table as "drones")
      .select("*")
      .eq("id", params.rowId)
      .eq("organization_id", params.orgId);
    // O kit de baterias não tem `deleted_at` (some junto com o drone).
    if (params.table !== "batteries") read = read.is("deleted_at", null);
    const { data, error } = await read.maybeSingle();
    if (error) return fail("generic");
    if (!data) return fail("notFound");
    stored = {
      values: params.fromRow(data as Row),
      flags: flagsOfRow(data as Row),
      updatedAt: data.updated_at,
    };
    if (stored.updatedAt !== params.expectedUpdatedAt) {
      return fail("conflict", { currentUpdatedAt: stored.updatedAt });
    }
  } else if (params.expectedUpdatedAt !== null) {
    return fail("conflict", { currentUpdatedAt: null });
  }

  const flags = reconcileExampleFlags(
    stored ? stored.flags : params.base.flags,
    params.requestedFlags,
    (stored ? stored.values : params.base.values) as object,
    next,
  );
  const payload = { ...params.toRow(next as never), example_fields: flags };

  if (stored && params.rowId) {
    return done(
      await updateVersioned(
        params.db,
        params.table,
        params.orgId,
        params.rowId,
        payload,
        stored.updatedAt,
      ),
      flags,
    );
  }
  return done(
    await insertRow(params.db, params.table, {
      ...payload,
      ...params.insertExtra,
      organization_id: params.orgId,
      created_by: params.userId,
    }),
    flags,
  );
}

/** Todas as ações abaixo: só titular e admin (a RLS também barra). */
const canEdit = (role: Parameters<typeof roleAtLeast>[0]) => roleAtLeast(role, "admin");

// ───────────────────────── Drones de pulverização ─────────────────────────

const createDroneInput = z.object({ presetKey: z.string().max(80).nullable() });

/** Cria um drone (e o kit de baterias) a partir de um modelo, ou em branco com os exemplos da planilha. */
export async function createDroneAction(input: unknown): Promise<SaveEquipmentResult> {
  const { user, membership } = await requireMember();
  if (!canEdit(membership.role)) return fail("notAllowed");
  const request = createDroneInput.safeParse(input);
  if (!request.success) return fail("generic");
  const preset = request.data.presetKey ? findSprayPreset(request.data.presetKey) : undefined;
  if (request.data.presetKey && !preset) return fail("generic");

  const db = await createClient();
  const { data: taken, error } = await db
    .from("drones")
    .select("slot")
    .eq("organization_id", membership.orgId)
    .is("deleted_at", null);
  if (error) return fail("generic");
  const slots = new Set((taken ?? []).map((d) => d.slot));
  const slot = Array.from({ length: MAX_SPRAY_DRONES }, (_, i) => i + 1).find((n) => !slots.has(n));
  if (!slot) return fail("limitReached");

  const t = await getTranslations("cadastros.equipment");
  const draft = preset ? presetDraft(preset) : null;
  const values = {
    ...exampleDrone(),
    name: draft?.name ?? t("newDroneName"),
    ...(draft?.tankL ? { tankL: draft.tankL } : {}),
  };
  // O tanque do modelo fica "a confirmar com o fabricante" até a pessoa confirmar (mesma marca do exemplo).
  const flags = [...DRONE_EXAMPLE_KEYS, ...(draft?.confirmFields ?? [])];

  const created = await insertRow(db, "drones", {
    ...droneToRow(droneFormSchema.parse(values)),
    organization_id: membership.orgId,
    created_by: user.id,
    slot,
    preset_key: preset?.key ?? null,
    example_fields: flags,
    source_note: preset ? presetSourceNote(preset) : null,
  });
  if (!created.ok) return fail(created.error === "conflict" ? "limitReached" : created.error);

  const kit = await insertRow(db, "batteries", {
    ...batteryToRow(exampleBattery()),
    organization_id: membership.orgId,
    created_by: user.id,
    drone_id: created.id,
    example_fields: [...BATTERY_EXAMPLE_KEYS],
  });
  if (!kit.ok) {
    // Sem o kit o drone ficaria pela metade: desfaz.
    await softDelete(db, "drones", membership.orgId, created.id);
    return fail(kit.error);
  }
  revalidate();
  return { status: "success", id: created.id, updatedAt: created.updatedAt, flags };
}

const saveDroneInput = saveInput.extend({ id });

export async function saveDroneAction(input: unknown): Promise<SaveEquipmentResult> {
  const { user, membership } = await requireMember();
  if (!canEdit(membership.role)) return fail("notAllowed");
  const request = saveDroneInput.safeParse(input);
  if (!request.success) return fail("generic");
  return saveWithFlags({
    db: await createClient(),
    table: "drones",
    orgId: membership.orgId,
    userId: user.id,
    rowId: request.data.id,
    schema: droneFormSchema,
    values: request.data.values,
    requestedFlags: request.data.flags,
    expectedUpdatedAt: request.data.expectedUpdatedAt,
    toRow: droneToRow,
    fromRow: droneFromRow,
    base: { values: exampleDrone(), flags: DRONE_EXAMPLE_KEYS },
  });
}

const saveKitInput = saveInput.extend({ droneId: id, id: id.nullable() });

/** Kit de baterias de um drone (um por drone; cria se ainda não existir). */
export async function saveBatteryAction(input: unknown): Promise<SaveEquipmentResult> {
  const { user, membership } = await requireMember();
  if (!canEdit(membership.role)) return fail("notAllowed");
  const request = saveKitInput.safeParse(input);
  if (!request.success) return fail("generic");
  return saveWithFlags({
    db: await createClient(),
    table: "batteries",
    orgId: membership.orgId,
    userId: user.id,
    rowId: request.data.id,
    schema: batteryFormSchema,
    values: request.data.values,
    requestedFlags: request.data.flags,
    expectedUpdatedAt: request.data.expectedUpdatedAt,
    toRow: batteryToRow,
    fromRow: batteryFromRow,
    base: { values: exampleBattery(), flags: BATTERY_EXAMPLE_KEYS },
    insertExtra: { drone_id: request.data.droneId },
  });
}

// ───────────────────────── Gerador, veículo e drone de mapeamento ─────────────────────────

const singleSaveInput = singleInput.extend({ id: id.nullable() });

export async function saveSingleAction(input: unknown): Promise<SaveEquipmentResult> {
  const { user, membership } = await requireMember();
  if (!canEdit(membership.role)) return fail("notAllowed");
  const request = singleSaveInput.safeParse(input);
  if (!request.success) return fail("generic");
  const kind = SINGLES[request.data.kind];
  const db = await createClient();
  const result = await saveWithFlags({
    db,
    table: kind.table,
    orgId: membership.orgId,
    userId: user.id,
    rowId: request.data.id,
    schema: kind.schema,
    values: request.data.values,
    requestedFlags: request.data.flags,
    expectedUpdatedAt: request.data.expectedUpdatedAt,
    toRow: kind.toRow as (v: never) => Row,
    fromRow: kind.fromRow,
    base: { values: kind.example(), flags: kind.exampleKeys },
  });
  if (result.status === "success") await clearOptOut(db, membership.orgId, request.data.kind);
  return result;
}

const optOutInput = z.object({ kind: z.enum(["generator", "mapping"]), value: z.boolean() });

/** "Não tenho" gerador ou drone de mapeamento: o serviço deixa de contar essa peça. */
export async function setOptOutAction(input: unknown): Promise<SimpleResult> {
  const { membership } = await requireMember();
  if (!canEdit(membership.role)) return { status: "error", error: "notAllowed" };
  const request = optOutInput.safeParse(input);
  if (!request.success) return { status: "error", error: "generic" };
  const patch =
    request.data.kind === "generator"
      ? { no_generator: request.data.value }
      : { no_mapping_drone: request.data.value };
  const db = await createClient();
  const { data: row, error: readError } = await db
    .from("org_settings")
    .select("updated_at")
    .eq("organization_id", membership.orgId)
    .maybeSingle();
  if (readError) return { status: "error", error: "generic" };
  const { error } = row
    ? await db.from("org_settings").update(patch).eq("organization_id", membership.orgId)
    : // Primeira vez: a linha dos Parâmetros nasce vazia; a tela completa com os exemplos e segue marcada como exemplo.
      await db
        .from("org_settings")
        .insert({ organization_id: membership.orgId, data: {}, ...patch });
  if (error) return { status: "error", error: "generic" };
  revalidate();
  revalidatePath("/mais/parametros");
  return { status: "success" };
}

// ───────────────────────── EPIs e equipamentos de apoio ─────────────────────────

const LISTS = {
  ppe: {
    table: "ppe_items",
    schema: ppeItemFormSchema,
    toRow: ppeToRow,
    fromRow: ppeFromRow,
    exampleKeys: PPE_EXAMPLE_KEYS,
    example: () => ({ name: "", price: 0, lifeDays: 1, buyForJob: false, quantityPerPerson: 1 }),
    seed: () => examplePpe().map((v) => ({ row: ppeToRow(v) })),
  },
  support: {
    table: "support_gear",
    schema: supportItemFormSchema,
    toRow: supportToRow,
    fromRow: supportFromRow,
    exampleKeys: SUPPORT_EXAMPLE_KEYS,
    example: () => ({ name: "", price: 0, resalePct: 0, lifeYears: 1, maintenancePerYear: 0 }),
    seed: () => exampleSupport().map((v) => ({ row: supportToRow(v) })),
  },
} as const;
type ListKind = keyof typeof LISTS;

const listSaveInput = saveInput.extend({ kind: z.enum(["ppe", "support"]), id: id.nullable() });

/** Cria ou atualiza um item das listas de EPIs ou de apoio. */
export async function saveListItemAction(input: unknown): Promise<SaveEquipmentResult> {
  const { user, membership } = await requireMember();
  if (!canEdit(membership.role)) return fail("notAllowed");
  const request = listSaveInput.safeParse(input);
  if (!request.success) return fail("generic");
  const list = LISTS[request.data.kind];
  const db = await createClient();

  let insertExtra: Row | undefined;
  if (!request.data.id) {
    // Item novo vai para o fim da lista.
    const { data: last } = await db
      .from(list.table as "ppe_items")
      .select("sort_order")
      .eq("organization_id", membership.orgId)
      .order("sort_order", { ascending: false })
      .limit(1)
      .maybeSingle();
    insertExtra = { sort_order: (last?.sort_order ?? 0) + 1 };
  }
  return saveWithFlags({
    db,
    table: list.table,
    orgId: membership.orgId,
    userId: user.id,
    rowId: request.data.id,
    schema: list.schema,
    values: request.data.values,
    requestedFlags: request.data.flags,
    expectedUpdatedAt: request.data.expectedUpdatedAt,
    toRow: list.toRow as (v: never) => Row,
    fromRow: list.fromRow,
    // Item novo digitado pela pessoa não tem exemplo nenhum: nenhuma marca de partida.
    base: { values: list.example(), flags: [] },
    insertExtra,
  });
}

const seedInput = z.object({ kind: z.enum(["ppe", "support"]) });

/** Começa a lista pelos itens de exemplo da planilha (só se a lista estiver vazia). Todos os números ficam como exemplo. */
export async function seedListAction(input: unknown): Promise<SimpleResult> {
  const { user, membership } = await requireMember();
  if (!canEdit(membership.role)) return { status: "error", error: "notAllowed" };
  const request = seedInput.safeParse(input);
  if (!request.success) return { status: "error", error: "generic" };
  const list = LISTS[request.data.kind as ListKind];
  const db = await createClient();
  const { count, error } = await db
    .from(list.table as "ppe_items")
    .select("id", { count: "exact", head: true })
    .eq("organization_id", membership.orgId)
    .is("deleted_at", null);
  if (error) return { status: "error", error: "generic" };
  if ((count ?? 0) > 0) return { status: "error", error: "alreadyExists" };
  const rows = list.seed().map(({ row }, i) => ({
    ...row,
    organization_id: membership.orgId,
    created_by: user.id,
    sort_order: i + 1,
    example_fields: [...list.exampleKeys],
  }));
  const { error: insertError } = await db.from(list.table as "ppe_items").insert(rows as never);
  if (insertError) return { status: "error", error: "generic" };
  revalidate();
  return { status: "success" };
}

// ───────────────────────── Remover e desfazer ─────────────────────────

const removable = z.object({
  kind: z.enum(["drone", "ppe", "support"]),
  id,
});
const TABLE_OF = {
  drone: "drones",
  ppe: "ppe_items",
  support: "support_gear",
} as const satisfies Record<string, SoftTable>;

/** Remove (de mentirinha) um drone, EPI ou item de apoio; "Desfazer" traz de volta por 10 s na tela. */
export async function removeItemAction(input: unknown): Promise<SimpleResult> {
  const { membership } = await requireMember();
  if (!canEdit(membership.role)) return { status: "error", error: "notAllowed" };
  const request = removable.safeParse(input);
  if (!request.success) return { status: "error", error: "generic" };
  const error = await softDelete(
    await createClient(),
    TABLE_OF[request.data.kind],
    membership.orgId,
    request.data.id,
  );
  if (error) return { status: "error", error };
  revalidate();
  return { status: "success" };
}

export async function restoreItemAction(input: unknown): Promise<SimpleResult> {
  const { membership } = await requireMember();
  if (!canEdit(membership.role)) return { status: "error", error: "notAllowed" };
  const request = removable.safeParse(input);
  if (!request.success) return { status: "error", error: "generic" };
  const error = await restoreRow(
    await createClient(),
    TABLE_OF[request.data.kind],
    membership.orgId,
    request.data.id,
  );
  // Outro drone ocupou o lugar enquanto este estava removido: a regra de "até 3" vale também ao desfazer.
  if (error) return { status: "error", error: error === "conflict" ? "limitReached" : error };
  revalidate();
  return { status: "success" };
}
