/** Rotas que não exigem login (o resto do app exige; ver src/proxy.ts). */
export const AUTH_PAGES = [
  "/entrar",
  "/criar-conta",
  "/verifique-seu-email",
  "/recuperar-senha",
] as const;

const PUBLIC_PREFIXES = [
  ...AUTH_PAGES,
  "/auth", // rotas técnicas de confirmação e retorno do login
  "/convite",
  "/p", // proposta pública do cliente (F6): quem abre o link não tem conta
  "/termos",
  "/privacidade",
  "/dev", // galeria de componentes: só existe em desenvolvimento (404 em produção)
  // Modo campo (F7): o service worker e o manifest não têm dado de ninguém.
  "/serwist",
  "/manifest.webmanifest",
] as const;

function matches(pathname: string, prefix: string) {
  return pathname === prefix || pathname.startsWith(`${prefix}/`);
}

export function isPublicPath(pathname: string): boolean {
  return pathname === "/" || PUBLIC_PREFIXES.some((p) => matches(pathname, p));
}

/** Telas de entrada: quem já está logado é levado para o app. */
export function isAuthPage(pathname: string): boolean {
  return AUTH_PAGES.some((p) => matches(pathname, p));
}

export type RouteDecision = { type: "next" } | { type: "redirect"; to: string };

/** Decide o que fazer com uma requisição de página, dado o estado da sessão. */
export function decideRoute(input: {
  pathname: string;
  search: string;
  hasSession: boolean;
  sessionExpired: boolean;
}): RouteDecision {
  const { pathname, search, hasSession, sessionExpired } = input;
  if (hasSession && sessionExpired) {
    return { type: "redirect", to: "/entrar?motivo=sessao-expirada" };
  }
  if (!hasSession && !isPublicPath(pathname)) {
    const next = encodeURIComponent(`${pathname}${search}`);
    return { type: "redirect", to: `/entrar?next=${next}` };
  }
  if (hasSession && isAuthPage(pathname)) {
    return { type: "redirect", to: "/inicio" };
  }
  return { type: "next" };
}
