/**
 * Situações da proposta (F6, docs/F6-PLANO.md decisão 3). Espelha o banco: o gatilho `private.quotes_guard` e as funções
 * `emit_quote`, `mark_quote_rejected` e `public_quote_accept`. "Expirada" **não é gravada**: é "emitida" depois da data
 * de validade (calculada aqui, sem robô).
 */
import type { JobStatus } from "@/domain/jobs/status";

export const QUOTE_STATUSES = ["draft", "issued", "accepted", "rejected", "superseded"] as const;
export type QuoteStatus = (typeof QUOTE_STATUSES)[number];
/** O que a pessoa vê: as situações gravadas mais "expirada". */
export type QuoteDisplayStatus = QuoteStatus | "expired";

export const isQuoteStatus = (v: unknown): v is QuoteStatus =>
  typeof v === "string" && (QUOTE_STATUSES as readonly string[]).includes(v);

/** Emitida depois da validade vira "expirada". `today` e `validUntil`: "AAAA-MM-DD" (a validade vale até o fim do dia). */
export function displayStatus(
  status: QuoteStatus,
  validUntil: string | null,
  today: string,
): QuoteDisplayStatus {
  return status === "issued" && validUntil !== null && today > validUntil ? "expired" : status;
}

/** Mudanças de situação permitidas (a mesma lista do gatilho do banco). */
const TRANSITIONS: ReadonlySet<string> = new Set([
  "draft>issued",
  "issued>accepted",
  "issued>rejected",
  "issued>superseded",
  "accepted>superseded",
  "rejected>superseded",
]);
export const canTransition = (from: QuoteStatus, to: QuoteStatus): boolean =>
  TRANSITIONS.has(`${from}>${to}`);

// ── O que o cliente pode fazer no link ──
/** Aceitar: só com a proposta emitida e dentro da validade. */
export const clientCanAccept = (s: QuoteDisplayStatus) => s === "issued";
/** Pedir ajuste: emitida, mesmo vencida (o cliente ainda pode querer conversar). */
export const clientCanAdjust = (s: QuoteDisplayStatus) => s === "issued" || s === "expired";

// ── O que o dono pode fazer ──
/** Marcar como recusada: emitida (inclusive vencida). */
export const canMarkRejected = (s: QuoteDisplayStatus) => s === "issued" || s === "expired";
/** O serviço ainda aceita proposta nova? (rascunho, orçado ou aprovado). */
export const jobAcceptsQuote = (s: JobStatus) =>
  s === "draft" || s === "quoted" || s === "approved";
/** "Nova versão": já houve emissão (não substituída) e o serviço ainda aceita proposta. */
export const canStartNewVersion = (s: QuoteDisplayStatus, job: JobStatus, hasDraft: boolean) =>
  !hasDraft && jobAcceptsQuote(job) && s !== "draft" && s !== "superseded";
/** Link novo: proposta viva e não substituída (o banco confere a idade). */
export const canRenewLink = (s: QuoteDisplayStatus) => s !== "draft" && s !== "superseded";

export const EVENT_KINDS = [
  "issued",
  "viewed",
  "adjust_requested",
  "accepted",
  "rejected",
  "revoked",
  "link_renewed",
  "superseded",
] as const;
export type QuoteEventKind = (typeof EVENT_KINDS)[number];
/** Eventos que o dono precisa notar (Início e lista): aceite e pedido de ajuste. */
export const NOTICE_EVENTS: readonly QuoteEventKind[] = ["accepted", "adjust_requested"];
