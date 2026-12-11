"use server";

import { revalidatePath } from "next/cache";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import {
  ACCOUNT_ERROR_CODES,
  changeEmailSchema,
  deleteAccountSchema,
  nameSchema,
  reauthCodeRequestSchema,
  reauthCodeSchema,
  reauthPasswordSchema,
  type AccountErrorCode,
} from "@/domain/account";
import { fieldErrorsFrom, type FormState } from "@/domain/form-state";
import { audit } from "@/server/audit";
import { mapAuthError } from "@/server/auth/auth-errors";
import { ACTIVE_ORG_COOKIE, getMemberships } from "@/server/auth/organization";
import { clearPendingEmail } from "@/server/auth/pending-email";
import { hasRecentLogin, requireUser } from "@/server/auth/session";
import { clientIp } from "@/server/request";
import { checkRateLimit } from "@/server/security/rate-limit";
import { createAdminClient } from "@/server/supabase/admin";
import { createClient } from "@/server/supabase/server";

type State = FormState<AccountErrorCode>;

/*
 * Minha conta (T2.7, docs/F2-PLANO.md §5.12). Trocar e-mail, baixar os dados e excluir a conta pedem login nos
 * últimos 10 minutos (ADR-0016 §9): sem isso, a ação responde "reauthRequired" e a tela pede a senha de novo.
 */

const fail = (error: AccountErrorCode, values?: Record<string, string>): State => ({
  status: "error",
  error,
  values,
});
const site = (path: string) =>
  `${process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"}${path}`;

// ───────────────────────── Nome ─────────────────────────
export async function updateNameAction(_prev: State, formData: FormData): Promise<State> {
  const user = await requireUser();
  const values = { fullName: String(formData.get("fullName") ?? "") };
  const parsed = nameSchema.safeParse(values);
  if (!parsed.success) {
    return {
      status: "error",
      fieldErrors: fieldErrorsFrom(parsed.error, ACCOUNT_ERROR_CODES, "generic"),
      values,
    };
  }
  const supabase = await createClient();
  const { error } = await supabase
    .from("profiles")
    .update({ full_name: parsed.data.fullName })
    .eq("id", user.id);
  if (error) return fail("generic", values);
  revalidatePath("/", "layout");
  return { status: "success", values };
}

// ───────────────────────── Confirmar que é você (senha ou código) ─────────────────────────
/** Entrar de novo abre uma sessão nova: a antiga sai da lista de aparelhos, e a tela se atualiza. */
async function finishReauth(
  userId: string,
  oldToken: string | undefined,
  method: string,
): Promise<State> {
  if (oldToken) await createAdminClient().auth.admin.signOut(oldToken, "local");
  await audit({ action: "auth.login", actorId: userId, meta: { method: `reauth:${method}` } });
  revalidatePath("/mais/conta");
  return { status: "success" };
}

async function currentAccessToken(): Promise<string | undefined> {
  const supabase = await createClient();
  const { data } = await supabase.auth.getSession();
  return data.session?.access_token;
}

export async function reauthPasswordAction(_prev: State, formData: FormData): Promise<State> {
  const user = await requireUser();
  const parsed = reauthPasswordSchema.safeParse({
    password: formData.get("password") ?? "",
    captchaToken: formData.get("captchaToken") ?? undefined,
  });
  if (!parsed.success) {
    return {
      status: "error",
      fieldErrors: fieldErrorsFrom(parsed.error, ACCOUNT_ERROR_CODES, "generic"),
    };
  }
  if (!(await checkRateLimit("reauth", { user: user.id }))) return fail("tooMany");

  const oldToken = await currentAccessToken();
  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithPassword({
    email: user.email,
    password: parsed.data.password,
    options: { captchaToken: parsed.data.captchaToken },
  });
  const mapped = mapAuthError(error, "login");
  if (mapped !== "ok" || !data.user) return fail(pickAccountError(mapped));
  return finishReauth(user.id, oldToken, "password");
}

