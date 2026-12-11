"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { z } from "zod";
import { fieldErrorsFrom, type FormState } from "@/domain/form-state";
import {
  ACCEPT_ERROR_CODES,
  INVITE_ERROR_CODES,
  type AcceptErrorCode,
  INVITE_TOKEN_RE,
  inviteSchema,
  type InviteErrorCode,
  type InviteRole,
} from "@/domain/invitation";
import { formatDate } from "@/lib/format";
import { requireMember, setActiveOrg } from "@/server/auth/organization";
import { requireUser } from "@/server/auth/session";
import { inviteLink, newInviteToken } from "@/server/invitations";
import { sendMail } from "@/server/mail";
import { invitationEmail } from "@/server/mail/invitation-email";
import { checkRateLimit } from "@/server/security/rate-limit";
import { createClient } from "@/server/supabase/server";

type InviteState = FormState<InviteErrorCode>;

/*
 * Equipe e convites (T2.4). Convidar e cancelar: titular ou admin (requireMember("admin") + RLS). O link só existe no
 * momento em que o convite é criado (o banco guarda só o hash do token); para mandar de novo, gera-se um link novo.
 * Envio de e-mail: "local" cai no Mailpit; fora do local fica desligado até o dono liberar (a tela oferece copiar o link).
 */

async function issueInvitation(
  orgId: string,
  orgName: string,
  userId: string,
  email: string,
  role: InviteRole,
): Promise<{ link: string; mail: "sent" | "off" | "failed" } | { error: InviteErrorCode }> {
  const supabase = await createClient();
  const { token, hash } = newInviteToken();
  const { data: inv, error } = await supabase
    .from("invitations")
    .insert({ organization_id: orgId, email, role, token_hash: hash, invited_by: userId })
    .select("expires_at")
    .single();
  if (error) {
    if (error.code === "23505") return { error: "alreadyInvited" };
    console.error(
      JSON.stringify({ level: "error", msg: "invitation_insert_failed", error: error.message }),
    );
    return { error: "generic" };
  }
  const link = inviteLink(token);
  const t = await getTranslations("team");
  const { data: me } = await supabase
    .from("profiles")
    .select("full_name")
    .eq("id", userId)
    .maybeSingle();
  const result = await sendMail(
    invitationEmail({
      to: email,
      orgName,
      inviterName: me?.full_name ?? null,
      roleLabel: t(`roles.${role}`),
      link,
      expiresOn: formatDate(inv.expires_at),
    }),
  );
  return { link, mail: result.driver === "off" ? "off" : result.sent ? "sent" : "failed" };
}

export async function createInvitationAction(
  _prev: InviteState,
  formData: FormData,
): Promise<InviteState> {
  const { user, membership } = await requireMember("admin");
  const values = {
    email: String(formData.get("email") ?? ""),
    role: String(formData.get("role") ?? ""),
  };
  const parsed = inviteSchema.safeParse(values);
  if (!parsed.success) {
    return {
      status: "error",
      fieldErrors: fieldErrorsFrom(parsed.error, INVITE_ERROR_CODES, "generic"),
      values,
    };
  }
  const { email, role } = parsed.data;

  if (!(await checkRateLimit("invite", { user: user.id, org: membership.orgId }))) {
    return { status: "error", error: "tooMany", values };
  }

  const supabase = await createClient();
  const { data: members, error: membersError } = await supabase.rpc("organization_members", {
    p_org: membership.orgId,
  });
  if (membersError) return { status: "error", error: "generic", values };
  if ((members ?? []).some((m) => m.email.toLowerCase() === email)) {
    return { status: "error", fieldErrors: { email: "alreadyMember" }, values };
  }

  const issued = await issueInvitation(membership.orgId, membership.orgName, user.id, email, role);
  if ("error" in issued) {
    return issued.error === "alreadyInvited"
      ? { status: "error", fieldErrors: { email: "alreadyInvited" }, values }
      : { status: "error", error: issued.error, values };
  }
  revalidatePath("/mais/equipe");
  return { status: "success", values: { email, link: issued.link, mail: issued.mail } };
}

const invitationId = z.uuid();

/** Cancela o convite (o link para de funcionar). */
export async function revokeInvitationAction(id: string): Promise<{ ok: boolean }> {
  const { membership } = await requireMember("admin");
  const parsed = invitationId.safeParse(id);
  if (!parsed.success) return { ok: false };
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("invitations")
    .update({ revoked_at: new Date().toISOString() })
    .eq("id", parsed.data)
    .eq("organization_id", membership.orgId)
    .is("revoked_at", null)
    .is("accepted_at", null)
    .select("id");
  revalidatePath("/mais/equipe");
  return { ok: !error && (data?.length ?? 0) === 1 };
}

/** Link novo para o mesmo e-mail e papel: cancela o convite antigo e cria outro (o link antigo para de funcionar). */
export async function renewInvitationAction(id: string): Promise<InviteState> {
  const { user, membership } = await requireMember("admin");
  const parsed = invitationId.safeParse(id);
  if (!parsed.success) return { status: "error", error: "generic" };
  if (!(await checkRateLimit("invite", { user: user.id, org: membership.orgId }))) {
    return { status: "error", error: "tooMany" };
  }
  const supabase = await createClient();
  const { data: old, error } = await supabase
    .from("invitations")
    .update({ revoked_at: new Date().toISOString() })
    .eq("id", parsed.data)
    .eq("organization_id", membership.orgId)
    .is("revoked_at", null)
    .is("accepted_at", null)
    .select("email, role")
    .maybeSingle();
  if (error || !old || old.role === "owner") return { status: "error", error: "generic" };
  const issued = await issueInvitation(
    membership.orgId,
    membership.orgName,
    user.id,
    old.email,
    old.role,
  );
  revalidatePath("/mais/equipe");
  if ("error" in issued) return { status: "error", error: issued.error };
  return { status: "success", values: { email: old.email, link: issued.link, mail: issued.mail } };
}

/** Aceita o convite com a conta logada. O banco confere hash, validade, uso único e se o e-mail confirmado bate. */
export async function acceptInvitationAction(
  _prev: FormState<AcceptErrorCode>,
  formData: FormData,
): Promise<FormState<AcceptErrorCode>> {
  await requireUser();
  const token = String(formData.get("token") ?? "");
  if (!INVITE_TOKEN_RE.test(token)) return { status: "error", error: "invitation_not_found" };
  const supabase = await createClient();
  const { data: orgId, error } = await supabase.rpc("accept_invitation", { p_token: token });
  if (error || !orgId) {
    const code =
      ACCEPT_ERROR_CODES.find((k) => k !== "generic" && error?.message === k) ?? "generic";
    if (code === "generic") {
      console.error(
        JSON.stringify({ level: "error", msg: "accept_invitation_failed", error: error?.message }),
      );
    }
    return { status: "error", error: code };
  }
  await setActiveOrg(orgId);
  redirect("/inicio");
}
