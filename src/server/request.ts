/** IP de quem fez a requisição. Na Vercel, o primeiro valor de x-forwarded-for é definido pela própria Vercel. */
export function clientIp(h: Headers): string | null {
  const raw = h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip")?.trim();
  if (!raw) return null;
  // Aceita só formatos de IP (v4 ou v6), para não repassar lixo.
  return /^[0-9a-fA-F:.]{2,45}$/.test(raw) ? raw : null;
}
