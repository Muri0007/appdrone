"use client";

import { useTranslations } from "next-intl";
import * as React from "react";
import { Badge } from "@/components/ui/badge";
import type { QuoteEventRecord } from "@/domain/quotes/record";
import { formatDateTime } from "@/lib/format";
import { markQuoteEventsSeenAction } from "@/server/actions/quotes";

/**
 * O que aconteceu com a proposta (emitida, o cliente abriu, pediu ajuste, aceitou…), do mais novo para o mais antigo.
 * Ao abrir, os avisos novos (aceite e pedido de ajuste) são marcados como vistos: somem do Início e da lista.
 */
export function QuoteHistory({ quoteId, events }: { quoteId: string; events: QuoteEventRecord[] }) {
  const t = useTranslations("quotes.history");
  const hasUnseen = events.some((e) => e.unseen);
  React.useEffect(() => {
    if (hasUnseen) void markQuoteEventsSeenAction({ id: quoteId });
  }, [hasUnseen, quoteId]);

  return (
    <section
      aria-labelledby="history-title"
      className="flex flex-col gap-2 border-t border-line pt-4"
    >
      <h3 id="history-title" className="text-lg">
        {t("title")}
      </h3>
      {events.length === 0 ? (
        <p>{t("empty")}</p>
      ) : (
        <ul
          className="flex flex-col divide-y divide-line border-y border-line"
          data-testid="quote-history"
        >
          {events.map((e) => {
            const who = e.actorName ?? "";
            const text = t(`events.${e.kind}` as "events.issued", { name: who });
            const by =
              who && e.kind !== "accepted" && e.kind !== "adjust_requested"
                ? ` ${t("by", { name: who })}`
                : "";
            return (
              <li key={e.id} className="flex flex-col gap-1 py-3">
                <p className="flex flex-wrap items-center gap-2 font-bold">
                  {text}
                  {by}
                  {e.unseen ? <Badge role="confirm">{t("new")}</Badge> : null}
                </p>
                {e.message ? <p className="max-w-prose whitespace-pre-line">{e.message}</p> : null}
                <p className="text-sm">{formatDateTime(e.at)}</p>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
