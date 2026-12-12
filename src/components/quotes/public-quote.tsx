"use client";

import { Download } from "lucide-react";
import { useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import * as React from "react";
import { Button } from "@/components/ui/button";
import { ChoiceRow } from "@/components/ui/choice-row";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { FieldWithHelp, TextArea, TextField } from "@/components/ui/field";
import { Notice } from "@/components/ui/notice";
import {
  ADJUST_MESSAGE_MAX,
  checkAccept,
  checkAdjust,
  type PublicFieldErrors,
  type PublicQuote,
} from "@/domain/quotes/public";
import { clientCanAccept, clientCanAdjust } from "@/domain/quotes/status";
import { formatDateTime, formatMoney } from "@/lib/format";
import { formatQuoteNumber } from "@/domain/quotes/share";
import {
  acceptQuoteAction,
  requestQuoteAdjustAction,
  type PublicQuoteError,
} from "@/server/actions/public-quote";
import { QuoteDocumentView } from "./quote-document";

type Props = {
  token: string;
  quote: PublicQuote;
  /** Logotipo servido pela própria página (`/p/<token>/logo`), ou nada. */
  logoUrl: string | null;
  pdfHref: string;
};

type Sheet = "accept" | "adjust" | null;
type Flash = { tone: "ok" | "confirm"; text: string } | null;

/**
 * A proposta como o cliente vê (F6 T6.6). Sem casca do app, sem login. No celular a única ação principal fica numa barra
 * fixa embaixo (alcance do polegar); no computador as ações ficam numa coluna ao lado do documento; ao imprimir somem.
 */
export function PublicQuoteScreen({ token, quote, logoUrl, pdfHref }: Props) {
  const t = useTranslations("publicQuote");
  const router = useRouter();
  const [sheet, setSheet] = React.useState<Sheet>(null);
  const [flash, setFlash] = React.useState<Flash>(null);

  const { document: doc, status } = quote;
  const canAccept = clientCanAccept(status);
  const canAdjust = clientCanAdjust(status);
  const color = doc.company.brandColor;
  const banner =
    status === "expired" || status === "superseded" || status === "rejected"
      ? t(`banner.${status}`)
      : null;

  function finished(next: Flash) {
    setSheet(null);
    setFlash(next);
    router.refresh();
  }

  return (
    <div className="mx-auto w-full max-w-[1000px] px-4 pt-4 pb-44 md:grid md:grid-cols-[minmax(0,720px)_minmax(0,1fr)] md:items-start md:gap-8 md:pb-10 print:block print:max-w-none print:p-0">
      <div className="flex min-w-0 flex-col gap-4">
        {flash ? (
          <Notice tone={flash.tone} className="print:hidden">
            <p>{flash.text}</p>
          </Notice>
        ) : null}
        {banner ? (
          <Notice tone="confirm" className="print:hidden">
            <p>{banner}</p>
          </Notice>
        ) : null}
        <QuoteDocumentView
          document={doc}
          number={quote.number}
          version={quote.version}
          state={status}
          acceptance={quote.acceptance}
          logoUrl={logoUrl}
          className="print:border-0 print:p-0"
        />
      </div>

      <aside
        aria-label={t("barLabel")}
        className="fixed inset-x-0 bottom-0 z-40 border-t-2 border-ink bg-paper px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] md:sticky md:top-6 md:z-auto md:border-t-0 md:p-0 print:hidden"
      >
        <div className="mx-auto flex max-w-[720px] flex-col gap-1 md:max-w-none">
          {canAccept ? (
            <Button
              size="field"
              className="w-full text-paper hover:opacity-90"
              style={{ backgroundColor: color, borderColor: color }}
              onClick={() => setSheet("accept")}
            >
              {t("accept")}
            </Button>
          ) : null}
          <div className="flex items-center justify-between gap-2 md:flex-col md:items-stretch md:gap-1">
            {canAdjust ? (
              <Button
                variant={canAccept ? "quiet" : "secondary"}
                className="md:w-full"
                onClick={() => setSheet("adjust")}
              >
                {t("adjust")}
              </Button>
            ) : null}
            <Button
              asChild
              variant={canAccept || canAdjust ? "quiet" : "secondary"}
              className="md:w-full"
            >
              <a href={pdfHref} target="_blank" rel="noopener">
                <Download aria-hidden />
                {t("pdf")}
              </a>
            </Button>
          </div>
        </div>
      </aside>

      <Dialog open={sheet === "accept"} onOpenChange={(open) => !open && setSheet(null)}>
        <DialogContent
          title={t("acceptForm.title", {
            number: formatQuoteNumber(quote.number),
            total: formatMoney(doc.total.amount),
          })}
        >
          <AcceptForm
            token={token}
            color={color}
            onDone={(r) =>
              finished(
                r.kind === "accepted"
                  ? { tone: "ok", text: t("banner.accepted") }
                  : r.kind === "already"
                    ? {
                        tone: "confirm",
                        text: t("already", { name: r.name, date: formatDateTime(r.at) }),
                      }
                    : { tone: "confirm", text: t(`errors.${r.error}`) },
              )
            }
          />
        </DialogContent>
      </Dialog>

      <Dialog open={sheet === "adjust"} onOpenChange={(open) => !open && setSheet(null)}>
        <DialogContent title={t("adjustForm.title")} description={t("adjustForm.description")}>
          <AdjustForm
            token={token}
            onDone={(r) =>
              finished(
                r.kind === "sent"
                  ? { tone: "ok", text: t("adjustForm.sent") }
                  : { tone: "confirm", text: t(`errors.${r.error}`) },
              )
            }
          />
        </DialogContent>
      </Dialog>
    </div>
  );
}

/** Erro que a folha mostra sem fechar (o cliente pode corrigir e tentar de novo). */
const RETRYABLE: readonly PublicQuoteError[] = ["tooMany", "generic"];

type AcceptDone =
  | { kind: "accepted" }
  | { kind: "already"; name: string; at: string }
  | { kind: "closed"; error: PublicQuoteError };

function AcceptForm({
  token,
  color,
  onDone,
}: {
  token: string;
  color: string;
  onDone: (r: AcceptDone) => void;
}) {
  const t = useTranslations("publicQuote");
  const [name, setName] = React.useState("");
  const [taxId, setTaxId] = React.useState("");
  const [agree, setAgree] = React.useState(false);
  const [fields, setFields] = React.useState<PublicFieldErrors>({});
  const [problem, setProblem] = React.useState<string | null>(null);
  const [sending, setSending] = React.useState(false);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (sending) return;
    setProblem(null);
    const checked = checkAccept({ name, taxId, agree });
    if (!checked.ok) {
      setFields(checked.fields);
      return;
    }
    setFields({});
    setSending(true);
    try {
      const res = await acceptQuoteAction({ token, name, taxId, agree });
      if (res.status === "success") onDone({ kind: "accepted" });
      else if (res.status === "already") onDone({ kind: "already", name: res.name, at: res.at });
      else if (res.status === "invalid") setFields(res.fields);
      else if (RETRYABLE.includes(res.error)) setProblem(t(`errors.${res.error}`));
      else onDone({ kind: "closed", error: res.error });
    } catch {
      // Sem internet (ou servidor fora): nada foi gravado, e a tela diz isso.
      setProblem(t("errors.offline"));
    } finally {
      setSending(false);
    }
  }

  const err = (field: "name" | "taxId" | "agree") => {
    const code = fields[field];
    return code ? t(`fieldErrors.${field}.${code}` as "fieldErrors.name.required") : undefined;
  };

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-4">
      <FieldWithHelp id="accept-name" label={t("acceptForm.name")} required error={err("name")}>
        {(a11y) => (
          <TextField
            {...a11y}
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              setFields((f) => ({ ...f, name: undefined }));
            }}
            autoComplete="name"
            maxLength={120}
            invalid={Boolean(fields.name)}
          />
        )}
      </FieldWithHelp>
      <FieldWithHelp
        id="accept-taxid"
        label={t("acceptForm.taxId")}
        help={t("acceptForm.taxIdHelp")}
        error={err("taxId")}
      >
        {(a11y) => (
          <TextField
            {...a11y}
            value={taxId}
            onChange={(e) => {
              setTaxId(e.target.value);
              setFields((f) => ({ ...f, taxId: undefined }));
            }}
            autoComplete="off"
            maxLength={24}
            invalid={Boolean(fields.taxId)}
          />
        )}
      </FieldWithHelp>
      <div className="flex flex-col gap-1.5">
        <ChoiceRow
          type="checkbox"
          checked={agree}
          onChange={(e) => {
            setAgree(e.target.checked);
            setFields((f) => ({ ...f, agree: undefined }));
          }}
          title={t("acceptForm.agree")}
          help={t("acceptForm.agreeHelp")}
          invalid={Boolean(fields.agree)}
        />
        {fields.agree ? (
          <p role="alert" className="text-sm font-bold text-alert">
            {err("agree")}
          </p>
        ) : null}
      </div>
      <p className="max-w-prose text-sm">{t("acceptForm.notice")}</p>
      {problem ? (
        <p role="alert" className="rounded-app border-2 border-alert bg-alert-soft p-3 font-bold">
          {problem}
        </p>
      ) : null}
      <Button
        type="submit"
        size="field"
        disabled={sending}
        className="w-full text-paper hover:opacity-90"
        style={{ backgroundColor: color, borderColor: color }}
      >
        {sending ? t("acceptForm.sending") : t("acceptForm.submit")}
      </Button>
    </form>
  );
}

