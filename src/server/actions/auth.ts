"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import type { z } from "zod";
import {
  codeSchema,
  emailOnlySchema,
  fieldErrorsOf,
  newPasswordSchema,
  signInSchema,
  signUpSchema,
  type AuthErrorCode,
} from "@/domain/auth";
import type { FormState } from "@/domain/form-state";
import { localPathFrom, safeNext } from "@/lib/safe-redirect";
import { audit } from "@/server/audit";
import { mapAuthError } from "@/server/auth/auth-errors";
import { ACTIVE_ORG_COOKIE } from "@/server/auth/organization";
import { clearPendingEmail, getPendingEmail, setPendingEmail } from "@/server/auth/pending-email";
import { hasRecentLogin, requireUser } from "@/server/auth/session";
import { recordLegalAcceptance } from "@/server/legal";
import { clientIp } from "@/server/request";
import { checkRateLimit } from "@/server/security/rate-limit";
import { createClient } from "@/server/supabase/server";
import { cookies } from "next/headers";

/*
 * Ações das telas de entrada (T2.1b, ADR-0016). Todo login passa por aqui: o navegador nunca fala com o Supabase.
 * Regras: validar com Zod; contar a tentativa no limite ANTES de chamar o Supabase; nunca revelar se o e-mail existe;
 * nunca devolver a senha para o formulário.
 */

function siteUrl(path: string): string {
  return `${process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"}${path}`;
}

function formValues(formData: FormData): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [k, v] of formData.entries()) if (typeof v === "string") out[k] = v;
  return out;
}

function fail(error: AuthErrorCode, values?: Record<string, string>): FormState {
  return { status: "error", error, values };
}

function invalid(error: z.ZodError, values?: Record<string, string>): FormState {
  return { status: "error", fieldErrors: fieldErrorsOf(error), values };
}

async function ip() {
  return clientIp(await headers());
}

// ───────────────────────── Entrar com senha ─────────────────────────
export async function signInAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const raw = formValues(formData);
  const keep = { email: raw.email ?? "" };
  const parsed = signInSchema.safeParse(raw);
  if (!parsed.success) return invalid(parsed.error, keep);
  const { email, password, captchaToken, next } = parsed.data;

  if (!(await checkRateLimit("login", { ip: await ip(), email }))) return fail("tooMany", keep);

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
    options: { captchaToken },
  });
  const mapped = mapAuthError(error, "login");
  if (mapped !== "ok" || !data.user) return fail(mapped === "ok" ? "generic" : mapped, keep);

  await audit({ action: "auth.login", actorId: data.user.id, meta: { method: "password" } });
  redirect(safeNext(next));
}

// ───────────────────────── Entrar com código (link mágico + 6 dígitos) ─────────────────────────
export async function requestCodeAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const raw = formValues(formData);
  const keep = { email: raw.email ?? "" };
  const parsed = emailOnlySchema.safeParse(raw);
  if (!parsed.success) return invalid(parsed.error, keep);
  const { email, captchaToken } = parsed.data;

  if (!(await checkRateLimit("otp-request", { ip: await ip(), email })))
    return fail("tooMany", keep);

  const supabase = await createClient();
  // shouldCreateUser: false → código não cria conta (cadastro exige aceite dos termos).
  const { error } = await supabase.auth.signInWithOtp({
    email,
    options: {
      shouldCreateUser: false,
      captchaToken,
      emailRedirectTo: raw.next ? siteUrl(safeNext(raw.next)) : undefined,
    },
  });
  const mapped = mapAuthError(error, "otp-request");
  if (mapped !== "ok") return fail(mapped, keep);

  await setPendingEmail(email);
  const next = raw.next ? `?next=${encodeURIComponent(safeNext(raw.next))}` : "";
  redirect(`/entrar/codigo/digitar${next}`);
}

export async function resendCodeAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const email = await getPendingEmail();
  if (!email) redirect("/entrar/codigo");
  if (!(await checkRateLimit("otp-request", { ip: await ip(), email }))) return fail("tooMany");
  const raw = formValues(formData);
  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithOtp({
    email,
    options: { shouldCreateUser: false, captchaToken: raw.captchaToken },
  });
  const mapped = mapAuthError(error, "otp-request");
  return mapped === "ok" ? { status: "success" } : fail(mapped);
}

