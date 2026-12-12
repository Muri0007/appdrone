/**
 * Códigos de erro das telas de proposta (F6). O texto de cada um fica em `messages/pt-BR.json` (`quotes.errors`).
 * Vêm das dicas (`hint`) das funções do banco e das conferências do servidor.
 */
export const QUOTE_ERROR_CODES = [
  "generic",
  "notFound",
  "notAllowed",
  /** O serviço não está mais em Rascunho, Orçado ou Aprovado. */
  "jobLocked",
  /** A proposta já foi emitida (outro aparelho emitiu antes). */
  "alreadyIssued",
  "clientRequired",
  "incomplete",
  "invalidOptions",
  /** O logotipo da empresa não pôde ser copiado para a proposta. */
  "logoCopy",
  "rateLimited",
  "emailOff",
  "emailInvalid",
  "emailFailed",
  "alreadyRevoked",
  "superseded",
  "tooOld",
  "reasonRequired",
  "invalidTransition",
] as const;
export type QuoteErrorCode = (typeof QUOTE_ERROR_CODES)[number];

type DbError = { code?: string; hint?: string | null; message?: string };

const BY_HINT: Record<string, QuoteErrorCode> = {
  not_found: "notFound",
  job_locked: "jobLocked",
  already_issued: "alreadyIssued",
  client_required: "clientRequired",
  incomplete: "incomplete",
  invalid_options: "invalidOptions",
  invalid_validity: "invalidOptions",
  invalid_logo: "logoCopy",
  already_revoked: "alreadyRevoked",
  superseded: "superseded",
  too_old: "tooOld",
  note_required: "reasonRequired",
  invalid_transition: "invalidTransition",
};

/** Código de erro da tela para um erro do banco. */
export function quoteErrorOf(error: DbError): QuoteErrorCode {
  if (error.hint && error.hint in BY_HINT) return BY_HINT[error.hint];
  if (error.code === "P0002") return "notFound";
  if (error.code === "42501") return "notAllowed";
  return "generic";
}
