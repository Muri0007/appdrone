import fc from "fast-check";
import { describe, expect, it } from "vitest";
import messages from "../../../messages/pt-BR.json";
import { exampleEquipment, exampleJob, exampleSettings } from "@/domain/calc/examples";
import { computeJob } from "@/engine";
import {
  buildQuoteDocument,
  FORBIDDEN_KEY_PATTERN,
  parseQuoteDocument,
  quoteDocumentSchema,
  toCents,
  type QuoteDocInput,
  type Translate,
} from "./document";
import { defaultQuoteOptions } from "./options";
import { defaultQuoteSettings } from "./settings";

/** Tradutor de mentira que lê o catálogo de verdade (confere que as chaves existem). */
const t: Translate = (key, values = {}) => {
  const text = (messages.quotes.doc as Record<string, string>)[key];
  if (text === undefined) throw new Error(`falta quotes.doc.${key}`);
  return text.replace(/\{(\w+)\}/g, (_, k: string) => String(values[k]));
};

const result = computeJob({ job: exampleJob }, exampleSettings, exampleEquipment);
const settings = defaultQuoteSettings();

const base = (over: Partial<QuoteDocInput> = {}): QuoteDocInput => ({
  issuedOn: "2026-12-12",
  company: {
    name: "Empresa Exemplo Agro Drone Ltda",
    taxId: "00000000000191",
    state: "MT",
    hasLogo: true,
  },
  settings,
  clientName: "Fazenda Exemplo",
  propertyName: "Talhão 3",
  cropTarget: "Soja · fungicida",
  quote: result.quote,
  included: { mapping: true, visit: false, monitoring: false, products: false },
  paymentTermDays: exampleSettings.paymentTermDays,
  options: defaultQuoteOptions(settings),
  t,
  ...over,
});

/** Todas as chaves (em qualquer nível) e todos os números do documento. */
function walk(value: unknown, keys: string[] = [], numbers: number[] = []) {
  if (typeof value === "number") numbers.push(value);
  else if (Array.isArray(value)) value.forEach((v) => walk(v, keys, numbers));
  else if (value && typeof value === "object") {
    for (const [k, v] of Object.entries(value)) {
      keys.push(k);
      walk(v, keys, numbers);
    }
  }
  return { keys, numbers };
}

