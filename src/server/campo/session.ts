import "server-only";
import { isSessionExpired, type SessionClaims } from "@/server/auth/claims";
import { getSessionUser } from "@/server/auth/session";

/** As rotas /api não passam pelo proxy: conferem aqui a sessão e o limite de 30 dias (ADR-0016). */
export async function fieldUserId(): Promise<string | null> {
  const user = await getSessionUser();
  if (!user) return null;
  const claims = user.claims as SessionClaims;
  return isSessionExpired(claims, Math.floor(Date.now() / 1000)) ? null : user.id;
}
