import { describe, expect, it } from "vitest";
import { invalidFields, opSchema, syncRequestSchema } from "./ops";

const ids = {
  opId: "0b000000-0000-4000-8000-000000000001",
  entityId: "0e000000-0000-4000-8000-000000000001",
  jobId: "00000000-0000-4000-8000-000000000001",
};
const log = (data: object, extra: object = {}) => ({
  ...ids,
  kind: "field_log",
  action: "create",
  baseVersion: null,
  data,
  ...extra,
});
const ok = (op: unknown) => opSchema.safeParse(op).success;

describe("operação da fila do celular", () => {
  it("aceita um dia com hectares", () => {
    expect(ok(log({ day: "2026-12-12", hectares: 86 }))).toBe(true);
  });
  it("criar exige o dia", () => {
    expect(ok(log({ hectares: 86 }))).toBe(false);
    expect(ok(log({ day: "12/12/2026", hectares: 86 }))).toBe(false);
  });
  it("editar manda só o que mudou", () => {
    expect(ok(log({ hectares: 90 }, { action: "update", baseVersion: 1 }))).toBe(true);
  });
  it("recusa número negativo, acima do teto ou que não é número", () => {
    for (const hectares of [-1, 100001, "86", Number.NaN]) {
      expect(ok(log({ day: "2026-12-12", hectares }))).toBe(false);
    }
  });
  it("recusa campo que o aparelho não pode definir", () => {
    expect(ok(log({ day: "2026-12-12", organization_id: ids.jobId }))).toBe(false);
    expect(ok(log({ day: "2026-12-12", version: 9 }))).toBe(false);
  });
  it("imprevisto criado exige descrição, etapa e valor", () => {
    const extra = { ...log({ occurred_on: "2026-12-12" }), kind: "extra" };
    expect(ok(extra)).toBe(false);
    expect(
      ok({
        ...extra,
        data: { occurred_on: "2026-12-12", description: "Diesel", stage: "during", amount: 120 },
      }),
    ).toBe(true);
  });
  it("aplicação aceita campo não anotado (nulo)", () => {
    const app = { ...log({ day: "2026-12-12", area_ha: null, plot: "T3" }), kind: "application" };
    expect(ok(app)).toBe(true);
  });
  it("lote: de 1 a 50 operações, cada uma conferida depois", () => {
    expect(syncRequestSchema.safeParse({ ops: [] }).success).toBe(false);
    expect(syncRequestSchema.safeParse({ ops: Array(51).fill({}) }).success).toBe(false);
    expect(syncRequestSchema.safeParse({ ops: [{}] }).success).toBe(true);
  });
});

describe("conferência antes de salvar no aparelho", () => {
  it("diz quais campos estão fora do limite", () => {
    expect(invalidFields("field_log", { day: "2026-12-12", crew_hours: 30, km: 10 })).toEqual([
      "crew_hours",
    ]);
    expect(invalidFields("application", { day: "", humidity_pct: 101 }).sort()).toEqual([
      "day",
      "humidity_pct",
    ]);
    expect(invalidFields("field_log", { day: "2026-12-12", hectares: 86 })).toEqual([]);
  });
});
