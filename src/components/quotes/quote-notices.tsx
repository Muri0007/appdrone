import { CircleAlert, FileCheck2 } from "lucide-react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import type { QuoteNotice } from "@/domain/quotes/record";
import { formatQuoteNumber } from "@/domain/quotes/share";
import { formatDateTime } from "@/lib/format";

/**
 * Novidades das propostas no Início: cliente aceitou ou pediu ajuste e ninguém da equipe viu ainda. Cada linha leva à
 * proposta (onde se aprova o serviço ou se faz a versão nova). Some sozinho quando alguém abre a proposta.
 */
export function QuoteNotices({ notices }: { notices: QuoteNotice[] }) {
  const t = useTranslations("quotes.notices");
  if (notices.length === 0) return null;
  return (
    <section aria-labelledby="quote-notices-title" className="mb-6 flex flex-col gap-2">
      <h2 id="quote-notices-title" className="text-xl">
        {t("title")}
      </h2>
      <ul
        className="flex flex-col divide-y divide-line border-y border-line"
        data-testid="quote-notices"
      >
        {notices.map((n) => {
          const accepted = n.kind === "accepted";
          const name = n.actorName ?? "";
          const number = formatQuoteNumber(n.number);
          const Icon = accepted ? FileCheck2 : CircleAlert;
          return (
            <li key={n.eventId}>
              <Link
                href={`/servicos/${n.jobId}/propostas/${n.quoteId}`}
                className="flex min-h-touch items-start gap-3 py-3 hover:bg-brand-50"
              >
                <Icon
                  className={accepted ? "mt-0.5 size-5 shrink-0 text-ok" : "mt-0.5 size-5 shrink-0"}
                  aria-hidden
                />
                <span className="flex flex-col">
                  <span className="font-bold">
                    {accepted ? t("accepted", { name, number }) : t("adjust", { name, number })}
                  </span>
                  {n.message ? <span className="line-clamp-2 max-w-prose">{n.message}</span> : null}
                  <span className="text-sm">{formatDateTime(n.at)}</span>
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
