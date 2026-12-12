import { z } from "zod";
import { normalizeTaxId, taxIdKind } from "@/domain/tax-id";
import { parseQuoteDocument, type QuoteDocument } from "./document";
import type { QuoteDisplayStatus } from "./status";

/** Forma do token do link público: base64url de 32 bytes (43 caracteres). */
export const QUOTE_TOKEN_RE = /^[A-Za-z0-9_-]{43}$/;

export const ACCEPT_NAME_MIN = 2;
export const ACCEPT_NAME_MAX = 120;
export const ADJUST_MESSAGE_MIN = 3;
export const ADJUST_MESSAGE_MAX = 500;

export type PublicField = "name" | "taxId" | "agree" | "message";
/** O que está errado em cada campo (a tela escolhe a frase; nenhum texto mora aqui). */
export type PublicFieldErrors = Partial<Record<PublicField, "required" | "invalid" | "tooLong">>;

export type AcceptInput = { name: string; taxId: string | null };
export type AdjustInput = { name: string; message: string };

type Checked<T> = { ok: true; value: T } | { ok: false; fields: PublicFieldErrors };

function checkName(raw: string, fields: PublicFieldErrors): string {
  const name = raw.trim().replace(/\s+/g, " ");
  if (name.length < ACCEPT_NAME_MIN) fields.name = "required";
  else if (name.length > ACCEPT_NAME_MAX) fields.name = "tooLong";
  return name;
}

/**
 * Confere o aceite (a tela e o servidor usam esta mesma função; o banco ainda confere por último).
 * Nome obrigatório; CPF/CNPJ opcional, mas se vier tem de ser válido; a caixa "Li e aceito" tem de estar marcada.
 */
export function checkAccept(input: {
  name: string;
  taxId: string;
  agree: boolean;
}): Checked<AcceptInput> {
  const fields: PublicFieldErrors = {};
  const name = checkName(input.name, fields);
  let taxId: string | null = null;
  if (input.taxId.trim() !== "") {
    if (taxIdKind(input.taxId)) taxId = normalizeTaxId(input.taxId);
    else fields.taxId = "invalid";
  }
  if (!input.agree) fields.agree = "required";
  return Object.keys(fields).length > 0
    ? { ok: false, fields }
    : { ok: true, value: { name, taxId } };
}

/** Confere o pedido de ajuste: nome e o que precisa mudar (até 500 letras). */
export function checkAdjust(input: { name: string; message: string }): Checked<AdjustInput> {
  const fields: PublicFieldErrors = {};
  const name = checkName(input.name, fields);
  const message = input.message.trim();
  if (message.length < ADJUST_MESSAGE_MIN) fields.message = "required";
  else if (message.length > ADJUST_MESSAGE_MAX) fields.message = "tooLong";
  return Object.keys(fields).length > 0
    ? { ok: false, fields }
    : { ok: true, value: { name, message } };
}

// ── O que a função `public_quote_view` do banco devolve ──
const viewSchema = z.object({
  linkRevoked: z.boolean(),
  companyName: z.string().nullish(),
  status: z.enum(["issued", "accepted", "rejected", "superseded", "expired"]).optional(),
  number: z.number().int().positive().optional(),
  version: z.number().int().positive().optional(),
  snapshot: z.unknown().optional(),
  validUntil: z.string().optional(),
  issuedAt: z.string().optional(),
  logoPath: z.string().nullish(),
  acceptance: z.object({ name: z.string(), at: z.string() }).nullish(),
});

/** O que o cliente vê de uma proposta. O caminho do logotipo fica no servidor: a tela só sabe se há logotipo. */
export type PublicQuote = {
  number: number;
  version: number;
  status: QuoteDisplayStatus;
  document: QuoteDocument;
  validUntil: string;
  issuedAt: string;
  hasLogo: boolean;
  acceptance: { name: string; at: string } | null;
};

export type PublicQuoteLookup =
  | { kind: "notFound" }
  | { kind: "revoked"; companyName: string | null }
  | { kind: "ok"; quote: PublicQuote; logoPath: string | null };

/**
 * Lê a resposta do banco. Qualquer coisa fora do formato (ou documento que não passa no schema estrito) vira
 * "não encontrado": o cliente nunca vê meia proposta.
 */
export function parsePublicLookup(json: unknown): PublicQuoteLookup {
  if (json === null || json === undefined) return { kind: "notFound" };
  const parsed = viewSchema.safeParse(json);
  if (!parsed.success) return { kind: "notFound" };
  const v = parsed.data;
  if (v.linkRevoked) return { kind: "revoked", companyName: v.companyName ?? null };
  const document = parseQuoteDocument(v.snapshot);
  if (!document || !v.status || !v.number || !v.version || !v.validUntil || !v.issuedAt) {
    return { kind: "notFound" };
  }
  return {
    kind: "ok",
    logoPath: v.logoPath ?? null,
    quote: {
      number: v.number,
      version: v.version,
      status: v.status,
      document,
      validUntil: v.validUntil,
      issuedAt: v.issuedAt,
      hasLogo: Boolean(v.logoPath),
      acceptance: v.acceptance ?? null,
    },
  };
}
