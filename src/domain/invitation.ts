import { z } from "zod";
import { emailSchema } from "./auth";
import type { OrgRole } from "./roles";

/** Papéis que dá para convidar (titular só por passagem de posse, nunca por convite). */
export const INVITE_ROLES = ["member", "admin"] as const;
export type InviteRole = (typeof INVITE_ROLES)[number];

export const INVITE_ERROR_CODES = [
  "emailRequired",
  "emailInvalid",
  "roleRequired",
  "alreadyMember",
  "alreadyInvited",
  "tooMany",
  "forbidden",
  "generic",
] as const;
export type InviteErrorCode = (typeof INVITE_ERROR_CODES)[number];

export const inviteSchema = z.object({
  email: emailSchema,
  role: z.enum(INVITE_ROLES, { error: "roleRequired" }),
});

/** Nome do papel na tela (texto neutro, não pílula colorida – docs/F2-PLANO.md §5.13). */
export const ROLE_LABEL_KEYS: Record<OrgRole, "owner" | "admin" | "member"> = {
  owner: "owner",
  admin: "admin",
  member: "member",
};

/** Situação de um convite, a partir das datas. */
export type InvitationStatus = "pending" | "expired" | "revoked" | "used";
export function invitationStatus(
  inv: { accepted_at: string | null; revoked_at: string | null; expires_at: string },
  now = new Date(),
): InvitationStatus {
  if (inv.accepted_at) return "used";
  if (inv.revoked_at) return "revoked";
  if (new Date(inv.expires_at) <= now) return "expired";
  return "pending";
}

/** Erros de aceitar convite: os mesmos nomes que accept_invitation() levanta no banco. */
export const ACCEPT_ERROR_CODES = [
  "invitation_not_found",
  "invitation_revoked",
  "invitation_used",
  "invitation_expired",
  "invitation_email_mismatch",
  "generic",
] as const;
export type AcceptErrorCode = (typeof ACCEPT_ERROR_CODES)[number];

/** Token do link: 32 bytes aleatórios em base64url (43 caracteres). Só o hash vai para o banco. */
export const INVITE_TOKEN_RE = /^[A-Za-z0-9_-]{43}$/;