export async function verifyCodeAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const email = await getPendingEmail();
  if (!email) redirect("/entrar/codigo");
  const parsed = codeSchema.safeParse(formValues(formData));
  if (!parsed.success) return invalid(parsed.error);

  if (!(await checkRateLimit("otp-verify", { ip: await ip(), email }))) return fail("tooMany");

  const supabase = await createClient();
  const { data, error } = await supabase.auth.verifyOtp({
    email,
    token: parsed.data.code,
    type: "email",
  });
  const mapped = mapAuthError(error, "otp-verify");
  if (mapped !== "ok" || !data.user) return fail(mapped === "ok" ? "codeWrong" : mapped);

  await clearPendingEmail();
  await audit({ action: "auth.login", actorId: data.user.id, meta: { method: "code" } });
  redirect(safeNext(parsed.data.next));
}

// ───────────────────────── Criar conta ─────────────────────────
export async function signUpAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const raw = formValues(formData);
  const keep = { email: raw.email ?? "", acceptTerms: raw.acceptTerms ?? "" };
  const parsed = signUpSchema.safeParse(raw);
  if (!parsed.success) return invalid(parsed.error, keep);
  const { email, password, captchaToken, next } = parsed.data;

  const requestIp = await ip();
  if (!(await checkRateLimit("signup", { ip: requestIp, email }))) return fail("tooMany", keep);

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    // Destino depois de confirmar (ex.: voltar ao convite) vai no link do e-mail como {{ .RedirectTo }}.
    options: { captchaToken, emailRedirectTo: next ? siteUrl(safeNext(next)) : undefined },
  });
  const mapped = mapAuthError(error, "signup");
  if (mapped !== "ok") return fail(mapped, keep);

  // Conta nova (identities preenchido): grava o aceite dos termos. E-mail que já tinha conta volta sem
  // identities: segue igual, sem revelar nada.
  const user = data.user;
  if (user && (user.identities?.length ?? 0) > 0) {
    await recordLegalAcceptance(user.id, requestIp);
  }

  await setPendingEmail(email);
  redirect("/verifique-seu-email");
}

export async function resendSignupAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const email = await getPendingEmail();
  if (!email) redirect("/criar-conta");
  if (!(await checkRateLimit("otp-request", { ip: await ip(), email }))) return fail("tooMany");
  const supabase = await createClient();
  const { error } = await supabase.auth.resend({
    type: "signup",
    email,
    options: { captchaToken: formValues(formData).captchaToken },
  });
  const mapped = mapAuthError(error, "resend");
  return mapped === "ok" ? { status: "success" } : fail(mapped);
}

// ───────────────────────── Recuperar senha ─────────────────────────
export async function forgotPasswordAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const raw = formValues(formData);
  const keep = { email: raw.email ?? "" };
  const parsed = emailOnlySchema.safeParse(raw);
  if (!parsed.success) return invalid(parsed.error, keep);
  const { email, captchaToken } = parsed.data;

  if (!(await checkRateLimit("password-reset", { ip: await ip(), email })))
    return fail("tooMany", keep);

  const supabase = await createClient();
  const { error } = await supabase.auth.resetPasswordForEmail(email, { captchaToken });
  const mapped = mapAuthError(error, "reset");
  return mapped === "ok" ? { status: "success", values: { email } } : fail(mapped, keep);
}

/** Tela "link vencido": manda outro link do mesmo tipo. Sempre responde igual. */
export async function resendLinkAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const raw = formValues(formData);
  const keep = { email: raw.email ?? "", tipo: raw.tipo ?? "" };
  const parsed = emailOnlySchema.safeParse(raw);
  if (!parsed.success) return invalid(parsed.error, keep);
  const { email, captchaToken } = parsed.data;

  if (!(await checkRateLimit("otp-request", { ip: await ip(), email })))
    return fail("tooMany", keep);

  const supabase = await createClient();
  const { error } =
    raw.tipo === "senha"
      ? await supabase.auth.resetPasswordForEmail(email, { captchaToken })
      : raw.tipo === "cadastro"
        ? await supabase.auth.resend({ type: "signup", email, options: { captchaToken } })
        : await supabase.auth.signInWithOtp({
            email,
            options: { shouldCreateUser: false, captchaToken },
          });
  const mapped = mapAuthError(error, "resend");
  return mapped === "ok" ? { status: "success", values: keep } : fail(mapped, keep);
}

