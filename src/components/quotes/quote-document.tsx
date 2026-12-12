import { cn } from "cn";
import { Ban, CircleCheck, CircleDot, Clock, FilePen, Minus, Replace } from "lucide-react";
import { useTranslations } from "next-intl";
import { formatIsoDate } from "@/domain/quotes/dates";
import type { QuoteDocument } from "@/domain/quotes/document";
import { formatQuoteNumber } from "@/domain/quotes/share";
import type { QuoteDisplayStatus } from "@/domain/quotes/status";
import { formatTaxId } from "@/domain/tax-id";
import { formatDateTime, formatMoney, formatNumber } from "@/lib/format";

/** Situação como o documento mostra no carimbo. `revoked`: o dono desativou o link (só na página pública). */
export type StampState = QuoteDisplayStatus | "revoked" | "preview";

export type QuoteDocumentViewProps = {
  document: QuoteDocument;
  /** `null` na prévia do rascunho: o número nasce na emissão. */
  number: number | null;
  version: number | null;
  state: StampState;
  /** Quem aceitou e quando (só em "aceita"). */
  acceptance?: { name: string; at: string } | null;
  /** Data da recusa ou da substituição, quando houver. */
  closedAt?: string | null;
  /** Endereço do logotipo (do Storage, ou do proxy da página pública). Sem ele o cabeçalho fica só com o nome. */
  logoUrl?: string | null;
  className?: string;
};

const STAMP: Record<
  StampState,
  { tone: "ok" | "alert" | "confirm" | "plain"; icon: typeof CircleCheck }
> = {
  issued: { tone: "plain", icon: Clock },
  accepted: { tone: "ok", icon: CircleCheck },
  rejected: { tone: "alert", icon: Ban },
  expired: { tone: "alert", icon: Clock },
  superseded: { tone: "confirm", icon: Replace },
  revoked: { tone: "alert", icon: Ban },
  draft: { tone: "confirm", icon: FilePen },
  preview: { tone: "confirm", icon: FilePen },
};

const TONE_CLASS = {
  ok: "border-ok text-ink",
  alert: "border-alert text-ink",
  confirm: "border-confirm text-ink",
  plain: "border-ink text-ink",
} as const;

/**
 * Carimbo de situação: plano, contornado, com ícone + texto + data (nunca só cor). Texto sempre `ink`; o tom aparece no
 * contorno e no ícone (ADR-0012).
 */
function Stamp({
  state,
  doc,
  acceptance,
  closedAt,
}: Pick<QuoteDocumentViewProps, "state" | "acceptance" | "closedAt"> & { doc: QuoteDocument }) {
  const t = useTranslations("quotes.view.stamp");
  const { tone, icon: Icon } = STAMP[state];
  const until = formatIsoDate(doc.conditions.validUntil);
  const text =
    state === "issued"
      ? t("issued", { date: until })
      : state === "expired"
        ? t("expired", { date: until })
        : state === "accepted"
          ? acceptance
            ? t("accepted", { date: formatDateTime(acceptance.at), name: acceptance.name })
            : t("acceptedPlain")
          : state === "rejected"
            ? closedAt
              ? t("rejectedOn", { date: formatDateTime(closedAt) })
              : t("rejected")
            : state === "superseded"
              ? t("superseded")
              : state === "revoked"
                ? t("revoked")
                : t("preview");
  return (
    <p
      className={cn(
        "inline-flex items-start gap-2 rounded-[2px] border-2 px-3 py-2 font-bold text-ink",
        TONE_CLASS[tone],
      )}
      data-stamp={state}
    >
      <Icon
        className={cn(
          "mt-0.5 size-5 shrink-0",
          tone === "ok" && "text-ok",
          tone === "alert" && "text-alert",
        )}
        aria-hidden
      />
      <span>{text}</span>
    </p>
  );
}

/**
 * O documento do cliente (F6, docs/F6-PLANO.md §5.3 e §5.4): uma nota de serviço, não um painel. Um só bloco, seções
 * separadas por filete fino, cantos de 2 px e sem sombra. A cor da empresa aparece no filete, na linha do total e (fora
 * daqui) no botão de aceitar. Mostra só o que está em `document`: o mesmo componente serve para a prévia do dono e para a
 * página pública.
 */
