import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { buildCsp } from "@/lib/csp";
import { decideRoute } from "@/lib/routes";
import { isSessionExpired, type SessionClaims } from "@/server/auth/claims";
import { hardenCookie, type CookieOptions } from "@/server/supabase/cookie-options";

type PendingCookie = { name: string; value: string; options: CookieOptions };

/**
 * Em toda página: gera o nonce da CSP (ADR-0014), renova a sessão do Supabase em cookie httpOnly,
 * aplica o limite de 30 dias e protege as rotas do app (ADR-0016).
 */
export async function proxy(request: NextRequest) {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  if (!supabaseUrl || !publishableKey) {
    throw new Error(
      "NEXT_PUBLIC_SUPABASE_URL e NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY são obrigatórias.",
    );
  }

  const pending: PendingCookie[] = [];
  const supabase = createServerClient(supabaseUrl, publishableKey, {
    cookieOptions: hardenCookie(undefined, siteUrl),
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll(list) {
        for (const { name, value, options } of list) {
          request.cookies.set(name, value); // Server Components desta requisição já veem o cookie novo
          pending.push({ name, value, options });
        }
      },
    },
  });

  // Não colocar nada entre createServerClient e getClaims (recomendação do Supabase).
  const { data } = await supabase.auth.getClaims();
  const claims = (data?.claims ?? null) as SessionClaims | null;
  const expired = claims ? isSessionExpired(claims, Math.floor(Date.now() / 1000)) : false;
  if (claims && expired) {
    await supabase.auth.signOut({ scope: "local" }); // apaga os cookies via setAll
  }

  const decision = decideRoute({
    pathname: request.nextUrl.pathname,
    search: request.nextUrl.search,
    hasSession: Boolean(claims),
    sessionExpired: expired,
  });

  const nonce = Buffer.from(crypto.randomUUID()).toString("base64");
  const csp = buildCsp({ nonce, isDev: process.env.NODE_ENV === "development", supabaseUrl });

  let response: NextResponse;
  if (decision.type === "redirect") {
    response = NextResponse.redirect(new URL(decision.to, request.url));
  } else {
    const requestHeaders = new Headers(request.headers);
    requestHeaders.set("x-nonce", nonce);
    requestHeaders.set("Content-Security-Policy", csp);
    response = NextResponse.next({ request: { headers: requestHeaders } });
  }
  for (const c of pending) response.cookies.set(c.name, c.value, hardenCookie(c.options, siteUrl));
  response.headers.set("Content-Security-Policy", csp);
  // Páginas com sessão nunca ficam em cache compartilhado.
  response.headers.set("Cache-Control", "private, no-store");
  return response;
}

export const config = {
  matcher: [
    {
      source: "/((?!api|_next/static|_next/image|favicon.ico|icon.svg|robots.txt).*)",
      missing: [
        { type: "header", key: "next-router-prefetch" },
        { type: "header", key: "purpose", value: "prefetch" },
      ],
    },
  ],
};
