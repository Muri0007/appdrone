import { NextResponse } from "next/server";
import { LEGAL_VERSION } from "@/domain/legal";
import { audit } from "@/server/audit";
import { getMemberships } from "@/server/auth/organization";
import { hasRecentLogin, requireUser } from "@/server/auth/session";
import { checkRateLimit } from "@/server/security/rate-limit";
import { createClient } from "@/server/supabase/server";

/**
 * "Baixar meus dados" (LGPD, T2.7): arquivo JSON com o que a AgroCusto guarda sobre a pessoa.
 * Pede login nos últimos 10 minutos; os dados das empresas (serviços, clientes) entram quando existirem (F3+).
 */
export async function GET(request: Request) {
  const user = await requireUser();
  const back = (motivo: string) =>
    NextResponse.redirect(new URL(`/mais/conta?motivo=${motivo}`, request.url));
  if (!hasRecentLogin(user)) return back("confirmar");
  if (!(await checkRateLimit("data-export", { user: user.id }))) return back("limite");

  const supabase = await createClient();
  const [{ data: profile }, memberships, { data: acceptances }, { data: events }] =
    await Promise.all([
      supabase.from("profiles").select("full_name, created_at").eq("id", user.id).maybeSingle(),
      getMemberships(user.id),
      supabase
        .from("legal_acceptances")
        .select("document, version, accepted_at")
        .eq("user_id", user.id),
      supabase
        .from("audit_log")
        .select("action, at, organization_id")
        .eq("actor_id", user.id)
        .order("at", { ascending: false })
        .limit(1000),
    ]);

  const now = new Date();
  const body = {
    geradoEm: now.toISOString(),
    versaoDosTermosAtual: LEGAL_VERSION,
    conta: {
      id: user.id,
      email: user.email,
      nome: profile?.full_name ?? null,
      criadaEm: profile?.created_at,
    },
    empresas: memberships.map((m) => ({ id: m.orgId, nome: m.orgName, papel: m.role })),
    aceitesDosTermos: acceptances ?? [],
    registrosDeAcesso: (events ?? []).map((e) => ({
      acao: e.action,
      em: e.at,
      empresa: e.organization_id,
    })),
  };
  await audit({ action: "account.data_exported", actorId: user.id });
  const day = now.toISOString().slice(0, 10);
  return new NextResponse(JSON.stringify(body, null, 2), {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Content-Disposition": `attachment; filename="agrocusto-meus-dados-${day}.json"`,
      "Cache-Control": "private, no-store",
    },
  });
}
