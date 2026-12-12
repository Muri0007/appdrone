"use client";

import { cn } from "cn";
import { CircleAlert, CircleCheck, TriangleAlert } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import * as React from "react";
import { toast } from "sonner";
import type { JobStatus } from "@/domain/jobs/status";
import type { EmitBlocker, EmitWarning } from "@/domain/quotes/blockers";
import { todayBR } from "@/domain/quotes/dates";
import { buildQuoteDocument, type Translate } from "@/domain/quotes/document";
import { INCLUSION_KEYS, quoteOptionsSchema, type QuoteOptions } from "@/domain/quotes/options";
import type { QuoteSettingsData } from "@/domain/quotes/settings";
import type { QuoteErrorCode } from "@/domain/quotes/errors";
import type { QuoteNumbers } from "@/engine";
import { formatMoney } from "@/lib/format";
import {
  emitQuoteAction,
  removeQuoteDraftAction,
  saveQuoteOptionsAction,
} from "@/server/actions/quotes";
import { useShellStatus } from "@/components/shell/shell-status";
import { Button } from "@/components/ui/button";
import { ChoiceRow } from "@/components/ui/choice-row";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { FieldWithHelp, NumberField, TextArea, TextField } from "@/components/ui/field";
import { Notice } from "@/components/ui/notice";
import { QuoteDocumentView } from "./quote-document";

/** O que a prévia precisa para montar o documento (vem do cálculo do serviço, no servidor). */
export type PreviewSource = {
  quote: QuoteNumbers;
  included: { mapping: boolean; visit: boolean; monitoring: boolean; products: boolean };
  paymentTermDays: number;
  clientName: string;
  propertyName: string;
  cropTarget: string | null;
};

type Props = {
  jobId: string;
  jobStatus: JobStatus;
  quoteId: string;
  options: QuoteOptions;
  settings: QuoteSettingsData;
  company: { name: string; taxId: string | null; state: string };
  logoUrl: string | null;
  /** `null` = o serviço ainda não pode ser calculado (sem prévia). */
  preview: PreviewSource | null;
  blockers: EmitBlocker[];
  warnings: EmitWarning[];
};

type Draft = Omit<QuoteOptions, "validityDays"> & { validityDays: number | null };

/**
 * Editor do rascunho (T6.4, docs/F6-PLANO.md §5.5): à esquerda "Antes de emitir" e as escolhas; à direita a prévia, que
 * é o MESMO documento que o cliente vai ver. No celular vira duas abas (Editar e Prévia) e o botão de emitir fica
 * fixo embaixo. As escolhas salvam sozinhas; o preço nunca se digita aqui (vem do Resumo do serviço).
 */