export function QuoteDocumentView({
  document: doc,
  number,
  version,
  state,
  acceptance,
  closedAt,
  logoUrl,
  className,
}: QuoteDocumentViewProps) {
  const t = useTranslations("quotes.view");
  const color = doc.company.brandColor;
  const contact = [doc.company.phone, doc.company.email].filter(Boolean).join(" · ");
  const cropLine = [doc.service.property, doc.service.cropTarget].filter(Boolean).join(" – ");
  const rate = doc.service.applicationRateLHa;
  const sizeLine = [
    t("area", { area: formatNumber(doc.service.areaHa) }),
    rate > 0 ? t("rate", { rate: formatNumber(rate) }) : null,
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    <article
      className={cn(
        "rounded-[2px] border border-line-strong bg-paper p-4 text-ink sm:p-6",
        className,
      )}
      data-testid="quote-document"
    >
      <header className="flex flex-col gap-1">
        <div className="flex items-center gap-3">
          {logoUrl ? (
            // eslint-disable-next-line @next/next/no-img-element -- endereço do Storage ou da rota do app, não passa pelo otimizador
            <img src={logoUrl} alt="" className="max-h-10 max-w-[96px] shrink-0 object-contain" />
          ) : null}
          <h2 className="font-display text-xl leading-tight font-bold break-words">
            {doc.company.name}
          </h2>
        </div>
        {doc.company.taxId ? (
          <p className="text-sm">
            {t(doc.company.taxId.length === 11 ? "cpf" : "cnpj", {
              value: formatTaxId(doc.company.taxId),
            })}
          </p>
        ) : null}
        {contact ? <p className="text-sm break-words">{contact}</p> : null}
      </header>
      <div
        aria-hidden
        className="my-3 h-0.5"
        style={{ backgroundColor: color }}
        data-testid="quote-rule"
      />

      <div className="flex flex-col gap-3">
        <div>
          <p className="font-bold">
            {number === null
              ? t("draftNumber")
              : t("number", { number: formatQuoteNumber(number), version: version ?? 1 })}
          </p>
          <p className="text-sm">
            {t("issuedOn", { date: formatIsoDate(doc.conditions.issuedOn) })}
          </p>
        </div>
        <div>
          <Stamp state={state} doc={doc} acceptance={acceptance} closedAt={closedAt} />
        </div>
      </div>

      <section aria-labelledby="qd-for" className="mt-5 border-t border-line pt-4">
        <h3 id="qd-for" className="text-sm font-bold">
          {t("for")}
        </h3>
        <p className="text-lg font-bold break-words">{doc.client.name}</p>
        <p className="break-words">{cropLine}</p>
        <p>{sizeLine}</p>
        {doc.service.fieldDays > 0 ? (
          <p>{t("fieldDays", { days: doc.service.fieldDays })}</p>
        ) : null}
      </section>

      <section aria-labelledby="qd-service" className="mt-5 border-t border-line pt-4">
        <h3 id="qd-service" className="font-bold">
          {doc.application.label}
        </h3>
        {/* A linha da conta: de onde vem o total, como na nota de balcão. */}
        <p className="mt-2 text-lg tabular" data-testid="quote-sum">
          <span>
            {formatNumber(doc.application.quantity)} ha ×{" "}
            {t("perHectare", { price: formatMoney(doc.application.unitPrice) })}
          </span>
        </p>
        <p className="text-right text-lg font-bold tabular">
          = {formatMoney(doc.application.amount)}
        </p>

        {doc.inclusions.length > 0 ? (
          <ul className="mt-4 flex flex-col divide-y divide-dashed divide-line-strong border-t border-dashed border-line-strong">
            {doc.inclusions.map((item) => (
              <li key={item.key} className="py-2">
                <p className="text-sm">{item.label}</p>
                <p className="flex items-start gap-2 font-bold">
                  {item.included ? (
                    <CircleDot className="mt-0.5 size-5 shrink-0 text-ok" aria-hidden />
                  ) : (
                    <Minus className="mt-0.5 size-5 shrink-0" aria-hidden />
                  )}
                  <span>{item.status}</span>
                </p>
              </li>
            ))}
          </ul>
        ) : null}
      </section>

      {/* Filete duplo em cima do total, como a soma de uma nota em papel. */}
      <div
        aria-hidden
        className="mt-5 h-[5px] border-y-2"
        style={{ borderColor: color }}
        data-testid="quote-double-rule"
      />
      <p
        className="mt-2 flex flex-wrap items-baseline justify-between gap-x-3"
        data-testid="quote-total"
      >
        <span className="text-lg font-bold whitespace-nowrap">{t("total")}</span>
        <span className="font-display text-2xl font-bold tabular sm:text-3xl" style={{ color }}>
          {formatMoney(doc.total.amount)}
        </span>
      </p>

      <section aria-labelledby="qd-conditions" className="mt-5 border-t border-line pt-4">
        <h3 id="qd-conditions" className="font-bold">
          {t("conditions")}
        </h3>
        <dl className="mt-1 flex flex-col gap-2">
          <div>
            <dt className="text-sm font-bold">{t("payment")}</dt>
            <dd>{doc.conditions.payment}</dd>
          </div>
          <div>
            <dt className="text-sm font-bold">{t("validity")}</dt>
            <dd>{doc.conditions.validity}</dd>
          </div>
          {doc.terms.map((term, i) => (
            <div key={i}>
              <dt className="text-sm font-bold">{term.title}</dt>
              <dd className="max-w-prose">{term.text}</dd>
            </div>
          ))}
        </dl>
      </section>

      {doc.notes ? (
        <section aria-labelledby="qd-notes" className="mt-5 border-t border-line pt-4">
          <h3 id="qd-notes" className="font-bold">
            {t("notes")}
          </h3>
          <p className="max-w-prose break-words whitespace-pre-line">{doc.notes}</p>
        </section>
      ) : null}

      {doc.footer ? (
        <footer className="mt-5 border-t border-line pt-3 text-sm break-words">{doc.footer}</footer>
      ) : null}
    </article>
  );
}
