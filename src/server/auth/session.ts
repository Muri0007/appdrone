import "server-only";
import { redirect } from "next/navigation";
import { cache } from "react";
import { createClient } from "@/server/supabase/server";
import { isRecentLogin, type SessionClaims } from "./claims";
import { PermissionError } from "./errors";

export type SessionUser = { id: string; email: string; claims: SessionClaims };

/** Claims da sessão atual (uma consulta por requisição). Valida a assinatura do token. */
export const getSessionUser = cache(async (): Promise<SessionUser | null> => {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getClaims();
  if (error || !data?.claims?.sub) return null;
  const claims = data.claims as unknown as SessionClaims;
  return { id: claims.sub, email: claims.email ?? "", claims };
});

/** Exige login. Em página, leva para /entrar; em server action, também (o Next trata o redirect). */
export async function requireUser(): Promise<SessionUser> {
  const user = await getSessionUser();
  if (!user) redirect("/entrar");
  return user;
}

/** Login feito nos últimos 10 minutos? (ações sensíveis, ADR-0016 §9). */
export function hasRecentLogin(user: SessionUser): boolean {
  return isRecentLogin(user.claims, Math.floor(Date.now() / 1000));
}

/** Exige login feito nos últimos 10 minutos (ações sensíveis, ADR-0016 §9). */
export async function requireRecentLogin(): Promise<SessionUser> {
  const user = await requireUser();
  if (!isRecentLogin(user.claims, Math.floor(Date.now() / 1000))) {
    throw new PermissionError("reauth-required");
  }
  return user;
}