/** Manda um código para o e-mail da conta (para quem entrou com Google ou não lembra a senha). */
export async function reauthCodeRequestAction(_prev: State, formData: FormData): Promise<State> {
  const user = await requireUser();
  const parsed = reauthCodeRequestSchema.safeParse({
    captchaToken: formData.get("captchaToken") ?? undefined,
  });
  if (!parsed.success) return fail("generic");
  const ip = clientIp(await headers());
  if (!(await checkRateLimit("otp-request", { ip, email: user.email }))) return fail("tooMany");

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithOtp({
    email: user.email,
    // O e-mail também traz um link; quem abrir o link em vez de digitar o código volta para cá.
    options: {
      shouldCreateUser: false,
      captchaToken: parsed.data.captchaToken,
      emailRedirectTo: site("/mais/conta"),
    },
  });
  const mapped = mapAuthError(error, "otp-request");
  if (mapped !== "ok") return fail(pickAccountError(mapped));
  return { status: "success", values: { sent: "1" } };
}

export async function reauthCodeVerifyAction(_prev: State, formData: FormData): Promise<State> {
  const user = await requireUser();
  const parsed = reauthCodeSchema.safeParse({ code: formData.get("code") ?? "" });
  if (!parsed.success) {
    return {
      status: "error",
      fieldErrors: fieldErrorsFrom(parsed.error, ACCOUNT_ERROR_CODES, "generic"),
      values: { sent: "1" },
    };
  }
  const ip = clientIp(await headers());
  if (!(await checkRateLimit("otp-verify", { ip, email: user.email }))) {
    return fail("tooMany", { sent: "1" });
  }

  const oldToken = await currentAccessToken();
  const supabase = await createClient();
  const { data, error } = await supabase.auth.verifyOtp({
    email: user.email,
    token: parsed.data.code,
    type: "email",
  });
  const mapped = mapAuthError(error, "otp-verify");
  if (mapped !== "ok" || !data.user) {
    return fail(mapped === "ok" ? "codeWrong" : pickAccountError(mapped), { sent: "1" });
  }
  return finishReauth(user.id, oldToken, "code");
}

/** Erros do login traduzidos para os de Minha conta (o resto vira "Não deu agora"). */
function pickAccountError(code: string): AccountErrorCode {
  return code === "invalidCredentials" ||
    code === "codeWrong" ||
    code === "captcha" ||
    code === "tooMany"
    ? code
    : "generic";
}

/** Passaram os 10 minutos: a tela volta a pedir a confirmação. */
function reauthExpired(values?: Record<string, string>): State {
  revalidatePath("/mais/conta");
  return fail("reauthRequired", values);
}

// ───────────────────────── Trocar e-mail ─────────────────────────
export async function changeEmailAction(_prev: State, formData: FormData): Promise<State> {
  const user = await requireUser();
  const values = { email: String(formData.get("email") ?? "") };
  if (!hasRecentLogin(user)) return reauthExpired(values);
  const parsed = changeEmailSchema.safeParse(values);
  if (!parsed.success) {
    return {
      status: "error",
      fieldErrors: fieldErrorsFrom(parsed.error, ACCOUNT_ERROR_CODES, "generic"),
      values,
    };
  }
  const { email } = parsed.data;
  if (email === user.email.toLowerCase())
    return { status: "error", fieldErrors: { email: "sameEmail" }, values };
  if (!(await checkRateLimit("email-change", { user: user.id }))) return fail("tooMany", values);

  const supabase = await createClient();
  // Os links vão para o e-mail atual e para o novo (os dois precisam ser abertos); a volta é por /auth/confirmar.
  const { error } = await supabase.auth.updateUser({ email });
  // E-mail que já é de outra conta recebe a mesma resposta (não revela quem tem conta); o link só não chega.
  if (error && error.code !== "email_exists") {
    const mapped = mapAuthError(error, "signup");
    return fail(mapped === "tooMany" ? "tooMany" : "generic", values);
  }
  await audit({ action: "auth.email_change_requested", actorId: user.id });
  return { status: "success", values: { email } };
}

