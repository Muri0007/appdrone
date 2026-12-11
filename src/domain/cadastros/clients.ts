/** Formulários de clientes e propriedades (F4 T4.5/T4.8). Campo vazio vira `null`. */
import { z } from "zod";
import { UFS } from "@/domain/onboarding";
import { normalizeTaxId, taxIdKind } from "@/domain/tax-id";

const UF_CODES = UFS.map(([code]) => code) as [string, ...string[]];

const text = (max: number) =>
  z
    .string()
    .trim()
    .max(max, { error: "textTooLong" })
    .optional()
    .transform((v) => (v ? v : null));

const name = (min: number) =>
  z
    .string({ error: "nameRequired" })
    .trim()
    .min(min, { error: "nameRequired" })
    .max(120, { error: "nameTooLong" });

const state = z
  .string()
  .optional()
  .transform((v) => (v ? v : null))
  .refine((v) => v === null || UF_CODES.includes(v), { error: "stateInvalid" });

export const clientFormSchema = z.object({
  name: name(2),
  taxId: z
    .string()
    .optional()
    .transform((v) => (v ? normalizeTaxId(v) : null))
    .refine((v) => v === null || taxIdKind(v) !== null, { error: "taxIdInvalid" }),
  phone: z
    .string()
    .trim()
    .max(30, { error: "phoneInvalid" })
    .optional()
    .transform((v) => (v ? v : null))
    // Telefone com DDD (10 ou 11 dígitos), com +55 (12 ou 13) ou de outro país (até 15).
    .refine(
      (v) => v === null || (v.replace(/\D/g, "").length >= 8 && v.replace(/\D/g, "").length <= 15),
      {
        error: "phoneInvalid",
      },
    ),
  email: z
    .string()
    .trim()
    .max(200, { error: "emailInvalid" })
    .optional()
    .transform((v) => (v ? v : null))
    .refine((v) => v === null || /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v), { error: "emailInvalid" }),
  city: text(120),
  state,
  notes: text(2000),
});
export type ClientForm = z.output<typeof clientFormSchema>;
export type ClientFormInput = z.input<typeof clientFormSchema>;

const coordinate = (min: number, max: number, code: "latitudeInvalid" | "longitudeInvalid") =>
  z
    .number({ error: code })
    .min(min, { error: code })
    .max(max, { error: code })
    .nullable()
    .default(null);

export const propertyFormSchema = z
  .object({
    name: name(1),
    city: text(120),
    state,
    areaHa: z
      .number({ error: "areaInvalid" })
      .gt(0, { error: "areaInvalid" })
      .max(1_000_000, { error: "tooLarge" })
      .nullable()
      .default(null),
    latitude: coordinate(-90, 90, "latitudeInvalid"),
    longitude: coordinate(-180, 180, "longitudeInvalid"),
    notes: text(2000),
  })
  .superRefine((p, ctx) => {
    if ((p.latitude === null) !== (p.longitude === null)) {
      ctx.addIssue({
        code: "custom",
        path: [p.latitude === null ? "latitude" : "longitude"],
        message: "coordinatesPair",
      });
    }
  });
export type PropertyForm = z.output<typeof propertyFormSchema>;
export type PropertyFormInput = z.input<typeof propertyFormSchema>;
