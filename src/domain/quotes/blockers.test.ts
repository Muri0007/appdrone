import { describe, expect, it } from "vitest";
import { emitBlockers, emitWarnings, examplesInUse, marksOf, type ExampleMarks } from "./blockers";
import { isLikelyBot, formatQuoteNumber, whatsappPhone, whatsappUrl } from "./share";

const clean: ExampleMarks = {
  settings: 0,
  noGenerator: false,
  drones: [{ id: "d1", name: "T70P", flags: 0, kitFlags: 0 }],
  generator: 0,
  vehicle: 0,
  mappingDrone: 0,
  ppe: 0,
  support: 0,
};
const use = (
  over: Partial<ExampleMarks>,
  extra: { dronesInUse?: string[]; mapping?: boolean } = {},
) =>
  examplesInUse({
    dronesInUse: extra.dronesInUse ?? ["d1"],
    mapping: extra.mapping ?? false,
    marks: { ...clean, ...over },
  });

describe("valores de exemplo que o serviço usa", () => {
  it("nada de exemplo = nada bloqueia", () => {
    expect(use({})).toEqual([]);
  });
  it("conta Parâmetros, drone usado (com o kit de baterias), veículo, EPIs e apoio", () => {
    const out = use({
      settings: 16,
      drones: [{ id: "d1", name: "T70P", flags: 2, kitFlags: 1 }],
      vehicle: 3,
      ppe: 4,
      support: 5,
    });
    expect(out.map((u) => [u.area, u.count])).toEqual([
      ["settings", 16],
      ["drones", 3],
      ["vehicle", 3],
      ["ppe", 4],
      ["support", 5],
    ]);
    expect(out.find((u) => u.area === "drones")?.names).toEqual(["T70P"]);
    expect(out.every((u) => u.href.startsWith("/mais/"))).toBe(true);
  });
  it("drone que o serviço não usa, gerador que a empresa não tem e drone de mapeamento sem mapear não contam", () => {
    const marks = {
      drones: [
        { id: "d1", name: "T70P", flags: 0, kitFlags: 0 },
        { id: "d2", name: "T50", flags: 5, kitFlags: 2 },
      ],
      generator: 4,
      noGenerator: true,
      mappingDrone: 6,
    };
    expect(use(marks)).toEqual([]);
    expect(use(marks, { mapping: true }).map((u) => u.area)).toEqual(["mapping"]);
    expect(use({ ...marks, noGenerator: false }).map((u) => u.area)).toEqual(["generator"]);
    expect(use(marks, { dronesInUse: ["d1", "d2"] }).map((u) => u.area)).toEqual(["drones"]);
  });
});

describe("contagem de exemplos por cadastro", () => {
  it("soma as marcas de cada cadastro; sem cadastro = nulo", () => {
    const f = (...flags: string[]) => ({ flags });
    expect(
      marksOf({
        settings: { flags: ["a", "b", "c"], noGenerator: true },
        drones: [
          { id: "d1", values: { name: "T70P" }, flags: ["x"], kit: f("k1", "k2") },
          { id: "d2", values: { name: "T50" }, flags: [], kit: null },
        ],
        generator: null,
        vehicle: f("v"),
        mapping: f(),
        ppe: [f("p1"), f("p2", "p3")],
        support: [],
      }),
    ).toEqual({
      settings: 3,
      noGenerator: true,
      drones: [
        { id: "d1", name: "T70P", flags: 1, kitFlags: 2 },
        { id: "d2", name: "T50", flags: 0, kitFlags: 0 },
      ],
      generator: null,
      vehicle: 1,
      mappingDrone: 0,
      ppe: 3,
      support: 0,
    });
  });
});

