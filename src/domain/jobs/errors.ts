/**
 * Códigos de erro das telas de serviço (F5). O texto de cada um fica em `messages/pt-BR.json` (`jobs.errors`).
 * Vêm das mensagens/dicas do banco (`hint`) e das conferências do servidor.
 */
export const JOB_ERROR_CODES = [
  "generic",
  /** Outro aparelho salvou antes (`updated_at` mudou). */
  "conflict",
  "notFound",
  "notAllowed",
  /** O previsto não muda mais ("Em andamento" em diante). */
  "locked",
  /** Serviço fechado ou cancelado. */
  "closed",
  "limitReached",
  "equipmentMissing",
  /** Faltam campos obrigatórios (nada de preço em branco). */
  "incomplete",
  "clientRequired",
  "invalidTransition",
  "adminRequired",
  "noteRequired",
  "onlyDraft",
  "nameRequired",
  "alreadyExists",
] as const;
export type JobErrorCode = (typeof JOB_ERROR_CODES)[number];

type DbError = { code?: string; hint?: string | null; message?: string };

const BY_HINT: Record<string, JobErrorCode> = {
  job_locked: "locked",
  job_closed: "closed",
  limit_reached: "limitReached",
  not_found: "notFound",
  admin_required: "adminRequired",
  invalid_transition: "invalidTransition",
  note_required: "noteRequired",
  snapshot_required: "generic",
  client_required: "clientRequired",
  incomplete: "incomplete",
  only_draft: "onlyDraft",
};

/** Código de erro da tela para um erro do banco. */
export function jobErrorOf(error: DbError): JobErrorCode {
  if (error.hint && error.hint in BY_HINT) return BY_HINT[error.hint];
  if (error.code === "P0002") return "notFound";
  if (error.code === "42501") return "notAllowed";
  if (error.code === "23505") return "alreadyExists";
  if (error.code === "23514") return "limitReached";
  return "generic";
}
