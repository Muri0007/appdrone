/**
 * Escolhas do rascunho da proposta (`quotes.options`): quais itens aparecem, validade, forma de pagamento e observações.
 * O preço **não** está aqui: vem sempre do serviço (decisão 18).
 */
import { z } from "zod";
import { MAX_VALIDITY_DAYS, type QuoteSettingsData } from "./settings";

export const INCLUSION_KEYS = ["mapping", "visit", "monitoring", "products"] as const;
export type InclusionKey = (typeof INCLUSION_KEYS)[number];

export const quoteOptionsSchema = z.object({
  /** Mostrar cada linha da planilha ("Incluso no valor" / "Não contratado")? */
  showMapping: z.boolean(),
  showVisit: z.boolean(),
  showMonitoring: z.boolean(),
  showProducts: z.boolean(),
  validityDays: z.number().int().min(1, "min").max(MAX_VALIDITY_DAYS, "max"),
  paymentForm: z.string().trim().max(120, "tooLong"),
  notes: z.string().trim().max(500, "tooLong"),
});
export type QuoteOptions = z.infer<typeof quoteOptionsSchema>;

export const optionsOf = (o: QuoteOptions, key: InclusionKey): boolean =>
  ({
    mapping: o.showMapping,
    visit: o.showVisit,
    monitoring: o.showMonitoring,
    products: o.showProducts,
  })[key];

/** Rascunho novo: tudo aparece, com a validade e o pagamento padrão da empresa. */
export function defaultQuoteOptions(settings: QuoteSettingsData): QuoteOptions {
  return {
    showMapping: true,
    showVisit: true,
    showMonitoring: true,
    showProducts: true,
    validityDays: settings.validityDays,
    paymentForm: settings.paymentForm,
    notes: "",
  };
}

/** Lê as opções gravadas; campo ausente ou inválido volta ao padrão da empresa. */
export function parseQuoteOptions(json: unknown, settings: QuoteSettingsData): QuoteOptions {
  const base = defaultQuoteOptions(settings);
  const raw = json && typeof json === "object" ? (json as Record<string, unknown>) : {};
  const merged = { ...base };
  for (const key of Object.keys(base) as (keyof QuoteOptions)[]) {
    const candidate = { ...merged, [key]: raw[key] };
    if (key in raw && quoteOptionsSchema.safeParse(candidate).success) {
      (merged as Record<string, unknown>)[key] = raw[key];
    }
  }
  return quoteOptionsSchema.parse(merged);
}
