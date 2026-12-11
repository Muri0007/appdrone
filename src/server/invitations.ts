import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { INVITE_TOKEN_RE, invitationStatus, type InvitationStatus } from "@/domain/invitation";
import type { OrgRole } from "@/domain/roles";
import { createAdminClient } from "@/server/supabase/admin";

export function newInviteToken(): { token: string; hash: string } {
  const token = randomBytes(32).toString("base64url");
  return { token, hash: hashInviteToken(token) };
}

/** Mesmo hash que accept_invitation() calcula no banco (sha256, hex). */
export function hashInviteToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

export function inviteLink(token: string): string {
  const site = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  return `${site}/convite/${token}`;
}

export type InvitationPreview = {
  status: InvitationStatus;
  email: string;
  role: OrgRole;
  expiresAt: string;
  orgName: string;
  inviterName: string | null;
};

/**
 * O que a tela /convite/[token] mostra. Quem abre ainda pode não ter conta, então a leitura é feita pelo servidor
 * (chave secreta), achando o convite pelo hash do token: sem o link, não se chega a nenhum convite.
 */
export async function invitationPreview(token: string): Promise<InvitationPreview | null> {
  if (!INVITE_TOKEN_RE.test(token)) return null;
  const admin = createAdminClient();
  const { data, error } = await admin
    .from("invitations")
    .select(
      "email, role, expires_at, accepted_at, revoked_at, invited_by, organization:organizations(name)",
    )
    .eq("token_hash", hashInviteToken(token))
    .maybeSingle();
  if (error || !data || !data.organization) return null;
  let inviterName: string | null = null;
  if (data.invited_by) {
    const { data: profile } = await admin
      .from("profiles")
      .select("full_name")
      .eq("id", data.invited_by)
      .maybeSingle();
    inviterName = profile?.full_name ?? null;
  }
  return {
    status: invitationStatus(data),
    email: data.email,
    role: data.role,
    expiresAt: data.expires_at,
    orgName: data.organization.name,
    inviterName,
  };
}
