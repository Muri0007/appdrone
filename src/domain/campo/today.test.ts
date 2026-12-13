import { describe, expect, it } from "vitest";
import { todayView } from "./today";

const rec = (
  kind: "field_log" | "application" | "extra",
  id: string,
  data: object,
  jobId = "j1",
) => ({
  key: `${kind}:${id}`,
  kind,
  id,
  jobId,
  data: data as Record<string, unknown>,
  deleted: false,
});
const records = [
  rec("field_log", "a", { day: "2026-12-10", hectares: 40 }),
  rec("field_log", "b", { day: "2026-12-12", hectares: 46 }),
  rec("application", "c", { day: "2026-12-12", area_ha: 46 }),
  rec("extra", "d", { occurred_on: "2026-12-12", amount: 120 }),
  rec("field_log", "x", { day: "2026-12-12", hectares: 999 }, "outro"),
];

describe("resumo do dia na tela do campo", () => {
  const view = todayView(records, [], "j1", "2026-12-12");
  it("mostra os hectares do dia e o total do serviço, só do serviço escolhido", () => {
    expect(view.todayLog?.id).toBe("b");
    expect(view.dayHa).toBe(46);
    expect(view.doneHa).toBe(86);
  });
  it("lista o que é de hoje: diário, aplicação e imprevisto", () => {
    expect(view.entries.map((e) => e.id)).toEqual(["b", "c", "d"]);
    expect(view.entries.every((e) => e.status === "sent")).toBe(true);
  });
  it("sem lançamento hoje, o número do dia fica vazio (não é zero)", () => {
    expect(todayView(records, [], "j1", "2026-12-13").dayHa).toBeNull();
  });
  it("marca pendente, recusado e conflito, e traz os antigos com problema", () => {
    const ops = [
      { key: "field_log:a", state: "rejected" as const, createdAt: 1 },
      { key: "field_log:b", state: "queued" as const, createdAt: 2 },
      { key: "application:c", state: "conflict" as const, createdAt: 3 },
    ];
    const out = todayView(records, ops, "j1", "2026-12-12");
    expect(out.entries.map((e) => [e.id, e.status])).toEqual([
      ["b", "pending"],
      ["c", "conflict"],
      ["d", "sent"],
      ["a", "rejected"],
    ]);
  });
  it("apagado esperando envio não conta nem aparece", () => {
    const gone = [{ ...records[1], deleted: true }];
    expect(todayView(gone, [], "j1", "2026-12-12")).toMatchObject({ dayHa: null, doneHa: 0 });
  });
});
