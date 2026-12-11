import "server-only";
import { cookies } from "next/headers";
import { serverEnv } from "@/server/env";

/**
 * E-mail que acabou de pedir código/confirmação, para a próxima tela mostrar "mandamos para ma***@…"
 * e permitir "mandar de novo" sem pôr o e-mail na URL.
 */
const COOKIE = "agc_pending_email";

export async function setPendingEmail(email: string) {
  (await cookies()).set(COOKIE, email, {
    httpOnly: true,
    sameSite: "lax",
    secure: serverEnv().NEXT_PUBLIC_SITE_URL.startsWith("https://"),
    path: "/",
    maxAge: 60 * 60,
  });
}

export async function getPendingEmail(): Promise<string | null> {
  const value = (await cookies()).get(COOKIE)?.value;
  return value && value.length <= 254 && value.includes("@") ? value : null;
}

export async function clearPendingEmail() {
  (await cookies()).delete(COOKIE);
}
