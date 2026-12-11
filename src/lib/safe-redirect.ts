/**
 * Destino depois do login (`?next=`). Só aceita caminhos do próprio app, para que um link
 * como `/entrar?next=https://site-falso` não leve a pessoa para fora (redirecionamento aberto).
 */
export function safeNext(next: string | null | undefined, fallback = "/inicio"): string {
  if (!next || next.length > 512) return fallback;
  if (!next.startsWith("/") || next.startsWith("//") || next.startsWith("/\\")) return fallback;
  // Caracteres de controle e barra invertida confundem navegadores ("/\evil.com").
  if (/[\u0000-\u001f\u007f\\]/.test(next)) return fallback;
  const base = "http://agrocusto.invalid";
  try {
    const url = new URL(next, base);
    if (url.origin !== base) return fallback;
    return `${url.pathname}${url.search}${url.hash}`;
  } catch {
    return fallback;
  }
}

/**
 * `next` que volta dos e-mails do Supabase ({{ .RedirectTo }}) vem como endereço completo do próprio site.
 * Devolve o caminho se for do mesmo site; a raiz ("/") conta como "sem destino". Qualquer outra coisa: undefined.
 */
export function localPathFrom(
  next: string | null | undefined,
  siteUrl: string,
): string | undefined {
  if (!next) return undefined;
  let candidate = next;
  if (!next.startsWith("/")) {
    try {
      const url = new URL(next);
      if (url.origin !== new URL(siteUrl).origin) return undefined;
      candidate = `${url.pathname}${url.search}${url.hash}`;
    } catch {
      return undefined;
    }
  }
  const path = safeNext(candidate, "");
  return path === "" || path === "/" ? undefined : path;
}
