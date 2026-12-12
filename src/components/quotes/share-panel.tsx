"use client";

import { Copy, Link2Off, Mail, MessageCircle, Send } from "lucide-react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import * as React from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { FieldWithHelp, TextArea, TextField } from "@/components/ui/field";
import { Notice } from "@/components/ui/notice";
import { formatIsoDate } from "@/domain/quotes/dates";
import type { ClientContact } from "@/domain/quotes/record";
import { formatQuoteNumber, whatsappUrl } from "@/domain/quotes/share";
import { formatMoney } from "@/lib/format";
import {
  markQuoteRejectedAction,
  renewQuoteLinkAction,
  revokeQuoteLinkAction,
  sendQuoteEmailAction,
} from "@/server/actions/quotes";

type Props = {
  quoteId: string;
  /** Endereço público do link ativo, ou `null` se não há (desativado ou nunca teve). */
  url: string | null;
  contact: ClientContact | null;
  company: string;
  clientName: string;
  number: number;
  total: number;
  validUntil: string;
  /** Substituída por versão mais nova: não se envia mais. */
  superseded: boolean;
  /** "local": o e-mail cai no Mailpit (teste). "off": o envio real está desligado. */
  emailDriver: "local" | "off";
};

/** Compartilhar a proposta: copiar o link, abrir o WhatsApp com a mensagem pronta, e-mail, desativar e gerar link novo. */
export function SharePanel(props: Props) {
  const t = useTranslations("quotes.share");
  const tw = useTranslations("quotes");
  const te = useTranslations("quotes.errors");
  const router = useRouter();
  const [emailOpen, setEmailOpen] = React.useState(false);
  const [askRevoke, setAskRevoke] = React.useState(false);
  const [busy, setBusy] = React.useState(false);

  if (props.superseded) {
    return (
      <section
        aria-labelledby="share-title"
        className="flex flex-col gap-2 border-t border-line pt-4"
      >
        <h3 id="share-title" className="text-lg">
          {t("title")}
        </h3>
        <p className="max-w-prose">{t("supersededNote")}</p>
      </section>
    );
  }

  async function copy() {
    if (!props.url) return;
    try {
      await navigator.clipboard.writeText(props.url);
      toast.success(t("copied"));
    } catch {
      (document.getElementById("share-link") as HTMLInputElement | null)?.select();
      toast.error(t("copyFailed"));
    }
  }

  async function run(
    action: () => Promise<{ status: "success" } | { status: "error"; error: string }>,
    ok: string,
  ) {
    setBusy(true);
    try {
      const res = await action();
      if (res.status === "success") {
        toast.success(ok);
        router.refresh();
      } else toast.error(te(res.error as "generic"));
    } catch {
      toast.error(te("generic"));
    } finally {
      setBusy(false);
      setAskRevoke(false);
    }
  }

  const message = props.url
    ? tw("whatsapp", {
        client: props.clientName,
        number: formatQuoteNumber(props.number),
        company: props.company,
        total: formatMoney(props.total),
        validUntil: formatIsoDate(props.validUntil),
        url: props.url,
      })
    : "";

  return (
    <section
      aria-labelledby="share-title"
      className="flex flex-col gap-3 border-t border-line pt-4"
    >
      <h3 id="share-title" className="text-lg">
        {t("title")}
      </h3>
      <p className="max-w-prose">{t("intro")}</p>

      {props.url ? (
        <>
          <FieldWithHelp id="share-link" label={t("linkLabel")}>
            {(a11y) => (
              <TextField
                {...a11y}
                readOnly
                value={props.url ?? ""}
                onFocus={(e) => e.currentTarget.select()}
                data-testid="share-link"
              />
            )}
          </FieldWithHelp>
          <div className="flex flex-wrap gap-3">
            <Button type="button" variant="primary" onClick={copy}>
              <Copy aria-hidden />
              {t("copy")}
            </Button>
            <Button asChild variant="secondary">
              <a
                href={whatsappUrl(props.contact?.phone, message)}
                target="_blank"
                rel="noopener noreferrer"
              >
                <MessageCircle aria-hidden />
                {t("whatsapp")}
              </a>
            </Button>
            <Button
              type="button"
              variant="secondary"
              aria-expanded={emailOpen}
              onClick={() => setEmailOpen((v) => !v)}
            >
              <Mail aria-hidden />
              {t("email")}
            </Button>
          </div>
          <p className="max-w-prose text-sm">{t("whatsappHelp")}</p>
          {emailOpen ? (
            <EmailForm
              quoteId={props.quoteId}
              defaultTo={props.contact?.email ?? ""}
              driver={props.emailDriver}
            />
          ) : null}
          <div>
            <Button type="button" variant="quiet" onClick={() => setAskRevoke(true)}>
              <Link2Off aria-hidden />
              {t("revoke")}
            </Button>
          </div>
        </>
      ) : (
        <div className="flex flex-col items-start gap-3">
          <Notice tone="confirm">
            <p>{t("noLink")}</p>
          </Notice>
          <Button
            type="button"
            variant="primary"
            disabled={busy}
            onClick={() => run(() => renewQuoteLinkAction({ id: props.quoteId }), t("renewed"))}
          >
            {t("renew")}
          </Button>
        </div>
      )}

      <Dialog open={askRevoke} onOpenChange={(open) => !open && !busy && setAskRevoke(false)}>
        <DialogContent title={t("revokeTitle")} description={t("revokeBody")}>
          <div className="flex flex-wrap justify-end gap-3">
            <Button
              type="button"
              variant="quiet"
              disabled={busy}
              onClick={() => setAskRevoke(false)}
            >
              {t("cancel")}
            </Button>
            <Button
              type="button"
              variant="danger"
              disabled={busy}
              onClick={() => run(() => revokeQuoteLinkAction({ id: props.quoteId }), t("revoked"))}
            >
              {t("revokeConfirm")}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </section>
  );
}

