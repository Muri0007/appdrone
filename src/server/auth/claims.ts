/** Regras de sessão (ADR-0016 §9) a partir das claims do token do Supabase. Puro e testado. */

export const SESSION_MAX_DAYS = 30;
export const RECENT_LOGIN_MINUTES = 10;

export type SessionClaims = {
  sub: string;
  email?: string;
  /** Sessão (aparelho) deste token: marca "Este aparelho" em Minha conta. */
  session_id?: string;
  iat?: number;
  /** Métodos de login usados nesta sessão, com o horário (segundos). */
  amr?: { method: string; timestamp: number }[];
};

function amrTimes(claims: SessionClaims): number[] {
  const times = (claims.amr ?? [])
    .map((a) => a.timestamp)
    .filter((t) => Number.isFinite(t) && t > 0);
  if (times.length === 0 && claims.iat) return [claims.iat];
  return times;
}

/** Quando a pessoa fez login nesta sessão (o primeiro método). */
export function sessionStartedAt(claims: SessionClaims): number | null {
  const t = amrTimes(claims);
  return t.length ? Math.min(...t) : null;
}

/** Última vez que a pessoa provou quem é (senha, código, Google). */
export function lastAuthenticatedAt(claims: SessionClaims): number | null {
  const t = amrTimes(claims);
  return t.length ? Math.max(...t) : null;
}

/** Sessão passou de 30 dias desde o login: pede login de novo. Sem horário conhecido, conta como vencida. */
export function isSessionExpired(claims: SessionClaims, nowSeconds: number): boolean {
  const start = sessionStartedAt(claims);
  if (start === null) return true;
  return nowSeconds - start > SESSION_MAX_DAYS * 24 * 3600;
}

/** Ações sensíveis (trocar senha/e-mail, exportar, excluir) exigem login nos últimos 10 minutos. */
export function isRecentLogin(claims: SessionClaims, nowSeconds: number): boolean {
  const last = lastAuthenticatedAt(claims);
  if (last === null) return false;
  return nowSeconds - last <= RECENT_LOGIN_MINUTES * 60;
}
