import { NextResponse, type NextRequest } from "next/server";
import { safeNext } from "@/lib/safe-redirect";
import { audit } from "@/server/audit";
import { createClient } from "@/server/supabase/server";

/** Volta do login com Google (PKCE): troca o código pela sessão em cookie httpOnly. */
export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get("code");
  const next = safeNext(request.nextUrl.searchParams.get("next"));
  if (!code) return NextResponse.redirect(new URL("/entrar", request.url));
  const supabase = await createClient();
  const { data, error } = await supabase.auth.exchangeCodeForSession(code);
  if (error || !data.user) return NextResponse.redirect(new URL("/entrar", request.url));
  await audit({ action: "auth.login", actorId: data.user.id, meta: { method: "google" } });
  return NextResponse.redirect(new URL(next, request.url));
}
