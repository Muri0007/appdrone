import Link from "next/link";
import { useTranslations } from "next-intl";
import type { JobStatus } from "@/domain/jobs/status";
import { formatIsoDate, todayBR } from "@/domain/quotes/dates";
import type { QuoteRecord } from "@/domain/quotes/record";
import { formatQuoteNumber } from "@/domain/quotes/share";
import { canStartNewVersion, displayStatus, jobAcceptsQuote } from "@/domain/quotes/status";
import { formatDateTime, formatMoney } from "@/lib/format";
import { List } from "@/components/ui/list";
import { Badge } from "@/components/ui/badge";
import type { QuoteNotice } from "@/domain/quotes/record";
import { QuoteStatusBadge } from "./quote-status";
import { StartQuoteButton } from "./start-quote-button";

/** Lista de versões da proposta de um serviço, da mais nova para a mais antiga. */
export function QuoteList({
  jobId,
  jobStatus,
  quotes,
  notices = [],
}: {
  jobId: string;
  jobStatus: JobStatus;
  quotes: QuoteRecord[];
  /** Aceites e pedidos de ajuste ainda não vistos (marca a linha da proposta). */
  notices?: QuoteNotice[];
}) {
  const t = useTranslations("quotes.list");
  const ts = useTranslations("jobs.status");
  const today = todayBR();
  const hasDraft = quotes.some((q) => q.status === "draft");
  const current = quotes.find((q) => q.status !== "draft" && q.status !== "superseded");
  const canStart = jobAcceptsQuote(jobStatus);
  const newVersion =
    current &&
    canStartNewVersion(
      displayStatus(current.status, current.validUntil, today),
      jobStatus,
      hasDraft,
    );

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-3">
        <h2 className="text-xl">{t("title")}</h2>
        <div className="ml-auto">
          {newVersion && current ? (
            <StartQuoteButton
              mode="newVersion"
              jobId={jobId}
              quoteId={current.id}
              variant="secondary"
            />
          ) : null}
        </div>
      </div>

      {!canStart ? (
        <p className="rounded-app border-2 border-line-strong p-3">
          {t("locked", { status: ts(jobStatus) })}
        </p>
      ) : null}

      {quotes.length === 0 ? (
        <div className="flex flex-col items-start gap-4 border-y border-line py-6">
          <p className="max-w-prose">{t("empty")}</p>
          {canStart ? <StartQuoteButton mode="start" jobId={jobId} size="field" /> : null}
        </div>
      ) : (
        <List>
          {quotes.map((q) => {
            const status = displayStatus(q.status, q.validUntil, today);
            const total = q.document?.total.amount;
            const when =
              status === "accepted" && q.acceptance
                ? t("acceptedBy", {
                    name: q.acceptance.name,
                    date: formatDateTime(q.acceptance.at),
                  })
                : status === "rejected" && q.rejectedAt
                  ? t("rejectedOn", { date: formatDateTime(q.rejectedAt) })
                  : status === "superseded" && q.supersededAt
                    ? t("supersededOn", { date: formatDateTime(q.supersededAt) })
                    : status === "draft"
                      ? t("draftNote")
                      : q.issuedAt
                        ? [
                            t("issuedOn", { date: formatDateTime(q.issuedAt) }),
                            q.validUntil
                              ? status === "expired"
                                ? t("expiredOn", { date: formatIsoDate(q.validUntil) })
                                : t("validUntil", { date: formatIsoDate(q.validUntil) })
                              : null,
                          ]
                            .filter(Boolean)
                            .join(", ")
                        : null;
            return (
              <li key={q.id}>
                <Link
                  href={`/servicos/${jobId}/propostas/${q.id}`}
                  className="flex min-h-16 items-center gap-4 px-1 py-3 hover:bg-brand-50 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand-700"
                >
                  <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                    <span className="font-bold text-ink">
                      {q.number !== null
                        ? t("rowTitle", {
                            number: formatQuoteNumber(q.number),
                            version: q.version ?? 1,
                          })
                        : t("draftTitle")}
                    </span>
                    {when ? <span className="text-sm text-ink">{when}</span> : null}
                    {notices
                      .filter((n) => n.quoteId === q.id)
                      .map((n) => (
                        <Badge key={n.eventId} role="confirm" className="self-start">
                          {t(n.kind === "accepted" ? "newAccepted" : "newAdjust")}
                        </Badge>
                      ))}
                  </span>
                  <span className="flex shrink-0 flex-col items-end gap-1 text-right">
                    {total !== undefined ? (
                      <span className="font-display text-lg leading-tight font-bold tabular">
                        {formatMoney(total)}
                      </span>
                    ) : null}
                    <QuoteStatusBadge status={status} />
                  </span>
                </Link>
              </li>
            );
          })}
        </List>
      )}
    </div>
  );
}