describe("o que impede de emitir", () => {
  const ok = { status: "draft" as const, clientId: "c", propertyId: "p", calculable: true };
  it("serviço completo e sem exemplo: pode emitir", () => {
    expect(emitBlockers({ job: ok, examples: [] })).toEqual([]);
    expect(emitBlockers({ job: { ...ok, status: "approved" }, examples: [] })).toEqual([]);
  });
  it("cada falta aparece, na ordem", () => {
    const blockers = emitBlockers({
      job: { status: "in_progress", clientId: null, propertyId: null, calculable: false },
      gaps: ["battery", "generator"],
      examples: use({ settings: 2 }),
    });
    expect(blockers.map((b) => b.kind)).toEqual([
      "jobStatus",
      "client",
      "property",
      "incomplete",
      "gap",
      "gap",
      "examples",
    ]);
    expect(blockers.filter((b) => b.kind === "gap")).toEqual([
      { kind: "gap", gap: "battery", href: "/mais/equipamentos/drones" },
      { kind: "gap", gap: "generator", href: "/mais/equipamentos/gerador" },
    ]);
  });
  it("serviço que o motor não calcula (campo obrigatório vazio) bloqueia", () => {
    expect(emitBlockers({ job: { ...ok, calculable: false }, examples: [] })).toEqual([
      { kind: "incomplete" },
    ]);
  });
  it("avisos que não bloqueiam", () => {
    expect(emitWarnings({ priceStatus: "ok", logoPath: "a/logo.png" })).toEqual([]);
    expect(emitWarnings({ priceStatus: "loss", logoPath: null })).toEqual([{ kind: "loss" }]);
    expect(emitWarnings({ priceStatus: "below_target", logoPath: "a/logo.jpg" })).toEqual([
      { kind: "belowTarget" },
    ]);
    expect(emitWarnings({ priceStatus: null, logoPath: "a/logo.webp" })).toEqual([
      { kind: "logoFormat" },
    ]);
  });
});

describe("compartilhar", () => {
  it("número da proposta com 4 dígitos", () => {
    expect(formatQuoteNumber(7)).toBe("0007");
    expect(formatQuoteNumber(12345)).toBe("12345");
  });
  it("telefone do WhatsApp: com DDD vira 55 + número; qualquer outra coisa abre sem destinatário", () => {
    expect(whatsappPhone("(66) 99999-0000")).toBe("5566999990000");
    expect(whatsappPhone("66 3333-0000")).toBe("556633330000");
    expect(whatsappPhone("+55 66 99999-0000")).toBe("5566999990000");
    expect(whatsappPhone("0 66 99999-0000")).toBe("5566999990000");
    expect(whatsappPhone("99999-0000")).toBeNull();
    expect(whatsappPhone("")).toBeNull();
    expect(whatsappPhone(null)).toBeNull();
  });
  it("o texto vai codificado na URL", () => {
    expect(whatsappUrl("(66) 99999-0000", "Olá, João! Veja: https://x.com/p/abc")).toBe(
      "https://wa.me/5566999990000?text=Ol%C3%A1%2C%20Jo%C3%A3o!%20Veja%3A%20https%3A%2F%2Fx.com%2Fp%2Fabc",
    );
    expect(whatsappUrl(null, "oi")).toBe("https://wa.me/?text=oi");
  });
  it("robô de pré-visualização não conta como visita", () => {
    expect(isLikelyBot("WhatsApp/2.23.20 A")).toBe(true);
    expect(isLikelyBot("facebookexternalhit/1.1")).toBe(true);
    expect(isLikelyBot("Mozilla/5.0 (compatible; Googlebot/2.1)")).toBe(true);
    expect(isLikelyBot("")).toBe(true);
    expect(isLikelyBot(null)).toBe(true);
    expect(
      isLikelyBot(
        "Mozilla/5.0 (Linux; Android 14; SM-S911B) AppleWebKit/537.36 Chrome/126.0 Mobile Safari/537.36",
      ),
    ).toBe(false);
    expect(
      isLikelyBot(
        "Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148 Safari/604.1",
      ),
    ).toBe(false);
  });
});
