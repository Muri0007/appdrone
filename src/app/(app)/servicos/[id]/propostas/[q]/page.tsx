import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { QuoteDocumentView } from "@/components/quotes/quote-document";
import { QuoteHistory } from "@/components/quotes/quote-history";
import { QuoteEditor } from "@/components/quotes/quote-editor";
import { QuoteStatusBadge } from "@/components/quotes/quote-status";
import { RejectQuote, SharePanel } from "@/components/quotes/share-panel";
import { StartQuoteButton } from "@/components/quotes/start-quote-button";
import { todayBR } from "@/domain/quotes/dates";
import { parseQuoteOptions } from "@/domain/quotes/options";
import { formatQuoteNumber } from "@/domain/quotes/share";
import { canMarkRejected, canStartNewVersion, displayStatus } from "@/domain/quotes/status";
import { requireMember } from "@/server/auth/organization";
import { planEmission, previewSourceOf } from "@/server/quotes/emission";
import { mailDriver } from "@/server/mail";
import {
  activeLinkId,
  listJobQuotes,
  listQuoteEvents,
  loadClientContact,
  loadQuote,
  signedLogoUrl,
} from "@/server/quotes/quotes";
import { linkCredentials, publicQuoteUrl } from "@/server/quotes/token";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("quotes.editor");
  return { title: t("title") };
}

/**
 * Uma proposta do serviço. Rascunho: editor com prévia e "Antes de emitir". Emitida (e as demais situações): o
 * documento como o cliente vê, congelado, e as ações da versão.
 */
export default async function QuotePage({ params }: PageProps<"/servicos/[id]/propostas/[q]">) {
  const { id, q } = await params;
  if (!z.uuid().safeParse(id).success || !z.uuid().safeParse(q).success) notFound();
  const { membership } = await requireMember();
  const quote = await loadQuote(membership.orgId, id, q);
  if (!quote) notFound();
  const tl = await getTranslations("quotes.list");

  const back = (
    <Link
      href={`/servicos/${id}/propostas`}
      className="-ml-2 inline-flex min-h-touch items-center self-start px-2 font-bold text-brand-700 underline underline-offset-4 hover:text-brand-900"
    >
      {tl("title")}
    </Link>
  );

  if (quote.status === "draft") {
    const plan = await planEmission(membership.orgId, id);
    if (!plan) notFound();
    const t = await getTranslations("quotes.editor");
    return (
      <div className="flex flex-col gap-4">
        {back}
        <h2 className="flex flex-wrap items-center gap-3 text-xl">
          {t("title")}
          <QuoteStatusBadge status="draft" />
        </h2>
        <QuoteEditor
          jobId={id}
          jobStatus={plan.job.status}
          quoteId={quote.id}
          options={parseQuoteOptions(quote.options, plan.template.settings)}
          settings={plan.template.settings}
          company={plan.template.company}
          logoUrl={plan.template.logoUrl}
          preview={previewSourceOf(plan)}
          blockers={plan.blockers}
          warnings={plan.warnings}
        />
      </div>
    );
  }

  const t = await getTranslations("quotes.issued");
  const [all, plan, logoUrl, events, contact, linkId] = await Promise.all([
    listJobQuotes(membership.orgId, id),
    planEmission(membership.orgId, id),
    signedLogoUrl(quote.logoPath),
    listQuoteEvents(membership.orgId, q),
    loadClientContact(membership.orgId, id),
    activeLinkId(membership.orgId, q),
  ]);
  const shown = displayStatus(quote.status, quote.validUntil, todayBR());
  const canNew =
    plan !== null &&
    canStartNewVersion(
      shown,
      plan.job.status,
      all.some((x) => x.status === "draft"),
    );
  const number = quote.number ?? 0;
  const version = quote.version ?? 1;
  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-4">
      {back}
      <h2 className="flex flex-wrap items-center gap-3 text-xl">
        {t("title", { number: formatQuoteNumber(number), version })}
        <QuoteStatusBadge status={shown} />
      </h2>
      <p className="max-w-prose rounded-app border-2 border-line-strong p-3">{t("frozen")}</p>
      {quote.document && quote.validUntil ? (
        <SharePanel
          quoteId={quote.id}
          url={linkId ? publicQuoteUrl(linkCredentials(linkId).token) : null}
          contact={contact}
          company={quote.document.company.name}
          clientName={quote.document.client.name}
          number={number}
          total={quote.document.total.amount}
          validUntil={quote.validUntil}
          superseded={shown === "superseded"}
          emailDriver={mailDriver()}
        />
      ) : null}
      {quote.document ? (
        <QuoteDocumentView
          document={quote.document}
          number={number}
          version={version}
          state={shown}
          acceptance={quote.acceptance}
          closedAt={quote.rejectedAt ?? quote.supersededAt}
          logoUrl={logoUrl}
        />
      ) : null}
      <div className="flex flex-col items-start gap-2 border-t border-line pt-4">
        <Button asChild variant="secondary">
          <a href={`/servicos/${id}/propostas/${q}/pdf`} target="_blank" rel="noopener">
            {t("downloadPdf")}
          </a>
        </Button>
        <p className="max-w-prose text-sm">{t("downloadPdfHelp")}</p>
      </div>
      {canMarkRejected(shown) ? (
        <div className="flex flex-col items-start gap-1">
          <RejectQuote quoteId={quote.id} />
        </div>
      ) : null}
      <QuoteHistory quoteId={quote.id} events={events} />
      {canNew ? (
        <div className="flex flex-col items-start gap-2 border-t border-line pt-4">
          <StartQuoteButton mode="newVersion" jobId={id} quoteId={quote.id} variant="secondary" />
          <p className="max-w-prose text-sm">{t("newVersionHelp")}</p>
        </div>
      ) : null}
    </div>
  );
}