// ───────────────────────── Confirmar link do e-mail ─────────────────────────
const LINK_TYPES = { email: "email", recovery: "recovery", email_change: "email_change" } as const;
const AFTER_CONFIRM: Record<string, string> = {
  cadastro: "/boas-vindas",
  entrar: "/inicio",
  senha: "/nova-senha",
  email: "/mais/conta",
};

/**
 * O link do e-mail abre uma tela com um botão (POST), em vez de confirmar no GET: programas que
 * abrem links de e-mail sozinhos (antivírus, Outlook) gastariam o token de uso único.
 */
export async function confirmLinkAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const raw = formValues(formData);
  const fluxo = raw.fluxo in AFTER_CONFIRM ? raw.fluxo : "entrar";
  const type = LINK_TYPES[raw.type as keyof typeof LINK_TYPES];
  const tokenHash = raw.token_hash ?? "";
  if (!type || !/^[A-Za-z0-9_-]{10,200}$/.test(tokenHash))
    redirect(`/auth/link-vencido?tipo=${fluxo}`);

  const supabase = await createClient();
  const { data, error } = await supabase.auth.verifyOtp({ type, token_hash: tokenHash });
  if (error || !data.user) redirect(`/auth/link-vencido?tipo=${fluxo}`);

  await clearPendingEmail();
  await audit({ action: "auth.login", actorId: data.user.id, meta: { method: `link:${fluxo}` } });
  const next = localPathFrom(raw.next, siteUrl("/"));
  redirect(
    fluxo === "entrar" || fluxo === "cadastro"
      ? (next ?? AFTER_CONFIRM[fluxo])
      : AFTER_CONFIRM[fluxo],
  );
}

// ───────────────────────── Senha nova (link de recuperação ou Minha conta) ─────────────────────────
/** O link de recuperação já conta como login recente; vindo de Minha conta, vale a confirmação de 10 minutos. */
export async function updatePasswordAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const user = await requireUser();
  if (!hasRecentLogin(user)) return fail("reauthRequired");
  const parsed = newPasswordSchema.safeParse({ ...formValues(formData), email: user.email });
  if (!parsed.success) return invalid(parsed.error);

  const supabase = await createClient();
  const { error } = await supabase.auth.updateUser({ password: parsed.data.password });
  const mapped = mapAuthError(error, "update-password");
  if (mapped !== "ok") return fail(mapped);

  await audit({ action: "auth.password_changed", actorId: user.id });
  redirect("/inicio?aviso=senha");
}

// ───────────────────────── Sair ─────────────────────────
export async function signOutAction(formData?: FormData): Promise<void> {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  await supabase.auth.signOut({ scope: "local" });
  if (data?.claims?.sub) await audit({ action: "auth.logout", actorId: data.claims.sub });
  (await cookies()).delete(ACTIVE_ORG_COOKIE);
  const next = formData?.get("next");
  redirect(
    typeof next === "string" && next
      ? `/entrar?motivo=saiu&next=${encodeURIComponent(safeNext(next))}`
      : "/entrar?motivo=saiu",
  );
}

// ───────────────────────── Google (oculto até existir credencial) ─────────────────────────
export async function googleSignInAction(formData: FormData): Promise<void> {
  if (process.env.NEXT_PUBLIC_GOOGLE_AUTH !== "on") redirect("/entrar");
  const site = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  const next = safeNext(formValues(formData).next);
  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: { redirectTo: `${site}/auth/retorno?next=${encodeURIComponent(next)}` },
  });
  if (error || !data.url) redirect("/entrar");
  redirect(data.url);
}