// ───────────────────────── Aparelhos ─────────────────────────
const sessionId = z.uuid();

/** Sai de outro aparelho (a sessão dele para de renovar; o acesso cai em até 1 hora). */
export async function revokeSessionAction(id: string): Promise<{ ok: boolean }> {
  const user = await requireUser();
  const parsed = sessionId.safeParse(id);
  if (!parsed.success) return { ok: false };
  if (parsed.data === user.claims.session_id) return { ok: false };
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("revoke_my_session", { p_session_id: parsed.data });
  revalidatePath("/mais/conta");
  return { ok: !error && data === true };
}

export async function signOutOtherDevicesAction(): Promise<{ ok: boolean }> {
  await requireUser();
  const supabase = await createClient();
  const { error } = await supabase.auth.signOut({ scope: "others" });
  revalidatePath("/mais/conta");
  return { ok: !error };
}

// ───────────────────────── Excluir conta ─────────────────────────
export async function deleteAccountAction(_prev: State, formData: FormData): Promise<State> {
  const user = await requireUser();
  if (!hasRecentLogin(user)) return reauthExpired();
  const parsed = deleteAccountSchema.safeParse({
    confirmEmail: formData.get("confirmEmail") ?? "",
  });
  if (!parsed.success || parsed.data.confirmEmail !== user.email.toLowerCase()) {
    return { status: "error", fieldErrors: { confirmEmail: "confirmEmailMismatch" } };
  }
  if (!(await checkRateLimit("account-delete", { user: user.id }))) return fail("tooMany");

  const supabase = await createClient();
  const admin = createAdminClient();
  const memberships = await getMemberships(user.id);

  // Empresas em que a pessoa é a única titular: se há mais gente, precisa passar a posse antes;
  // se só ela usa, a empresa é apagada junto (com o logotipo).
  const soloOrgs: string[] = [];
  const blocked: string[] = [];
  for (const m of memberships.filter((x) => x.role === "owner")) {
    const { data: members, error } = await supabase.rpc("organization_members", { p_org: m.orgId });
    if (error) return fail("generic");
    const others = (members ?? []).filter((p) => p.user_id !== user.id);
    if (others.length === 0) soloOrgs.push(m.orgId);
    else if (!others.some((p) => p.role === "owner")) blocked.push(m.orgName);
  }
  if (blocked.length > 0) return fail("ownerOfShared", { orgs: blocked.join(", ") });

  for (const orgId of soloOrgs) {
    const { data: files } = await admin.storage.from("org-logos").list(orgId);
    if (files?.length) {
      await admin.storage.from("org-logos").remove(files.map((f) => `${orgId}/${f.name}`));
    }
    const { error } = await admin.from("organizations").delete().eq("id", orgId);
    if (error) {
      console.error(
        JSON.stringify({ level: "error", msg: "org_delete_failed", error: error.message }),
      );
      return fail("generic");
    }
  }

  // O registro fica; ao apagar a conta, o autor vira vazio (anonimizado) pelo próprio banco.
  await audit({
    action: "account.deleted",
    actorId: user.id,
    meta: { companiesDeleted: soloOrgs.length },
  });
  const { error } = await admin.auth.admin.deleteUser(user.id);
  if (error) {
    console.error(
      JSON.stringify({ level: "error", msg: "user_delete_failed", error: error.message }),
    );
    return fail("generic");
  }

  // Limpa os cookies deste aparelho (a sessão já não existe no Supabase).
  const jar = await cookies();
  for (const c of jar.getAll()) if (c.name.startsWith("sb-")) jar.delete(c.name);
  jar.delete(ACTIVE_ORG_COOKIE);
  await clearPendingEmail();
  redirect("/entrar?motivo=conta-excluida");
}
