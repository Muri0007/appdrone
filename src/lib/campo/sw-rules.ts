/*
 * Regras do que o service worker guarda (decisão 4 do F7-PLANO). Só a casca do campo entra no cache de páginas: as outras
 * páginas têm nome, e-mail ou valores e ficariam para a próxima pessoa do mesmo celular.
 */
export const FIELD_SHELL_URL = "/campo";
export const FIELD_SHELL_CACHE = "campo-casca";

export function isFieldShellRequest(input: { url: URL; mode: string; origin: string }): boolean {
  return (
    input.mode === "navigate" &&
    input.url.origin === input.origin &&
    input.url.pathname === FIELD_SHELL_URL
  );
}

/** Redirecionamento (ex.: sessão vencida leva a /entrar) nunca substitui a casca guardada. */
export function canCacheShell(response: { status: number; redirected: boolean }): boolean {
  return response.status === 200 && !response.redirected;
}