describe("documento do cliente: o serviço de exemplo da planilha", () => {
  const doc = buildQuoteDocument(base());

  it("valor total = área × preço por hectare adotado (aba Orçamento: C20 × E20 = F20)", () => {
    expect(doc.application.quantity).toBe(result.quote.areaHa);
    expect(doc.application.unitPrice).toBe(toCents(result.pricing.adoptedPricePerHa));
    expect(doc.application.amount).toBe(toCents(result.quote.total));
    expect(doc.total.amount).toBe(doc.application.amount);
    expect(doc.service.fieldDays).toBe(result.quote.fieldDays);
  });

  it("as frases da planilha (C21 a C24, C28, C29) saem iguais", () => {
    const by = Object.fromEntries(doc.inclusions.map((i) => [i.key, i.status]));
    expect(by).toEqual({
      mapping: "Incluso no valor",
      visit: "Não contratada",
      monitoring: "Não contratado",
      products: "Fornecidos pelo contratante",
    });
    expect(doc.conditions.payment).toBe("Prazo de 30 dias após a conclusão do serviço.");
    expect(doc.conditions.validity).toBe("Esta proposta vale por 7 dias.");
    expect(doc.application.label).toBe(
      "Aplicação aérea com drone (equipe, equipamentos, deslocamento e logística)",
    );
  });

  it("o contrário das 4 frases", () => {
    const flipped = buildQuoteDocument(
      base({ included: { mapping: false, visit: true, monitoring: true, products: true } }),
    );
    const by = Object.fromEntries(flipped.inclusions.map((i) => [i.key, i.status]));
    expect(by).toEqual({
      mapping: "Não contratado",
      visit: "Inclusa no valor",
      monitoring: "Incluso no valor",
      products: "Fornecidos pela contratada e inclusos",
    });
  });

  it("NENHUM custo interno: nem o nome das chaves, nem os valores", () => {
    const { keys, numbers } = walk(doc);
    expect(keys.filter((k) => FORBIDDEN_KEY_PATTERN.test(k))).toEqual([]);
    const p = result.pricing;
    const internal = [
      p.directCost,
      p.directCostPerHa,
      p.totalCost,
      p.totalCostPerHa,
      p.minimumPrice,
      p.minimumPricePerHa,
      p.suggestedPrice,
      p.suggestedPricePerHa,
      p.suggestedPricePerFlightHour,
      p.suggestedPricePerFieldHour,
      p.ownerProfit,
      p.ownerMarginPct,
      p.pilotEarnings,
      p.contingency,
    ].map(toCents);
    for (const n of internal) expect(numbers.map(toCents)).not.toContain(n);
    const text = JSON.stringify(doc);
    expect(text).not.toMatch(/10\.?780|6\.?061|25[.,]26/);
  });

  it("validade: soma dias no calendário (virada de mês e de ano)", () => {
    expect(doc.conditions.validUntil).toBe("2026-12-19");
    const late = buildQuoteDocument(base({ issuedOn: "2026-12-28" }));
    expect(late.conditions.validUntil).toBe("2027-01-04");
    const thirty = buildQuoteDocument(
      base({ options: { ...defaultQuoteOptions(settings), validityDays: 30 } }),
    );
    expect(thirty.conditions.validity).toBe("Esta proposta vale por 30 dias.");
    expect(thirty.conditions.validUntil).toBe("2027-01-11");
  });

  it("a empresa escolhe quais linhas aparecem e a forma de pagamento", () => {
    const o = {
      ...defaultQuoteOptions(settings),
      showVisit: false,
      showProducts: false,
      paymentForm: "Pix ou boleto",
    };
    const d = buildQuoteDocument(base({ options: o }));
    expect(d.inclusions.map((i) => i.key)).toEqual(["mapping", "monitoring"]);
    expect(d.conditions.payment).toBe(
      "Prazo de 30 dias após a conclusão do serviço. Forma: Pix ou boleto.",
    );
    const none = buildQuoteDocument(
      base({ options: { ...o, showMapping: false, showMonitoring: false } }),
    );
    expect(none.inclusions).toEqual([]);
  });

  it("termos, rodapé, contato e cor vêm do modelo da empresa", () => {
    const s = {
      ...settings,
      contactPhone: "(66) 99999-0000",
      contactEmail: "contato@exemplo.com.br",
      footer: "Empresa Exemplo · Sorriso, MT",
      brandColor: "#1B4F8A" as const,
    };
    const d = buildQuoteDocument(base({ settings: s, options: defaultQuoteOptions(s) }));
    expect(d.company).toMatchObject({
      phone: "(66) 99999-0000",
      email: "contato@exemplo.com.br",
      brandColor: "#1B4F8A",
    });
    expect(d.footer).toBe("Empresa Exemplo · Sorriso, MT");
    expect(d.terms.map((x) => x.title)).toEqual([
      "Clima",
      "Contratante fornece",
      "Responsabilidade técnica",
      "Relatório",
    ]);
  });

  it("o schema é estrito: campo a mais é recusado e o documento gravado volta igual", () => {
    expect(quoteDocumentSchema.safeParse({ ...doc, totalCost: 10780.94 }).success).toBe(false);
    expect(
      quoteDocumentSchema.safeParse({ ...doc, total: { amount: 1, margin: 0.2 } }).success,
    ).toBe(false);
    expect(parseQuoteDocument(JSON.parse(JSON.stringify(doc)))).toEqual(doc);
    expect(parseQuoteDocument({ nada: true })).toBeNull();
  });
});

describe("centavos (só apresentação)", () => {
  it("arredonda para 2 casas sem mexer em valores já certos", () => {
    expect(toCents(24000)).toBe(24000);
    expect(toCents(14813.0394)).toBe(14813.04);
    expect(toCents(0.005)).toBe(0.01);
  });
});

describe("documento do cliente: propriedades", () => {
  it("para qualquer área, preço e escolha, o documento é válido, o total bate e nenhuma chave é proibida", () => {
    fc.assert(
      fc.property(
        fc.double({ min: 0.0001, max: 100_000, noNaN: true }),
        fc.double({ min: 0, max: 5_000, noNaN: true }),
        fc.boolean(),
        fc.boolean(),
        fc.boolean(),
        fc.boolean(),
        fc.integer({ min: 1, max: 90 }),
        (areaHa, price, a, b, c, d, days) => {
          const quote = { ...result.quote, areaHa, pricePerHa: price, total: areaHa * price };
          const options = {
            ...defaultQuoteOptions(settings),
            showMapping: a,
            showVisit: b,
            showMonitoring: c,
            showProducts: d,
            validityDays: days,
          };
          const doc = buildQuoteDocument(base({ quote, options }));
          expect(doc.total.amount).toBe(doc.application.amount);
          expect(doc.inclusions.length).toBe([a, b, c, d].filter(Boolean).length);
          expect(walk(doc).keys.filter((k) => FORBIDDEN_KEY_PATTERN.test(k))).toEqual([]);
          expect(parseQuoteDocument(JSON.parse(JSON.stringify(doc)))).toEqual(doc);
        },
      ),
    );
  });
});
