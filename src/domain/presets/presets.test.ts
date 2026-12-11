import { describe, expect, it } from "vitest";
import { exampleEquipment } from "@/domain/calc/examples";
import { droneFormSchema, mappingDroneFormSchema } from "@/domain/cadastros/equipment";
import {
  brDate,
  findPreset,
  findSprayPreset,
  MAPPING_PRESETS,
  presetDraft,
  presetSourceNote,
  SPRAY_PRESETS,
  type DronePreset,
} from "./index";

const ALL: readonly DronePreset[] = [...SPRAY_PRESETS, ...MAPPING_PRESETS];
const OFFICIAL_HOSTS = ["ag.dji.com", "www.dji.com", "enterprise.dji.com"];

describe("modelos de equipamento (presets)", () => {
  it("são os 4 Agras e os 2 Mavic combinados", () => {
    expect(SPRAY_PRESETS.map((p) => p.name)).toEqual([
      "DJI Agras T70P",
      "DJI Agras T50",
      "DJI Agras T40",
      "DJI Agras T25",
    ]);
    expect(MAPPING_PRESETS.map((p) => p.name)).toEqual([
      "DJI Mavic 3 Enterprise",
      "DJI Mavic 3 Multispectral",
    ]);
    expect(new Set(ALL.map((p) => p.key)).size).toBe(ALL.length);
  });

  it("cada modelo cita uma página oficial (https) e a data da consulta", () => {
    for (const p of ALL) {
      const url = new URL(p.sourceUrl);
      expect(url.protocol, p.key).toBe("https:");
      expect(OFFICIAL_HOSTS, p.key).toContain(url.host);
      expect(p.consultedOn, p.key).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(p.edition.length, p.key).toBeGreaterThan(0);
    }
  });

  it("todo número publicado traz a frase da página que o mostra", () => {
    for (const p of SPRAY_PRESETS) {
      expect(p.tankL.shownAs).toContain(String(p.tankL.value).replace(".", ","));
      expect(p.swathM.shownAs.length).toBeGreaterThan(10);
    }
    for (const p of MAPPING_PRESETS) {
      expect(p.maxFlightMin.shownAs).toContain(String(p.maxFlightMin.value));
      expect(p.hoverMin.shownAs).toContain(String(p.hoverMin.value));
    }
  });

  it("nunca guarda preço (varia por revenda)", () => {
    const text = JSON.stringify(ALL);
    expect(text).not.toMatch(/"(price|preco|preço|purchasePrice|cost)/i);
  });

  it("os números fazem sentido (tanque > 0, faixa mínima ≤ máxima)", () => {
    for (const p of SPRAY_PRESETS) {
      expect(p.tankL.value).toBeGreaterThan(0);
      const { minM, maxM } = p.swathM.value;
      expect(maxM).toBeGreaterThan(0);
      if (minM !== null) expect(minM).toBeLessThanOrEqual(maxM);
      for (const b of p.batteries) {
        if (b.capacityMah !== null) expect(b.capacityMah).toBeGreaterThan(0);
      }
    }
  });

  it("registra o que o fabricante não publica (continua exemplo na tela)", () => {
    for (const p of SPRAY_PRESETS) {
      expect(p.notPublished).toEqual(
        expect.arrayContaining(["speedKmh", "enduranceMin", "batteryCycles"]),
      );
    }
    for (const p of MAPPING_PRESETS) {
      expect(p.notPublished).toEqual(expect.arrayContaining(["batteryCycles", "haPerHour"]));
    }
  });

  it("a divergência do T25 (15000 × 30000 mAh) fica registrada e a capacidade fica em branco", () => {
    const t25 = findSprayPreset("dji-agras-t25")!;
    expect(t25.batteries[0].capacityMah).toBeNull();
    expect(t25.batteries[0].note).toMatch(/15000.*30000/);
  });
});

describe("presetDraft", () => {
  it("drone de pulverização: só nome e tanque, e o tanque fica a confirmar", () => {
    const t70p = findSprayPreset("dji-agras-t70p")!;
    const draft = presetDraft(t70p);
    expect(draft).toMatchObject({ name: "DJI Agras T70P", tankL: 70, confirmFields: ["tankL"] });
    expect(Object.keys(draft).sort()).toEqual(["confirmFields", "name", "sourceNote", "tankL"]);
  });

  it("drone de mapeamento: só o nome, nada a confirmar", () => {
    const draft = presetDraft(findPreset("dji-mavic-3-multispectral")!);
    expect(draft.name).toBe("DJI Mavic 3 Multispectral");
    expect(draft.confirmFields).toEqual([]);
    expect("tankL" in draft).toBe(false);
  });

  it("juntando o modelo com os exemplos, o formulário aceita", () => {
    const base = exampleEquipment.sprayDrones[0];
    for (const p of SPRAY_PRESETS) {
      const d = presetDraft(p);
      const { id: _id, battery: _battery, ...rest } = base;
      void _id;
      void _battery;
      const r = droneFormSchema.safeParse({ ...rest, name: d.name, tankL: d.tankL });
      expect(r.success, p.key).toBe(true);
    }
    for (const p of MAPPING_PRESETS) {
      const r = mappingDroneFormSchema.safeParse({
        ...exampleEquipment.mappingDrone,
        name: presetDraft(p).name,
      });
      expect(r.success, p.key).toBe(true);
    }
  });

  it("a nota da fonte diz de onde veio, quando e que é a confirmar", () => {
    const note = presetSourceNote(findPreset("dji-agras-t50")!);
    expect(note).toContain("ag.dji.com/t50/specs");
    expect(note).toContain("11/12/2026");
    expect(note).toContain("A confirmar com o fabricante");
  });

  it("brDate converte a data para o formato do Brasil", () => {
    expect(brDate("2026-01-05")).toBe("05/01/2026");
  });

  it("chave desconhecida não acha nada", () => {
    expect(findPreset("nao-existe")).toBeUndefined();
    expect(findPreset(null)).toBeUndefined();
    expect(findSprayPreset("dji-mavic-3-enterprise")).toBeUndefined();
  });
});
