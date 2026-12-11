import { z } from "zod";
import { normalizeTaxId, taxIdKind } from "./tax-id";

/** As 27 UFs (sigla e nome), na ordem alfabética do nome. */
export const UFS = [
  ["AC", "Acre"],
  ["AL", "Alagoas"],
  ["AP", "Amapá"],
  ["AM", "Amazonas"],
  ["BA", "Bahia"],
  ["CE", "Ceará"],
  ["DF", "Distrito Federal"],
  ["ES", "Espírito Santo"],
  ["GO", "Goiás"],
  ["MA", "Maranhão"],
  ["MT", "Mato Grosso"],
  ["MS", "Mato Grosso do Sul"],
  ["MG", "Minas Gerais"],
  ["PA", "Pará"],
  ["PB", "Paraíba"],
  ["PR", "Paraná"],
  ["PE", "Pernambuco"],
  ["PI", "Piauí"],
  ["RJ", "Rio de Janeiro"],
  ["RN", "Rio Grande do Norte"],
  ["RS", "Rio Grande do Sul"],
  ["RO", "Rondônia"],
  ["RR", "Roraima"],
  ["SC", "Santa Catarina"],
  ["SP", "São Paulo"],
  ["SE", "Sergipe"],
  ["TO", "Tocantins"],
] as const;
export type Uf = (typeof UFS)[number][0];
const UF_CODES = UFS.map(([c]) => c) as [Uf, ...Uf[]];

export const SERVICES = ["spraying", "mapping"] as const;
export type Service = (typeof SERVICES)[number];

export const ONBOARDING_ERROR_CODES = [
  "nameRequired",
  "nameTooLong",
  "taxIdInvalid",
  "stateRequired",
  "servicesRequired",
  "termsRequired",
  "logoType",
  "logoSize",
  "generic",
] as const;
export type OnboardingErrorCode = (typeof ONBOARDING_ERROR_CODES)[number];
const err = (code: OnboardingErrorCode) => ({ error: code });

export const companyStepSchema = z.object({
  name: z
    .string(err("nameRequired"))
    .trim()
    .min(2, err("nameRequired"))
    .max(120, err("nameTooLong")),
  taxId: z
    .string()
    .optional()
    .transform((v) => (v ? normalizeTaxId(v) : ""))
    .refine((v) => v === "" || taxIdKind(v) !== null, err("taxIdInvalid")),
});

export const regionStepSchema = z.object({
  state: z.enum(UF_CODES, err("stateRequired")),
});

export const servicesStepSchema = z.object({
  services: z.array(z.enum(SERVICES)).min(1, err("servicesRequired")),
});

/** Tudo junto (o servidor valida de novo o que veio dos 3 passos). */
export const onboardingSchema = companyStepSchema
  .extend(regionStepSchema.shape)
  .extend(servicesStepSchema.shape)
  .extend({
    /** Só exigido de quem entrou pelo Google e ainda não aceitou os termos. */
    acceptTerms: z.literal([true, "on"]).optional(),
  });
export type OnboardingInput = z.input<typeof onboardingSchema>;

/** Variante para quem ainda não aceitou os termos (entrou pelo Google): o aceite vira obrigatório. */
export const onboardingWithTermsSchema = onboardingSchema.extend({
  // z.literal([...]) e não z.union: o resolvedor do React Hook Form mostraria a mensagem da 1ª opção da união.
  acceptTerms: z.literal([true, "on"], err("termsRequired")),
});

/** Campos de cada passo (para validar só o passo atual ao tocar em Continuar). */
export const ONBOARDING_STEPS = [
  { key: "company", fields: ["name", "taxId"] },
  { key: "region", fields: ["state"] },
  { key: "services", fields: ["services", "acceptTerms"] },
] as const;
export type OnboardingStepKey = (typeof ONBOARDING_STEPS)[number]["key"];
