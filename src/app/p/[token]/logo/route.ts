import { lookupPublicQuote, loadPublicLogo } from "@/server/quotes/public";

export const dynamic = "force-dynamic";

/**
 * Logotipo da proposta para a página pública. Passa pelo servidor (e não por um link do Storage) para que o endereço do
 * arquivo e a chave do bucket nunca cheguem ao navegador do cliente. Só entrega com o token certo.
 */
export async function GET(_request: Request, { params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const lookup = await lookupPublicQuote(token, { track: false });
  if (lookup.kind !== "ok") return new Response("Not found", { status: 404 });
  const logo = await loadPublicLogo(lookup.logoPath);
  if (!logo) return new Response("Not found", { status: 404 });
  return new Response(logo.bytes as unknown as BodyInit, {
    headers: {
      "Content-Type": logo.contentType,
      "Content-Security-Policy": "default-src 'none'; img-src 'self'; sandbox",
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": "private, max-age=300",
      "X-Robots-Tag": "noindex",
    },
  });
}
