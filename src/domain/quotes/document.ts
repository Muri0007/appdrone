/**
 * Documento do cliente (F6, docs/F6-PLANO.md decisão 2): **só o que o cliente vê**. É isto que a proposta guarda ao ser
 * emitida (`quotes.snapshot`), que o link público lê e que o PDF desenha. Nenhum custo, margem, lucro, ganho do piloto,
 * preço mínimo ou preço por hora de voo existe aqui: o schema é estrito (recusa campo a mais) e o banco confere de novo
 * os nomes das chaves (`private.quote_snapshot_ok`).
 *
 * Os números vêm do motor (`computeQuote`); aqui só se monta o texto e se arredonda para centavos (apresentação).
 * Os textos ("Incluso no valor", "Prazo de 30 dias…") são gravados **como foram emitidos**: mudar a redação depois não
 * muda proposta já emitida.
 */
import { z } from "zod";
import type { QuoteNumbers } from "@/engine";
import { addDays } from "./dates";
import { INCLUSION_KEYS, optionsOf, type QuoteOptions } from "./options";
import { BRAND_COLORS, quoteTermSchema, type QuoteSettingsData } from "./settings";

export const DOCUMENT_VERSION = 1;

/** Maior valor que as colunas de dinheiro guardam (menos de 10 bilhões). */
const MAX_MONEY = 9_999_999_999;
const money = z.number().finite().min(0).max(MAX_MONEY);
const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
const taxId = z.string().regex(/^([0-9]{11}|[0-9A-Z]{12}[0-9]{2})$/);

export const quoteDocumentSchema = z.strictObject({
  version: z.literal(DOCUMENT_VERSION),
  company: z.strictObject({
    name: z.string().min(1).max(120),
    taxId: taxId.nullable(),
    state: z.string().length(2),
    phone: z.string().max(30),
    email: z.string().max(200),
    /** Há logotipo copiado para esta proposta (o arquivo fica em `quotes.logo_path`). */
    hasLogo: z.boolean(),
    brandColor: z.enum(BRAND_COLORS),
  }),
  client: z.strictObject({ name: z.string().min(1).max(120) }),
  service: z.strictObject({
    property: z.string().min(1).max(120),
    cropTarget: z.string().max(80).nullable(),
    areaHa: z.number().finite().positive().max(MAX_MONEY),
    applicationRateLHa: z.number().finite().min(0).max(MAX_MONEY),
    fieldDays: z.number().finite().min(0).max(MAX_MONEY),
  }),
  /** A linha que se cobra: área × valor por hectare. */
  application: z.strictObject({
    label: z.string().min(1).max(200),
    quantity: z.number().finite().positive().max(MAX_MONEY),
    unit: z.literal("ha"),
    unitPrice: money,
    amount: money,
  }),
  /** As linhas "Incluso no valor / Não contratado" que a empresa escolheu mostrar. */
  inclusions: z
    .array(
      z.strictObject({
        key: z.enum(INCLUSION_KEYS),
        label: z.string().min(1).max(120),
        status: z.string().min(1).max(120),
        included: z.boolean(),
      }),
    )
    .max(INCLUSION_KEYS.length),
  total: z.strictObject({ amount: money }),
  conditions: z.strictObject({
    issuedOn: isoDate,
    validUntil: isoDate,
    validityDays: z.number().int().min(1).max(90),
    payment: z.string().min(1).max(400),
    validity: z.string().min(1).max(200),
  }),
  terms: z.array(quoteTermSchema).max(8),
  notes: z.string().max(500),
  footer: z.string().max(300),
});
export type QuoteDocument = z.infer<typeof quoteDocumentSchema>;

/** Tradutor da proposta (`quotes.doc.*` do `pt-BR.json`). O servidor passa o `t` do next-intl; os testes, um de mentira. */
export type Translate = (key: string, values?: Record<string, string | number>) => string;

export type QuoteDocInput = {
  /** Data da emissão, "AAAA-MM-DD" no horário de Brasília. */
  issuedOn: string;
  company: { name: string; taxId: string | null; state: string; hasLogo: boolean };
  settings: QuoteSettingsData;
  clientName: string;
  propertyName: string;
  cropTarget: string | null;
  /** Do motor (`computeQuote`). */
  quote: QuoteNumbers;
  /** O que este serviço inclui (vem das entradas do serviço). */
  included: { mapping: boolean; visit: boolean; monitoring: boolean; products: boolean };
  /** Prazo de pagamento da empresa, em dias (Parâmetros). */
  paymentTermDays: number;
  options: QuoteOptions;
  t: Translate;
};

/** Centavos: só apresentação (o motor guarda o valor cheio). */
export const toCents = (n: number): number => Math.round(n * 100) / 100;

export function buildQuoteDocument(i: QuoteDocInput): QuoteDocument {
  const { quote, options, settings, t } = i;
  const amount = toCents(quote.total);
  const form = options.paymentForm.trim();
  const payment = [
    t("payment", { days: i.paymentTermDays }),
    form ? t("paymentForm", { form }) : "",
  ]
    .filter(Boolean)
    .join(" ");
  const inclusions = INCLUSION_KEYS.filter((key) => optionsOf(options, key)).map((key) => ({
    key,
    label: t(key),
    status: t(`${key}${i.included[key] ? "Yes" : "No"}`),
    included: i.included[key],
  }));
  return quoteDocumentSchema.parse({
    version: DOCUMENT_VERSION,
    company: {
      name: i.company.name,
      taxId: i.company.taxId,
      state: i.company.state,
      phone: settings.contactPhone,
      email: settings.contactEmail,
      hasLogo: i.company.hasLogo,
      brandColor: settings.brandColor,
    },
    client: { name: i.clientName },
    service: {
      property: i.propertyName,
      cropTarget: i.cropTarget,
      areaHa: quote.areaHa,
      applicationRateLHa: quote.applicationRateLHa,
      fieldDays: quote.fieldDays,
    },
    application: {
      label: t("application"),
      quantity: quote.areaHa,
      unit: "ha",
      unitPrice: toCents(quote.pricePerHa),
      amount,
    },
    inclusions,
    total: { amount },
    conditions: {
      issuedOn: i.issuedOn,
      validUntil: addDays(i.issuedOn, options.validityDays),
      validityDays: options.validityDays,
      payment,
      validity: t("validity", { days: options.validityDays }),
    },
    terms: settings.terms,
    notes: options.notes,
    footer: settings.footer,
  });
}

/** Lê um documento gravado. `null` se não passa no schema atual (nunca deve acontecer com o que o servidor gravou). */
export function parseQuoteDocument(json: unknown): QuoteDocument | null {
  const parsed = quoteDocumentSchema.safeParse(json);
  return parsed.success ? parsed.data : null;
}

/**
 * Nomes de chave que nunca podem aparecer no documento (espelho de `private.quote_snapshot_ok`, no banco). O teste do
 * documento percorre todas as chaves com esta regra.
 */
export const FORBIDDEN_KEY_PATTERN =
  /(cost|custo(?!m)|margin|margem|profit|lucro|ganho|breakeven|minimum|minimo|hourly|per_?hour)/i;
