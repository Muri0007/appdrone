/**
 * Content Security Policy (ADR-0014). Scripts só com nonce por requisição ('strict-dynamic'), sem 'unsafe-inline'.
 * Estilos permitem 'unsafe-inline' porque o Radix posiciona menus e diálogos com atributo style (risco baixo).
 * Em desenvolvimento o React precisa de 'unsafe-eval' para reconstruir pilhas de erro.
 */
export function buildCsp({
  nonce,
  isDev,
  supabaseUrl,
}: {
  nonce: string;
  isDev: boolean;
  supabaseUrl?: string;
}) {
  const connect = ["'self'", supabaseUrl, supabaseUrl?.replace(/^http/, "ws")]
    .filter(Boolean)
    .join(" ");
  const directives = [
    "default-src 'self'",
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'${isDev ? " 'unsafe-eval'" : ""}`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' blob: data:",
    "font-src 'self'",
    `connect-src ${connect}${isDev ? " ws:" : ""}`,
    "worker-src 'self' blob:",
    "manifest-src 'self'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
    ...(isDev ? [] : ["upgrade-insecure-requests"]),
  ];
  return directives.join("; ");
}
