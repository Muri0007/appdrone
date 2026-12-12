import { z } from "zod";
import { todayBR } from "@/domain/quotes/dates";
import { displayStatus } from "@/domain/quotes/status";
import { requireMember } from "@/server/auth/organization";
import { readPdfLogo } from "@/pdf/logo";
import { pdfFileName, renderQuotePdf } from "@/server/quotes/pdf";
import { loadQuote } from "@/server/quotes/quotes";
import { createClient } from "@/server/supabase/server";

export const dynamic = "force-dynamic";

/** PDF A4 da proposta já emitida (T6.5). Só quem é da empresa; proposta de outra empresa ou rascunho = 404. */
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string; q: string }> },
) {
  const { id, q } = await params;
  if (!z.uuid().safeParse(id).success || !z.uuid().safeParse(q).success) {
    return new Response("Not found", { status: 404 });
  }
  const { membership } = await requireMember();
  const quote = await loadQuote(membership.orgId, id, q);
  if (!quote?.document || quote.number === null) return new Response("Not found", { status: 404 });

  const db = await createClient();
  const logo = await readPdfLogo(db.storage.from("org-logos"), quote.logoPath);
  const pdf = await renderQuotePdf({
    document: quote.document,
    number: quote.number,
    version: quote.version ?? 1,
    state: displayStatus(quote.status, quote.validUntil, todayBR()),
    acceptance: quote.acceptance,
    closedAt: quote.rejectedAt ?? quote.supersededAt,
    logo,
  });
  return new Response(pdf as unknown as BodyInit, {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `inline; filename="${pdfFileName(quote.number, quote.version ?? 1)}"`,
      "Cache-Control": "private, no-store",
    },
  });
}
