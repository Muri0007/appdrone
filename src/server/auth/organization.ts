import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { roleAtLeast, type OrgRole } from "@/domain/roles";
import { hardenCookie } from "@/server/supabase/cookie-options";
import { createClient } from "@/server/supabase/server";
import { PermissionError } from "./errors";
import { requireUser, type SessionUser } from "./session";

/** Cookie com a empresa ativa (ADR-0016 §5). Só uma preferência: a permissão vem sempre de `memberships`. */
export const ACTIVE_ORG_COOKIE = "agc_org";

export type Membership = { orgId: string; orgName: string; logoPath: string | null; role: OrgRole };

/** Empresas da pessoa logada (RLS garante que só vêm as dela). */
export const getMemberships = cache(async (userId: string): Promise<Membership[]> => {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("memberships")
    .select("role, organization:organizations(id, name, logo_path)")
    .eq("user_id", userId)
    .order("created_at", { ascending: true });
  if (error) throw new Error(`Falha ao ler empresas: ${error.message}`);
  return (data ?? []).flatMap((m) =>
    m.organization
      ? [
          {
            orgId: m.organization.id,
            orgName: m.organization.name,
            logoPath: m.organization.logo_path,
            role: m.role,
          },
        ]
      : [],
  );
});

/** Empresa ativa: a do cookie, se a pessoa ainda for membro; senão a primeira. */
export async function getActiveMembership(userId: string): Promise<Membership | null> {
  const memberships = await getMemberships(userId);
  if (memberships.length === 0) return null;
  const preferred = (await cookies()).get(ACTIVE_ORG_COOKIE)?.value;
  return memberships.find((m) => m.orgId === preferred) ?? memberships[0];
}

/** Guarda a empresa ativa (cookie httpOnly; só preferência, a permissão vem de memberships). */
export async function setActiveOrg(orgId: string): Promise<void> {
  const site = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  (await cookies()).set(ACTIVE_ORG_COOKIE, orgId, hardenCookie(undefined, site));
}

export type MemberContext = { user: SessionUser; membership: Membership };

/**
 * Exige login + empresa ativa + papel mínimo. Sem empresa, leva ao onboarding.
 * Papel insuficiente lança PermissionError("forbidden") (a RLS também barraria).
 */
export async function requireMember(min: OrgRole = "member"): Promise<MemberContext> {
  const user = await requireUser();
  const membership = await getActiveMembership(user.id);
  if (!membership) redirect("/boas-vindas");
  if (!roleAtLeast(membership.role, min)) throw new PermissionError("forbidden");
  return { user, membership };
}
