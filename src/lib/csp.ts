/**
 * Content Security Policy (ADR-0014). Scripts só com nonce por requisição ('strict-dynamic'), sem 'unsafe-inline'.
 * Estilos permitem 'unsafe-inline' porque o Radix posiciona menus e diálogos com atributo style (risco baixo).
 * Em desenvolvimento o React precisa de 'unsafe-eval' para reconstruir pilhas de erro.
 * O navegador não fala com o Supabase (login e dados passam pelo servidor, ADR-0016): o Supabase só aparece em
 * img-src, para os logotipos servidos por link assinado do Storage.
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
  const img = ["'self'", "blob:", "data:", supabaseUrl].filter(Boolean).join(" ");
  const directives = [
    "default-src 'self'",
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'${isDev ? " 'unsafe-eval'" : ""}`,
    "style-src 'self' 'unsafe-inline'",
    `img-src ${img}`,
    "font-src 'self'",
    // Anti-robô Turnstile (ADR-0016 §3): o widget roda num iframe da Cloudflare.
    "frame-src https://challenges.cloudflare.com",
    `connect-src 'self'${isDev ? " ws:" : ""}`,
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