type AdjustDone = { kind: "sent" } | { kind: "closed"; error: PublicQuoteError };

function AdjustForm({ token, onDone }: { token: string; onDone: (r: AdjustDone) => void }) {
  const t = useTranslations("publicQuote");
  const [name, setName] = React.useState("");
  const [message, setMessage] = React.useState("");
  const [fields, setFields] = React.useState<PublicFieldErrors>({});
  const [problem, setProblem] = React.useState<string | null>(null);
  const [sending, setSending] = React.useState(false);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (sending) return;
    setProblem(null);
    const checked = checkAdjust({ name, message });
    if (!checked.ok) {
      setFields(checked.fields);
      return;
    }
    setFields({});
    setSending(true);
    try {
      const res = await requestQuoteAdjustAction({ token, name, message });
      if (res.status === "success") onDone({ kind: "sent" });
      else if (res.status === "invalid") setFields(res.fields);
      else if (RETRYABLE.includes(res.error)) setProblem(t(`errors.${res.error}`));
      else onDone({ kind: "closed", error: res.error });
    } catch {
      setProblem(t("errors.offlineAdjust"));
    } finally {
      setSending(false);
    }
  }

  const err = (field: "name" | "message") => {
    const code = fields[field];
    return code ? t(`fieldErrors.${field}.${code}` as "fieldErrors.name.required") : undefined;
  };
  const left = ADJUST_MESSAGE_MAX - message.length;

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-4">
      <FieldWithHelp id="adjust-name" label={t("adjustForm.name")} required error={err("name")}>
        {(a11y) => (
          <TextField
            {...a11y}
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              setFields((f) => ({ ...f, name: undefined }));
            }}
            autoComplete="name"
            maxLength={120}
            invalid={Boolean(fields.name)}
          />
        )}
      </FieldWithHelp>
      <FieldWithHelp
        id="adjust-message"
        label={t("adjustForm.message")}
        help={t("adjustForm.messageHelp", { left })}
        required
        error={err("message")}
      >
        {(a11y) => (
          <TextArea
            {...a11y}
            value={message}
            onChange={(e) => {
              setMessage(e.target.value);
              setFields((f) => ({ ...f, message: undefined }));
            }}
            rows={5}
            invalid={Boolean(fields.message)}
          />
        )}
      </FieldWithHelp>
      {problem ? (
        <p role="alert" className="rounded-app border-2 border-alert bg-alert-soft p-3 font-bold">
          {problem}
        </p>
      ) : null}
      <Button type="submit" variant="primary" size="field" disabled={sending} className="w-full">
        {sending ? t("adjustForm.sending") : t("adjustForm.submit")}
      </Button>
    </form>
  );
}
