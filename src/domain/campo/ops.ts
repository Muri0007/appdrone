/*
 * Operações da fila do celular (F7). Os campos e os tetos são os mesmos das colunas do banco
 * (supabase/migrations/20261213100000_campo.sql); os tetos barram lixo, não são regra de negócio.
 */
import { z } from "zod";

export const FIELD_KINDS = ["field_log", "application", "extra"] as const;
export type FieldKind = (typeof FIELD_KINDS)[number];
export const WEATHER = ["good", "strong_wind", "rain", "stopped_weather"] as const;

export const SYNC_BATCH_MAX = 50;

const day = z.iso.date();
const uuid = z.uuid();
const num = (max: number, min = 0) => z.number().min(min).max(max);
const optional = (max: number, min = 0) => num(max, min).nullable();
const text = (max: number) => z.string().max(max);

const fieldLog = z.strictObject({
  day,
  is_field_day: z.boolean(),
  is_travel_day: z.boolean(),
  hectares: num(100000),
  spray_flight_h: num(24),
  mapping_flight_h: num(24),
  crew_hours: num(24),
  battery_cycles: num(1000),
  generator_diesel_l: num(10000),
  vehicle_diesel_l: num(10000),
  km: num(5000),
  weather: z.enum(WEATHER).nullable(),
  notes: text(500),
});

const application = z.strictObject({
  day,
  plot: text(80),
  product: text(120),
  dose_per_ha: optional(100000),
  spray_l_ha: optional(10000),
  area_ha: optional(100000),
  flights: optional(1000),
  flight_h: optional(24),
  height_m: optional(200),
  speed_ms: optional(100),
  swath_m: optional(100),
  temp_c: optional(70, -30),
  humidity_pct: optional(100),
  wind_kmh: optional(300),
  notes: text(500),
});

const extra = z.strictObject({
  occurred_on: day,
  description: text(200).refine((v) => v.trim().length > 0),
  category: z
    .enum([
      "water_food",
      "fuel",
      "repairs",
      "materials",
      "extra_labor",
      "tolls_freight_lodging",
      "other",
    ])
    .nullable(),
  stage: z.enum(["before", "during", "after"]),
  amount: num(99999999),
  note: text(500),
});

const shapes = { field_log: fieldLog, application, extra } as const;
/** O que um lançamento novo precisa trazer; o resto tem padrão no banco. */
const REQUIRED = {
  field_log: ["day"],
  application: ["day"],
  extra: ["occurred_on", "description", "stage", "amount"],
} as const;

/** Campos que a pessoa edita, na ordem das telas (usados na mescla e no conflito). */
export const EDITABLE_FIELDS: Record<FieldKind, readonly string[]> = {
  field_log: Object.keys(fieldLog.shape),
  application: Object.keys(application.shape),
  extra: Object.keys(extra.shape),
};

/** Como um registro nasce, para comparar quando o mesmo dia foi lançado em dois aparelhos. */
export const EMPTY_VALUES: Record<FieldKind, Record<string, unknown>> = {
  field_log: {
    is_field_day: true,
    is_travel_day: false,
    hectares: 0,
    spray_flight_h: 0,
    mapping_flight_h: 0,
    crew_hours: 0,
    battery_cycles: 0,
    generator_diesel_l: 0,
    vehicle_diesel_l: 0,
    km: 0,
    weather: null,
    notes: "",
  },
  application: { plot: "", product: "", notes: "" },
  extra: { category: null, note: "" },
};

/** Campos fora do limite, para mostrar o erro no formulário antes de guardar. */
export function invalidFields(kind: FieldKind, data: Record<string, unknown>): string[] {
  const parsed = shapes[kind].partial().safeParse(data);
  return parsed.success ? [] : [...new Set(parsed.error.issues.map((i) => String(i.path[0])))];
}

export const opSchema = z
  .strictObject({
    opId: uuid,
    kind: z.enum(FIELD_KINDS),
    action: z.enum(["create", "update", "delete"]),
    entityId: uuid,
    jobId: uuid,
    baseVersion: z.number().int().min(1).nullable(),
    data: z.record(z.string(), z.unknown()),
  })
  .superRefine((op, ctx) => {
    if (op.action === "delete") return;
    const parsed = shapes[op.kind].partial().safeParse(op.data);
    const missing =
      op.action === "create" && REQUIRED[op.kind].some((key) => op.data[key] === undefined);
    if (!parsed.success || missing) {
      ctx.addIssue({ code: "custom", message: "dados inválidos", path: ["data"] });
    }
  });
export type FieldOp = z.infer<typeof opSchema>;

/** O lote é conferido por fora e cada operação por dentro: uma ruim não derruba as outras. */
export const syncRequestSchema = z.strictObject({
  ops: z.array(z.unknown()).min(1).max(SYNC_BATCH_MAX),
});

export type OpStatus = "applied" | "conflict" | "rejected";
export type OpResult = {
  opId: string;
  status: OpStatus;
  reason?: string;
  record?: Record<string, unknown>;
};