function EmailForm({
  quoteId,
  defaultTo,
  driver,
}: {
  quoteId: string;
  defaultTo: string;
  driver: "local" | "off";
}) {
  const t = useTranslations("quotes.share");
  const te = useTranslations("quotes.errors");
  const [to, setTo] = React.useState(defaultTo);
  const [note, setNote] = React.useState("");
  const [sending, setSending] = React.useState(false);
  const [result, setResult] = React.useState<{ ok: boolean; text: string } | null>(null);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (sending) return;
    setSending(true);
    setResult(null);
    try {
      const res = await sendQuoteEmailAction({ id: quoteId, to, note });
      setResult(
        res.status === "success"
          ? { ok: true, text: t("emailSent") }
          : { ok: false, text: te(res.error) },
      );
    } catch {
      setResult({ ok: false, text: te("generic") });
    } finally {
      setSending(false);
    }
  }

  return (
    <form
      onSubmit={submit}
      noValidate
      className="flex max-w-xl flex-col gap-3 rounded-app border-2 border-line-strong p-4"
    >
      <Notice tone="confirm">
        <p>{driver === "local" ? t("emailLocalNote") : t("emailOffNote")}</p>
      </Notice>
      <FieldWithHelp id="share-mail-to" label={t("emailTo")} required>
        {(a11y) => (
          <TextField
            {...a11y}
            type="email"
            value={to}
            onChange={(e) => setTo(e.target.value)}
            autoComplete="off"
            maxLength={200}
          />
        )}
      </FieldWithHelp>
      <FieldWithHelp id="share-mail-note" label={t("emailNote")}>
        {(a11y) => (
          <TextArea
            {...a11y}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            maxLength={500}
            rows={3}
          />
        )}
      </FieldWithHelp>
      {result ? (
        <p
          role={result.ok ? "status" : "alert"}
          className={result.ok ? "font-bold" : "font-bold text-alert"}
        >
          {result.text}
        </p>
      ) : null}
      <Button
        type="submit"
        variant="secondary"
        disabled={sending || driver === "off"}
        className="self-start"
      >
        <Send aria-hidden />
        {sending ? t("emailSending") : t("emailSend")}
      </Button>
    </form>
  );
}

/** Marcar a proposta como recusada (o cliente só tem Aceitar e Pedir ajuste): pede o motivo e guarda no histórico. */
export function RejectQuote({ quoteId }: { quoteId: string }) {
  const t = useTranslations("quotes.reject");
  const tc = useTranslations("quotes.share");
  const te = useTranslations("quotes.errors");
  const router = useRouter();
  const [open, setOpen] = React.useState(false);
  const [reason, setReason] = React.useState("");
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setError(null);
    try {
      const res = await markQuoteRejectedAction({ id: quoteId, reason });
      if (res.status === "success") {
        toast.success(t("done"));
        setOpen(false);
        router.refresh();
      } else setError(te(res.error as "generic"));
    } catch {
      setError(te("generic"));
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <Button type="button" variant="quiet" onClick={() => setOpen(true)}>
        {t("action")}
      </Button>
      <Dialog open={open} onOpenChange={(next) => !busy && setOpen(next)}>
        <DialogContent title={t("title")} description={t("body")}>
          <form onSubmit={submit} noValidate className="flex flex-col gap-4">
            <FieldWithHelp id="reject-reason" label={t("reason")} help={t("reasonHelp")} required>
              {(a11y) => (
                <TextArea
                  {...a11y}
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  maxLength={500}
                  rows={3}
                  autoFocus
                />
              )}
            </FieldWithHelp>
            {error ? (
              <p role="alert" className="font-bold text-alert">
                {error}
              </p>
            ) : null}
            <div className="flex flex-wrap justify-end gap-3">
              <Button type="button" variant="quiet" disabled={busy} onClick={() => setOpen(false)}>
                {tc("cancel")}
              </Button>
              <Button type="submit" variant="danger" disabled={busy || reason.trim().length < 3}>
                {t("confirm")}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
