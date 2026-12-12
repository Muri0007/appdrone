import { headers } from "next/headers";
import { pdfLogoOf } from "@/pdf/logo";
import { loadPublicLogo, lookupPublicQuote } from "@/server/quotes/public";
import { pdfFileName, renderQuotePdf } from "@/server/quotes/pdf";
import { clientIp } from "@/server/request";
import { checkRateLimit } from "@/server/security/rate-limit";

export const dynamic = "force-dynamic";

/** PDF A4 da proposta para o cliente, pelo link. Só com o token certo; link desativado ou errado = 404. */
export async function GET(_request: Request, { params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const ip = clientIp(await headers());
  if (!(await checkRateLimit("quote-file", { ip }))) {
    return new Response("Too many requests", { status: 429, headers: { "Retry-After": "600" } });
  }
  const lookup = await lookupPublicQuote(token, { track: false });
  if (lookup.kind !== "ok") return new Response("Not found", { status: 404 });
  const { quote } = lookup;
  const logo = await loadPublicLogo(lookup.logoPath);
  const pdf = await renderQuotePdf({
    document: quote.document,
    number: quote.number,
    version: quote.version,
    state: quote.status,
    acceptance: quote.acceptance,
    logo: logo ? pdfLogoOf(logo.bytes) : null,
  });
  return new Response(pdf as unknown as BodyInit, {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `inline; filename="${pdfFileName(quote.number, quote.version)}"`,
      "Cache-Control": "private, no-store",
      "Referrer-Policy": "no-referrer",
      "X-Robots-Tag": "noindex",
    },
  });
}
