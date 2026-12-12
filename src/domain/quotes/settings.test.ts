import { describe, expect, it } from "vitest";
import { defaultQuoteOptions, parseQuoteOptions } from "./options";
import {
  BRAND_COLORS,
  DEFAULT_TERMS,
  defaultQuoteSettings,
  parseQuoteSettings,
  quoteSettingsSchema,
} from "./settings";

/** Contraste WCAG 2.x contra o branco. */
function contrastWithWhite(hex: string): number {
  const lin = (c: number) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
  const [r, g, b] = [1, 3, 5].map((i) => lin(parseInt(hex.slice(i, i + 2), 16) / 255));
  const lum = 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
  return 1.05 / (lum + 0.05);
}

describe("cores da empresa", () => {
  it("as 6 cores passam de 4,5:1 contra o branco (texto branco no botão e no total)", () => {
    expect(BRAND_COLORS).toHaveLength(6);
    for (const c of BRAND_COLORS) expect(contrastWithWhite(c), c).toBeGreaterThanOrEqual(4.5);
  });
  it("cor fora da lista é recusada", () => {
    expect(quoteSettingsSchema.safeParse({ brandColor: "#FFD400" }).success).toBe(false);
    expect(quoteSettingsSchema.safeParse({ brandColor: "#1B4F8A" }).success).toBe(true);
  });
});

describe("modelo da empresa", () => {
  it("padrão: validade de 7 dias, os 4 termos da planilha, ainda não revisados", () => {
    const s = defaultQuoteSettings();
    expect(s.validityDays).toBe(7);
    expect(s.termsReviewed).toBe(false);
    expect(s.terms.map((t) => t.title)).toEqual(DEFAULT_TERMS.map((t) => t.title));
    expect(s.terms).not.toBe(DEFAULT_TERMS); // cópia: editar não mexe no modelo
  });
  it("limites e e-mail", () => {
    expect(quoteSettingsSchema.safeParse({ validityDays: 0 }).success).toBe(false);
    expect(quoteSettingsSchema.safeParse({ validityDays: 91 }).success).toBe(false);
    expect(quoteSettingsSchema.safeParse({ validityDays: 7.5 }).success).toBe(false);
    expect(quoteSettingsSchema.safeParse({ contactEmail: "sem-arroba" }).success).toBe(false);
    expect(quoteSettingsSchema.safeParse({ contactEmail: "a@b.co" }).success).toBe(true);
    expect(
      quoteSettingsSchema.safeParse({ terms: Array(9).fill({ title: "a", text: "b" }) }).success,
    ).toBe(false);
    expect(quoteSettingsSchema.safeParse({ terms: [{ title: "", text: "b" }] }).success).toBe(
      false,
    );
  });
  it("lê JSON gravado: o que falta ou está inválido volta ao padrão", () => {
    expect(parseQuoteSettings(null)).toEqual(defaultQuoteSettings());
    expect(parseQuoteSettings({ validityDays: 999 })).toEqual(defaultQuoteSettings());
    expect(parseQuoteSettings({ validityDays: 15, footer: "  Sorriso, MT " })).toMatchObject({
      validityDays: 15,
      footer: "Sorriso, MT",
    });
  });
});

describe("opções do rascunho", () => {
  const s = { ...defaultQuoteSettings(), validityDays: 10, paymentForm: "Pix" };
  it("rascunho novo: tudo aparece, com a validade e o pagamento da empresa", () => {
    expect(defaultQuoteOptions(s)).toEqual({
      showMapping: true,
      showVisit: true,
      showMonitoring: true,
      showProducts: true,
      validityDays: 10,
      paymentForm: "Pix",
      notes: "",
    });
  });
  it("lê as opções gravadas; campo inválido volta ao padrão sem derrubar os outros", () => {
    const o = parseQuoteOptions(
      { showVisit: false, validityDays: 500, notes: "Aplicar de manhã", extra: 1 },
      s,
    );
    expect(o.showVisit).toBe(false);
    expect(o.validityDays).toBe(10);
    expect(o.notes).toBe("Aplicar de manhã");
    expect(parseQuoteOptions(null, s)).toEqual(defaultQuoteOptions(s));
    expect(parseQuoteOptions("lixo", s)).toEqual(defaultQuoteOptions(s));
  });
});
