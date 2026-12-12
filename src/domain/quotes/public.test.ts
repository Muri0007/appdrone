import { describe, expect, it } from "vitest";
import messages from "../../../messages/pt-BR.json";
import { exampleEquipment, exampleJob, exampleSettings } from "@/domain/calc/examples";
import { computeJob } from "@/engine";
import { buildQuoteDocument, type Translate } from "./document";
import { defaultQuoteOptions } from "./options";
import { checkAccept, checkAdjust, parsePublicLookup, QUOTE_TOKEN_RE } from "./public";
import { defaultQuoteSettings } from "./settings";

const t: Translate = (key, values = {}) =>
  (messages.quotes.doc as Record<string, string>)[key].replace(/\{(\w+)\}/g, (_, k: string) =>
    String(values[k]),
  );
const settings = defaultQuoteSettings();
const result = computeJob({ job: exampleJob }, exampleSettings, exampleEquipment);
const document = buildQuoteDocument({
  issuedOn: "2026-12-12",
  company: { name: "Empresa", taxId: null, state: "MT", hasLogo: true },
  settings,
  clientName: "Fazenda Exemplo",
  propertyName: "Talhão 3",
  cropTarget: null,
  quote: result.quote,
  included: { mapping: true, visit: false, monitoring: false, products: false },
  paymentTermDays: 30,
  options: defaultQuoteOptions(settings),
  t,
});
const view = {
  linkRevoked: false,
  status: "issued",
  number: 7,
  version: 2,
  snapshot: document,
  validUntil: "2026-12-19",
  issuedAt: "2026-12-12T13:00:00Z",
  logoPath: "org/quote-1.png",
  acceptance: null,
};

describe("QUOTE_TOKEN_RE", () => {
  it("aceita 43 caracteres base64url e recusa o resto", () => {
    expect(QUOTE_TOKEN_RE.test("a".repeat(43))).toBe(true);
    for (const bad of [
      "",
      "a".repeat(42),
      "a".repeat(44),
      `${"a".repeat(42)}=`,
      `${"a".repeat(42)}/`,
    ]) {
      expect(QUOTE_TOKEN_RE.test(bad), bad).toBe(false);
    }
  });
});

describe("checkAccept", () => {
  it("nome e a caixa marcada bastam; documento é opcional", () => {
    expect(checkAccept({ name: "  João   da Silva ", taxId: "", agree: true })).toEqual({
      ok: true,
      value: { name: "João da Silva", taxId: null },
    });
  });
  it("CPF válido entra só com números; inválido é recusado", () => {
    expect(checkAccept({ name: "Ana", taxId: "529.982.247-25", agree: true })).toEqual({
      ok: true,
      value: { name: "Ana", taxId: "52998224725" },
    });
    expect(checkAccept({ name: "Ana", taxId: "111.111.111-11", agree: true })).toEqual({
      ok: false,
      fields: { taxId: "invalid" },
    });
  });
  it("aceita CNPJ válido (inclusive o alfanumérico)", () => {
    const r = checkAccept({ name: "Ana", taxId: "11.222.333/0001-81", agree: true });
    expect(r).toMatchObject({ ok: true, value: { taxId: "11222333000181" } });
  });
  it("nome curto, nome enorme e caixa desmarcada dão um erro por campo", () => {
    expect(checkAccept({ name: "A", taxId: "", agree: false })).toEqual({
      ok: false,
      fields: { name: "required", agree: "required" },
    });
    expect(checkAccept({ name: "x".repeat(121), taxId: "", agree: true })).toEqual({
      ok: false,
      fields: { name: "tooLong" },
    });
  });
});

describe("checkAdjust", () => {
  it("nome e mensagem (3 a 500 letras)", () => {
    expect(checkAdjust({ name: "João", message: " Baixar o preço " })).toEqual({
      ok: true,
      value: { name: "João", message: "Baixar o preço" },
    });
    expect(checkAdjust({ name: "J", message: "ab" })).toEqual({
      ok: false,
      fields: { name: "required", message: "required" },
    });
    expect(checkAdjust({ name: "João", message: "x".repeat(501) })).toEqual({
      ok: false,
      fields: { message: "tooLong" },
    });
  });
});

describe("parsePublicLookup", () => {
  it("nada, lixo ou formato errado = não encontrado", () => {
    for (const bad of [null, undefined, 3, "x", {}, { linkRevoked: "sim" }]) {
      expect(parsePublicLookup(bad), String(bad)).toEqual({ kind: "notFound" });
    }
  });
  it("link desativado devolve só o nome da empresa", () => {
    expect(parsePublicLookup({ linkRevoked: true, companyName: "Empresa" })).toEqual({
      kind: "revoked",
      companyName: "Empresa",
    });
  });
  it("proposta válida: documento, situação e se há logotipo (o caminho não sai)", () => {
    const r = parsePublicLookup(view);
    expect(r.kind).toBe("ok");
    if (r.kind !== "ok") return;
    expect(r.quote).toMatchObject({ number: 7, version: 2, status: "issued", hasLogo: true });
    expect(r.quote.document.total.amount).toBe(24000);
    expect(JSON.stringify(r.quote)).not.toContain("org/quote-1.png");
    expect(r.logoPath).toBe("org/quote-1.png");
  });
  it("documento fora do schema estrito (campo a mais, custo) = não encontrado", () => {
    const withCost = { ...view, snapshot: { ...document, totalCost: 10780.94 } };
    expect(parsePublicLookup(withCost)).toEqual({ kind: "notFound" });
  });
  it("aceite vem com nome e hora", () => {
    const r = parsePublicLookup({
      ...view,
      status: "accepted",
      acceptance: { name: "João", at: "2026-12-12T13:41:00Z" },
    });
    expect(r).toMatchObject({
      kind: "ok",
      quote: { status: "accepted", acceptance: { name: "João" } },
    });
  });
});