export function QuoteEditor(props: Props) {
  const { jobId, jobStatus, quoteId, settings, company, logoUrl, preview } = props;
  const t = useTranslations("quotes.editor");
  const tDoc = useTranslations("quotes.doc");
  const te = useTranslations("quotes.errors");
  const router = useRouter();
  const { setSave } = useShellStatus();

  const [values, setValues] = React.useState<Draft>(props.options);
  const [tab, setTab] = React.useState<"edit" | "preview">("edit");
  const [emitting, setEmitting] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [blockers, setBlockers] = React.useState<EmitBlocker[]>(props.blockers);
  const [askLoss, setAskLoss] = React.useState(false);
  const [askDiscard, setAskDiscard] = React.useState(false);
  const [badInput, setBadInput] = React.useState(false);

  const saved = React.useRef(JSON.stringify(props.options));
  const latest = React.useRef(values);
  React.useEffect(() => {
    latest.current = values;
  }, [values]);

  const parsed = React.useMemo(() => quoteOptionsSchema.safeParse(values), [values]);
  // Enquanto o campo está inválido (ex.: validade apagada), a prévia fica com as últimas escolhas salvas.
  const previewOptions = parsed.success ? parsed.data : props.options;
  const valid = parsed.success && !badInput;
  const set = <K extends keyof Draft>(key: K, value: Draft[K]) =>
    setValues((v) => ({ ...v, [key]: value }));

  /** Salva as escolhas se mudaram. `true` quando está tudo salvo (ou nada a salvar). */
  const flush = React.useCallback(async (): Promise<boolean> => {
    const check = quoteOptionsSchema.safeParse(latest.current);
    if (!check.success) return false;
    const json = JSON.stringify(check.data);
    if (json === saved.current) return true;
    setSave("saving");
    try {
      const res = await saveQuoteOptionsAction({ id: quoteId, options: check.data });
      if (res.status === "success") {
        saved.current = json;
        setSave("saved");
        return true;
      }
      setSave("error");
      setError(te(res.error));
    } catch {
      setSave("error");
      setError(te("generic"));
    }
    return false;
  }, [quoteId, setSave, te]);

  React.useEffect(() => {
    if (!parsed.success || JSON.stringify(parsed.data) === saved.current) return;
    const timer = setTimeout(() => void flush(), 700);
    return () => clearTimeout(timer);
  }, [parsed.success, parsed.data, flush]);

  const doc = React.useMemo(() => {
    if (!preview) return null;
    try {
      return buildQuoteDocument({
        issuedOn: todayBR(),
        company: { ...company, hasLogo: logoUrl !== null },
        settings,
        clientName: preview.clientName || t("placeholder.client"),
        propertyName: preview.propertyName || t("placeholder.property"),
        cropTarget: preview.cropTarget,
        quote: preview.quote,
        included: preview.included,
        paymentTermDays: preview.paymentTermDays,
        options: previewOptions,
        t: tDoc as unknown as Translate,
      });
    } catch {
      return null;
    }
  }, [preview, company, logoUrl, settings, previewOptions, t, tDoc]);

  async function emit(confirmLoss: boolean) {
    setError(null);
    setEmitting(true);
    try {
      if (!(await flush())) {
        setError((e) => e ?? te("invalidOptions"));
        return;
      }
      const res = await emitQuoteAction({ id: quoteId, confirmLoss });
      if (res.status === "success") {
        toast.success(t("emitted", { number: String(res.number).padStart(4, "0") }));
        router.replace(`/servicos/${jobId}/propostas/${quoteId}`);
        router.refresh();
        return;
      }
      if (res.status === "blocked") {
        setBlockers(res.blockers);
        setTab("edit");
        window.scrollTo({ top: 0, behavior: "smooth" });
        return;
      }
      if (res.status === "confirm") {
        setAskLoss(true);
        return;
      }
      setError(te(res.error as QuoteErrorCode));
    } catch {
      setError(te("generic"));
    } finally {
      setEmitting(false);
    }
  }

  async function discard() {
    setEmitting(true);
    try {
      const res = await removeQuoteDraftAction({ id: quoteId });
      if (res.status === "success") {
        toast.success(t("discarded"));
        router.replace(`/servicos/${jobId}/propostas`);
        router.refresh();
      } else setError(te(res.error));
    } catch {
      setError(te("generic"));
    } finally {
      setEmitting(false);
      setAskDiscard(false);
    }
  }

  const canEmit = blockers.length === 0 && valid && preview !== null && !emitting;
  const price = preview?.quote.pricePerHa;

  return (
    <div className="grid gap-x-8 gap-y-6 lg:grid-cols-[minmax(0,26rem)_minmax(0,1fr)] lg:items-start">
      <div role="tablist" aria-label={t("title")} className="flex border-b border-line lg:hidden">
        {(["edit", "preview"] as const).map((k) => (
          <button
            key={k}
            type="button"
            role="tab"
            id={`qe-tab-${k}`}
            aria-selected={tab === k}
            aria-controls={`qe-panel-${k}`}
            onClick={() => setTab(k)}
            className={cn(
              "-mb-px min-h-touch flex-1 cursor-pointer border-b-[3px] px-4 text-base text-ink outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand-700",
              tab === k ? "border-brand-700 font-bold text-brand-900" : "border-transparent",
            )}
          >
            {t(k === "edit" ? "tabEdit" : "tabPreview")}
          </button>
        ))}
      </div>

      <div
        role="tabpanel"
        id="qe-panel-edit"
        aria-labelledby="qe-tab-edit"
        className={cn("flex min-w-0 flex-col gap-8", tab !== "edit" && "max-lg:hidden")}
      >
        <BeforePanel
          blockers={blockers}
          warnings={props.warnings}
          jobId={jobId}
          status={jobStatus}
        />

        <section aria-labelledby="qe-items" className="flex flex-col gap-3">
          <div>
            <h2 id="qe-items" className="text-lg">
              {t("items.title")}
            </h2>
            <p className="text-sm">{t("items.help")}</p>
          </div>
          {INCLUSION_KEYS.map((key) => {
            const field = `show${key[0].toUpperCase()}${key.slice(1)}` as
              "showMapping" | "showVisit" | "showMonitoring" | "showProducts";
            const item = tDoc(key);
            const state = tDoc(`${key}${preview?.included[key] ? "Yes" : "No"}`);
            return (
              <ChoiceRow
                key={key}
                type="checkbox"
                title={t("items.show", { item })}
                help={t("items.now", { status: state })}
                checked={values[field]}
                onChange={(e) => set(field, e.currentTarget.checked)}
              />
            );
          })}
        </section>

        <section aria-labelledby="qe-conditions" className="flex flex-col gap-4">
          <h2 id="qe-conditions" className="text-lg">
            {t("conditions.title")}
          </h2>
          <FieldWithHelp
            id="qe-validity"
            label={t("conditions.validity")}
            unit={t("conditions.days")}
            error={!valid && values.validityDays === null ? te("invalidOptions") : undefined}
            required
          >
            {(a11y) => (
              <NumberField
                {...a11y}
                value={values.validityDays}
                maxDecimals={0}
                onValueChange={(v) => set("validityDays", v)}
                onInvalidChange={setBadInput}
              />
            )}
          </FieldWithHelp>
          <FieldWithHelp
            id="qe-payment"
            label={t("conditions.payment")}
            help={t("conditions.paymentHelp")}
          >
            {(a11y) => (
              <TextField
                {...a11y}
                maxLength={120}
                value={values.paymentForm}
                onChange={(e) => set("paymentForm", e.currentTarget.value)}
              />
            )}
          </FieldWithHelp>
          <FieldWithHelp
            id="qe-notes"
            label={t("conditions.notes")}
            help={t("conditions.notesHelp")}
          >
            {(a11y) => (
              <TextArea
                {...a11y}
                rows={3}
                maxLength={500}
                value={values.notes}
                onChange={(e) => set("notes", e.currentTarget.value)}
              />
            )}
          </FieldWithHelp>
        </section>

        {preview ? (
          <p className="max-w-prose">
            {t("price.line", {
              price: formatMoney(price ?? 0),
              total: formatMoney(preview.quote.total),
            })}{" "}
            {t("price.change")}{" "}
            <Link
              href={`/servicos/${jobId}/resultado`}
              className="font-bold text-brand-700 underline underline-offset-4 hover:text-brand-900"
            >
              {t("price.link")}
            </Link>
          </p>
        ) : null}

        <div>
          <Button variant="quiet" onClick={() => setAskDiscard(true)} disabled={emitting}>
            {t("discard")}
          </Button>
        </div>
      </div>

      <div
        role="tabpanel"
        id="qe-panel-preview"
        aria-labelledby="qe-tab-preview"
        className={cn(
          "min-w-0 lg:sticky lg:top-6 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:max-h-[calc(100vh-3rem)] lg:overflow-y-auto",
          tab !== "preview" && "max-lg:hidden",
        )}
      >
        {doc ? (
          <QuoteDocumentView
            document={doc}
            number={null}
            version={null}
            state="preview"
            logoUrl={logoUrl}
          />
        ) : (
          <p className="rounded-app border-2 border-line-strong p-4">{t("noPreview")}</p>
        )}
      </div>

      <div className="sticky bottom-[calc(4rem+env(safe-area-inset-bottom))] z-30 -mx-4 flex flex-col gap-2 border-t-2 border-ink bg-paper px-4 py-2 md:-mx-8 md:px-8 lg:static lg:col-start-1 lg:mx-0 lg:border-t-0 lg:px-0">
        {error ? (
          <p role="alert" className="font-bold text-alert">
            {error}
          </p>
        ) : null}
        {!canEmit && !emitting ? <p className="text-sm">{t("emitHelp")}</p> : null}
        <Button variant="primary" size="field" disabled={!canEmit} onClick={() => void emit(false)}>
          {emitting ? t("emitting") : t("emit")}
        </Button>
      </div>

      <Dialog open={askLoss} onOpenChange={(open) => !open && !emitting && setAskLoss(false)}>
        <DialogContent title={t("loss.title")} description={t("loss.body")}>
          <div className="flex flex-col gap-3 sm:flex-row-reverse">
            <Button
              variant="danger"
              disabled={emitting}
              onClick={() => {
                setAskLoss(false);
                void emit(true);
              }}
            >
              {t("loss.confirm")}
            </Button>
            <Button variant="primary" onClick={() => setAskLoss(false)}>
              {t("loss.cancel")}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={askDiscard} onOpenChange={setAskDiscard}>
        <DialogContent title={t("discard")} description={t("discardAsk")}>
          <div className="flex flex-col gap-3 sm:flex-row-reverse">
            <Button variant="danger" disabled={emitting} onClick={() => void discard()}>
              {t("discardConfirm")}
            </Button>
            <Button variant="primary" onClick={() => setAskDiscard(false)}>
              {t("loss.cancel")}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

/** "Antes de emitir": cada falta com o atalho para resolver; sem faltas, um aviso verde. */
function BeforePanel({
  blockers,
  warnings,
  jobId,
  status,
}: {
  blockers: EmitBlocker[];
  warnings: EmitWarning[];
  jobId: string;
  status: JobStatus;
}) {
  const t = useTranslations("quotes.editor.before");
  const ts = useTranslations("jobs.status");
  const text = (b: EmitBlocker): { message: string; href?: string; action: string } => {
    switch (b.kind) {
      case "jobStatus":
        return { message: t("jobStatus", { status: ts(status) }), action: t("fix") };
      case "client":
        return {
          message: t("client"),
          href: `/servicos/${jobId}/editar/antes#h-client`,
          action: t("fix"),
        };
      case "property":
        return {
          message: t("property"),
          href: `/servicos/${jobId}/editar/antes#h-client`,
          action: t("fix"),
        };
      case "incomplete":
        return {
          message: t("incomplete"),
          href: `/servicos/${jobId}/resultado`,
          action: t("fix"),
        };
      case "gap":
        return { message: t(`gap.${b.gap}`), href: b.href, action: t("fix") };
      case "examples":
        return {
          message: t("examples", {
            count: b.count,
            area: t(`areas.${b.area}`),
            names: b.names.length > 0 ? ` (${b.names.join(", ")})` : "",
          }),
          href: b.href,
          action: t("review"),
        };
    }
  };
  return (
    <section aria-labelledby="qe-before" className="flex flex-col gap-3">
      <h2 id="qe-before" className="text-lg">
        {t("title")}
      </h2>
      {blockers.length === 0 ? (
        <p className="flex items-start gap-2 font-bold" data-testid="before-ok">
          <CircleCheck className="mt-0.5 size-5 shrink-0 text-ok" aria-hidden />
          {t("ok")}
        </p>
      ) : (
        <ul
          className="flex flex-col divide-y divide-line border-y border-line"
          data-testid="before-blockers"
        >
          {blockers.map((b, i) => {
            const { message, href, action } = text(b);
            return (
              <li key={i} className="flex flex-col gap-1 py-3">
                <p className="flex items-start gap-2">
                  <TriangleAlert className="mt-0.5 size-5 shrink-0" aria-hidden />
                  <span>{message}</span>
                </p>
                {href ? (
                  <Link
                    href={href}
                    className="ml-7 inline-flex min-h-touch items-center font-bold text-brand-700 underline underline-offset-4 hover:text-brand-900"
                  >
                    {action}
                  </Link>
                ) : null}
              </li>
            );
          })}
        </ul>
      )}
      {warnings.map((w) => (
        <Notice key={w.kind} tone="confirm">
          <p className="flex items-start gap-2">
            {w.kind === "loss" ? (
              <CircleAlert className="mt-0.5 size-5 shrink-0 text-alert" aria-hidden />
            ) : null}
            <span>
              {t(
                w.kind === "loss"
                  ? "warnLoss"
                  : w.kind === "belowTarget"
                    ? "warnBelow"
                    : "warnLogo",
              )}
            </span>
          </p>
          {w.kind === "logoFormat" ? (
            <Link
              href="/mais/proposta"
              className="inline-flex min-h-touch items-center font-bold text-brand-700 underline underline-offset-4 hover:text-brand-900"
            >
              {t("changeLogo")}
            </Link>
          ) : null}
        </Notice>
      ))}
    </section>
  );
}
