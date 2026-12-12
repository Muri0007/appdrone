/**
 * Situação do serviço (F5 T5.10, docs/F5-PLANO.md decisão 9).
 * A tabela de mudanças é a mesma do banco (`private.job_transition_ok` em
 * supabase/migrations/20261212100000_servicos.sql); os dois têm teste da matriz inteira.
 */
export const JOB_STATUSES = [
  "draft",
  "quoted",
  "approved",
  "in_progress",
  "done",
  "closed",
  "cancelled",
] as const;
export type JobStatus = (typeof JOB_STATUSES)[number];

/** `admin` = titular ou administrador. */
export type JobRole = "member" | "admin";

type Pair = readonly [JobStatus, JobStatus];

/** Qualquer membro: avança até concluído, volta de orçado e de aprovado, cancela rascunho e orçado. */
const MEMBER_MOVES: readonly Pair[] = [
  ["draft", "quoted"],
  ["quoted", "approved"],
  ["approved", "in_progress"],
  ["in_progress", "done"],
  ["quoted", "draft"],
  ["approved", "quoted"],
  ["draft", "cancelled"],
  ["quoted", "cancelled"],
];
/** Só titular/admin: cancelar aprovado e adiante, voltar de em andamento e de concluído, fechar, reabrir. */
const ADMIN_MOVES: readonly Pair[] = [
  ["approved", "cancelled"],
  ["in_progress", "cancelled"],
  ["done", "cancelled"],
  ["in_progress", "approved"],
  ["done", "in_progress"],
  ["done", "closed"],
  ["closed", "done"],
  ["cancelled", "draft"],
];
/** Mudanças que pedem motivo (cancelar e reabrir). */
const NOTE_MOVES: readonly Pair[] = [
  ["in_progress", "approved"],
  ["done", "in_progress"],
  ["closed", "done"],
  ["cancelled", "draft"],
];
/** Mudanças que guardam a foto do cálculo (para frente, para orçado, aprovado, concluído e fechado). */
const SNAPSHOT_MOVES: readonly Pair[] = [
  ["draft", "quoted"],
  ["quoted", "approved"],
  ["in_progress", "done"],
  ["done", "closed"],
];

const same = (p: Pair, from: JobStatus, to: JobStatus) => p[0] === from && p[1] === to;
const has = (list: readonly Pair[], from: JobStatus, to: JobStatus) =>
  list.some((p) => same(p, from, to));

export type Transition = {
  from: JobStatus;
  to: JobStatus;
  /** Quem pode fazer a mudança. */
  by: JobRole;
  /** Pede o motivo (mínimo de 3 letras). */
  needsNote: boolean;
  /** Guarda a foto do cálculo. */
  snapshot: boolean;
  /** Pede cliente e propriedade escolhidos (ao orçar). */
  needsClient: boolean;
};

/** A mudança `from → to`, ou `null` se ela não existe para ninguém. */
export function transitionOf(from: JobStatus, to: JobStatus): Transition | null {
  const member = has(MEMBER_MOVES, from, to);
  if (!member && !has(ADMIN_MOVES, from, to)) return null;
  return {
    from,
    to,
    by: member ? "member" : "admin",
    needsNote: to === "cancelled" || has(NOTE_MOVES, from, to),
    snapshot: has(SNAPSHOT_MOVES, from, to),
    needsClient: from === "draft" && to === "quoted",
  };
}

export function canTransition(from: JobStatus, to: JobStatus, role: JobRole): boolean {
  const t = transitionOf(from, to);
  return t !== null && (t.by === "member" || role === "admin");
}

/** A mudança vai para frente no caminho rascunho → … → concluído → fechado? */
export const isForward = (from: JobStatus, to: JobStatus) =>
  to !== "cancelled" &&
  from !== "cancelled" &&
  JOB_STATUSES.indexOf(to) > JOB_STATUSES.indexOf(from);

/** Mudanças que a tela oferece a quem tem este papel: para frente, depois as que voltam, cancelar por último. */
export function availableTransitions(from: JobStatus, role: JobRole): Transition[] {
  const rank = (t: Transition) => (t.to === "cancelled" ? 2 : isForward(t.from, t.to) ? 0 : 1);
  return JOB_STATUSES.flatMap((to) => {
    const t = transitionOf(from, to);
    return t && canTransition(from, to, role) ? [t] : [];
  }).sort((a, b) => rank(a) - rank(b) || JOB_STATUSES.indexOf(a.to) - JOB_STATUSES.indexOf(b.to));
}

/** O previsto (entradas e compras previstas) não muda mais. */
export const isPrevistoLocked = (s: JobStatus) =>
  s === "in_progress" || s === "done" || s === "closed" || s === "cancelled";

/** Nada muda mais (nem o realizado nem os imprevistos). */
export const isFrozen = (s: JobStatus) => s === "closed" || s === "cancelled";

/** Os cenários podem ser explorados em qualquer situação; as entradas só até "Em andamento". */
export const canEditInputs = (s: JobStatus) => !isPrevistoLocked(s);

/** Aprovado e adiante usam a foto de parâmetros e equipamentos tirada na aprovação (decisão 2). */
export const usesApprovedSnapshot = (s: JobStatus, hasApprovedSnapshot: boolean) =>
  s === "approved" ||
  s === "in_progress" ||
  s === "done" ||
  s === "closed" ||
  (s === "cancelled" && hasApprovedSnapshot);

/** Situações em que se pode excluir (só rascunho). */
export const canDelete = (s: JobStatus) => s === "draft";

export function isJobStatus(value: unknown): value is JobStatus {
  return typeof value === "string" && (JOB_STATUSES as readonly string[]).includes(value);
}
