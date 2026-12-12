/**
 * Modelo da proposta da empresa (F6, docs/F6-PLANO.md decisão 15): contato, cor, rodapé, validade e pagamento padrão e os
 * termos. Fica em `quote_settings.data` (uma linha por empresa), validado por este schema no servidor.
 * Nome, CNPJ/CPF, estado e logotipo da empresa vêm do cadastro da empresa (`organizations`), não daqui.
 */
import { z } from "zod";

/**
 * As 6 cores que a empresa pode escolher. Todas passam de 4,5:1 contra o branco (texto branco no botão e no total),
 * conferido por teste (`settings.test.ts`). Cor livre pode dar texto ilegível (ADR-0012).
 */
export const BRAND_COLORS = [
  "#1F5C3A", // verde da marca
  "#1B4F8A", // azul
  "#0E6B6F", // verde-água
  "#7A4B1E", // marrom
  "#6B2D5C", // ameixa
  "#2F3B45", // grafite
] as const;
export type BrandColor = (typeof BRAND_COLORS)[number];
/** Chave do nome de cada cor no catálogo (`quotes.settings.colors.<chave>`). */
export const BRAND_COLOR_NAMES: Record<BrandColor, string> = {
  "#1F5C3A": "green",
  "#1B4F8A": "blue",
  "#0E6B6F": "teal",
  "#7A4B1E": "brown",
  "#6B2D5C": "plum",
  "#2F3B45": "graphite",
};
export const DEFAULT_BRAND_COLOR: BrandColor = BRAND_COLORS[0];

export const MAX_TERMS = 8;
export const MAX_VALIDITY_DAYS = 90;
export const DEFAULT_VALIDITY_DAYS = 7;

export const quoteTermSchema = z.object({
  title: z.string().trim().min(1, "required").max(60, "tooLong"),
  text: z.string().trim().min(1, "required").max(600, "tooLong"),
});
export type QuoteTerm = z.infer<typeof quoteTermSchema>;

/**
 * Termos-modelo: são os da aba Orçamento da planilha (células B30:C33), que são **da empresa dona da planilha**, não
 * texto jurídico do produto. A empresa revisa e edita; até salvar, a tela avisa "texto-modelo, revise".
 */
export const DEFAULT_TERMS: readonly QuoteTerm[] = [
  {
    title: "Clima",
    text: "Aplicações dependem de vento, temperatura e umidade dentro dos limites seguros. Paradas por clima não geram cobrança extra e podem alterar o prazo.",
  },
  {
    title: "Contratante fornece",
    text: "Acesso à área, croqui ou limites do talhão, ponto de água para a calda (se não incluso) e informação de obstáculos (redes elétricas, torres, residências).",
  },
  {
    title: "Responsabilidade técnica",
    text: "A recomendação técnica (produto, dose e momento) segue receituário agronômico. A aplicação é executada conforme a receita fornecida.",
  },
  {
    title: "Relatório",
    text: "Ao final é entregue relatório da aplicação com mapa, condições climáticas e registros do voo.",
  },
];

const email = z
  .string()
  .trim()
  .max(200, "tooLong")
  .refine((v) => v === "" || /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v), "email");

export const quoteSettingsSchema = z.object({
  contactPhone: z.string().trim().max(30, "tooLong").default(""),
  contactEmail: email.default(""),
  brandColor: z.enum(BRAND_COLORS).default(DEFAULT_BRAND_COLOR),
  footer: z.string().trim().max(300, "tooLong").default(""),
  validityDays: z
    .number()
    .int()
    .min(1, "min")
    .max(MAX_VALIDITY_DAYS, "max")
    .default(DEFAULT_VALIDITY_DAYS),
  paymentForm: z.string().trim().max(120, "tooLong").default(""),
  terms: z
    .array(quoteTermSchema)
    .max(MAX_TERMS, "tooMany")
    .default(() => DEFAULT_TERMS.map((t) => ({ ...t }))),
  /** A empresa já revisou os termos (salvou a tela). Enquanto falso, aparece "texto-modelo, revise". */
  termsReviewed: z.boolean().default(false),
});
export type QuoteSettingsData = z.infer<typeof quoteSettingsSchema>;

export const defaultQuoteSettings = (): QuoteSettingsData => quoteSettingsSchema.parse({});

/** Lê o que está gravado; o que faltar ou estiver inválido volta ao padrão (nunca derruba a tela). */
export function parseQuoteSettings(json: unknown): QuoteSettingsData {
  const parsed = quoteSettingsSchema.safeParse(json ?? {});
  return parsed.success ? parsed.data : defaultQuoteSettings();
}

/** Versão do JSON gravado em `quote_settings.schema_version`. */
export const QUOTE_SETTINGS_VERSION = 1;
