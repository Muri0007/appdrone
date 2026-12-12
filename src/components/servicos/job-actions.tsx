"use client";

import {
  ArrowRight,
  Copy,
  History,
  MoreHorizontal,
  Archive,
  ArchiveRestore,
  Trash2,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import * as React from "react";
import { toast } from "sonner";
import {
  availableTransitions,
  canDelete,
  isForward,
  type JobStatus,
  type Transition,
} from "@/domain/jobs/status";
import {
  archiveJobAction,
  changeStatusAction,
  duplicateJobAction,
  removeJobAction,
} from "@/server/actions/jobs";
import { Button } from "@/components/ui/button";
import { Notice } from "@/components/ui/notice";
import { formatQuoteNumber } from "@/domain/quotes/share";
import { formatDateTime } from "@/lib/format";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { StartQuoteButton } from "@/components/quotes/start-quote-button";
import { FieldWithHelp, TextArea } from "@/components/ui/field";
import { useJobWorkspace } from "./job-workspace";

type MoveKey = `${JobStatus}_${JobStatus}`;
const keyOf = (t: Pick<Transition, "from" | "to">) => `${t.from}_${t.to}` as MoveKey;

/** Moves that go ahead without asking again (the button already says what it does). */
const QUICK: MoveKey[] = ["draft_quoted", "quoted_approved"];

type Ctx = { request: (t: Transition) => void; busy: boolean };
const MoveCtx = React.createContext<Ctx | null>(null);
const useMoves = () => {
  const ctx = React.useContext(MoveCtx);
  if (!ctx) throw new Error("useMoves precisa de <MoveProvider>");
  return ctx;
};

/** Muda a situação: espera o salvamento terminar, pede o motivo quando precisa e mostra o erro com o caminho para resolver. */
export function MoveProvider({ children }: { children: React.ReactNode }) {
  const ws = useJobWorkspace();
  const router = useRouter();
  const t = useTranslations("jobs.actions");
  const te = useTranslations("jobs.errors");
  const ts = useTranslations("jobs.status");
  const [pending, setPending] = React.useState<Transition | null>(null);
  const [note, setNote] = React.useState("");
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState<{ code: string; message: string } | null>(null);

  const run = React.useCallback(
    async (tr: Transition, reason: string) => {
      setBusy(true);
      setError(null);
      try {
        if (!(await ws.settle())) {
          setError({ code: "wait", message: t("waitSave") });
          return;
        }
        const res = await changeStatusAction({
          id: ws.job.id,
          to: tr.to,
          note: reason.trim() || null,
        });
        if (res.status === "success") {
          setPending(null);
          setNote("");
          toast.success(t("done", { status: ts(tr.to) }));
          router.refresh();
        } else {
          setError({ code: res.error, message: te(res.error) });
        }
      } catch {
        setError({ code: "generic", message: te("generic") });
      } finally {
        setBusy(false);
      }
    },
    [router, t, te, ts, ws],
  );

  const request = React.useCallback(
    (tr: Transition) => {
      setError(null);
      setNote("");
      if (QUICK.includes(keyOf(tr)) && !tr.needsNote) void run(tr, "");
      else setPending(tr);
    },
    [run],
  );

  const value = React.useMemo(() => ({ request, busy }), [request, busy]);
  const goFix =
    error?.code === "clientRequired"
      ? { href: `/servicos/${ws.job.id}/editar/antes#h-client`, label: t("fixClient") }
      : error?.code === "incomplete"
        ? { href: `/servicos/${ws.job.id}/resultado`, label: t("fixFields") }
        : null;

  return (
    <MoveCtx.Provider value={value}>
      {children}
      {/* Erro de um movimento rápido (sem diálogo aberto): fica visível no topo do conteúdo. */}
      {!pending && error ? (
        <div
          role="alert"
          className="fixed inset-x-4 bottom-40 z-40 mx-auto flex max-w-lg flex-col gap-2 rounded-app border-2 border-alert bg-alert-soft p-3 text-ink lg:bottom-6"
        >
          <p className="font-bold">{error.message}</p>
          <div className="flex flex-wrap gap-3">
            {goFix ? (
              <Button asChild variant="secondary">
                <Link href={goFix.href} onClick={() => setError(null)}>
                  {goFix.label}
                </Link>
              </Button>
            ) : null}
            <Button type="button" variant="quiet" onClick={() => setError(null)}>
              {t("cancel")}
            </Button>
          </div>
        </div>
      ) : null}
      <Dialog open={pending !== null} onOpenChange={(open) => !open && !busy && setPending(null)}>
        {pending ? (
          <DialogContent
            title={t(`move.${keyOf(pending)}` as "move.draft_quoted")}
            description={t(`hint.${keyOf(pending)}` as "hint.draft_quoted")}
          >
            <form
              className="flex flex-col gap-4"
              onSubmit={(e) => {
                e.preventDefault();
                void run(pending, note);
              }}
            >
              {pending.needsNote ? (
                <FieldWithHelp id="move-note" label={t("reason")} help={t("reasonHelp")} required>
                  {(a11y) => (
                    <TextArea
                      {...a11y}
                      value={note}
                      onChange={(e) => setNote(e.currentTarget.value)}
                      maxLength={500}
                      autoFocus
                    />
                  )}
                </FieldWithHelp>
              ) : null}
              {error ? (
                <p role="alert" className="font-bold text-alert">
                  {error.message}
                </p>
              ) : null}
              <div className="flex flex-wrap justify-end gap-3">
                <Button
                  type="button"
                  variant="quiet"
                  onClick={() => setPending(null)}
                  disabled={busy}
                >
                  {t("cancel")}
                </Button>
                {goFix ? (
                  <Button asChild variant="secondary">
                    <Link href={goFix.href}>{goFix.label}</Link>
                  </Button>
                ) : null}
                <Button
                  type="submit"
                  variant={pending.to === "cancelled" ? "danger" : "primary"}
                  disabled={busy || (pending.needsNote && note.trim().length < 3)}
                >
                  {busy ? t("moving") : t("confirm")}
                </Button>
              </div>
            </form>
          </DialogContent>
        ) : null}
      </Dialog>
    </MoveCtx.Provider>
  );
}

/** Aceite do cliente que ainda espera a aprovação do serviço (F6 T6.7). */
export type PendingAcceptance = { quoteId: string; number: number; name: string; at: string };
const PendingCtx = React.createContext<PendingAcceptance | null>(null);
export const PendingAcceptanceProvider = PendingCtx.Provider;
const usePendingApproval = (): PendingAcceptance | null => {
  const ws = useJobWorkspace();
  const pending = React.useContext(PendingCtx);
  return pending && ws.job.status === "quoted" && !ws.job.archived ? pending : null;
};

/** Em Rascunho e Orçado o passo principal é a proposta; "Marcar como orçado" e "Aprovar" ficam em "Mais ações". */
const quoteFirst = (status: JobStatus) => status === "draft" || status === "quoted";

/** Botão principal do Resumo: "Fazer proposta" (Rascunho e Orçado) ou o próximo passo da situação. */
export function PrimaryAction() {
  const ws = useJobWorkspace();
  const pending = usePendingApproval();
  if (ws.job.archived) return null;
  // O cliente já aceitou: o passo principal deixa de ser "Fazer proposta" e passa a ser aprovar o serviço.
  if (pending) return <AdvanceButton />;
  if (quoteFirst(ws.job.status)) {
    return <StartQuoteButton mode="start" jobId={ws.job.id} before={ws.settle} size="field" />;
  }
  return <AdvanceButton />;
}

/** Faixa do topo do serviço: o cliente aceitou a proposta e falta aprovar o serviço (aceite não aprova sozinho). */
export function PendingApprovalBanner() {
  const ws = useJobWorkspace();
  const pending = usePendingApproval();
  const { request, busy } = useMoves();
  const t = useTranslations("jobs.actions");
  const tq = useTranslations("quotes.pending");
  if (!pending) return null;
  const approve = availableTransitions(ws.job.status, ws.role).find((tr) => tr.to === "approved");
  return (
    <Notice tone="ok" data-testid="pending-approval">
      <p className="font-bold">
        {tq("accepted", {
          name: pending.name,
          number: formatQuoteNumber(pending.number),
          date: formatDateTime(pending.at),
        })}
      </p>
      <div className="flex flex-wrap gap-3">
        {approve ? (
          <Button type="button" variant="primary" disabled={busy} onClick={() => request(approve)}>
            {t(`move.${keyOf(approve)}` as "move.quoted_approved")}
          </Button>
        ) : null}
        <Button asChild variant="secondary">
          <Link href={`/servicos/${ws.job.id}/propostas/${pending.quoteId}`}>{tq("see")}</Link>
        </Button>
      </div>
    </Notice>
  );
}

/** Botão principal do Resumo: o próximo passo da situação (orçar, aprovar, começar, concluir, fechar). */
export function AdvanceButton() {
  const ws = useJobWorkspace();
  const { request, busy } = useMoves();
  const t = useTranslations("jobs.actions");
  const next = availableTransitions(ws.job.status, ws.role).find((tr) => isForward(tr.from, tr.to));
  if (!next || ws.job.archived) return null;
  return (
    <Button
      type="button"
      variant="primary"
      size="field"
      disabled={busy}
      onClick={() => request(next)}
    >
      {t(`move.${keyOf(next)}` as "move.draft_quoted")}
      <ArrowRight aria-hidden />
    </Button>
  );
}

/** Outras ações: voltar, cancelar, reabrir, duplicar, arquivar, excluir rascunho e ver o histórico. */
export function MoreActions() {
  const ws = useJobWorkspace();
  const router = useRouter();
  const { request } = useMoves();
  const t = useTranslations("jobs.actions");
  const te = useTranslations("jobs.errors");
  const [open, setOpen] = React.useState(false);
  const [confirmRemove, setConfirmRemove] = React.useState(false);
  const [busy, setBusy] = React.useState(false);
  const others = availableTransitions(ws.job.status, ws.role).filter(
    (tr) => !isForward(tr.from, tr.to) || quoteFirst(ws.job.status),
  );

  async function after(
    run: () => Promise<{ status: "success"; id?: string } | { status: "error"; error: string }>,
    ok: string,
    goTo?: (id?: string) => string,
  ) {
    setBusy(true);
    try {
      await ws.settle();
      const res = await run();
      if (res.status === "success") {
        toast.success(ok);
        setOpen(false);
        if (goTo) router.push(goTo("id" in res ? res.id : undefined));
        else router.refresh();
      } else toast.error(te(res.error as "generic"));
    } catch {
      toast.error(te("generic"));
    } finally {
      setBusy(false);
      setConfirmRemove(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button type="button" variant="secondary">
          <MoreHorizontal aria-hidden />
          {t("more")}
        </Button>
      </DialogTrigger>
      <DialogContent title={t("moreTitle")}>
        <ul className="flex flex-col divide-y divide-line border-y border-line">
          {others.map((tr) => (
            <li key={tr.to} className="py-2">
              <Button
                type="button"
                variant={tr.to === "cancelled" ? "danger" : "secondary"}
                className="w-full justify-start"
                onClick={() => {
                  setOpen(false);
                  request(tr);
                }}
              >
                {t(`move.${keyOf(tr)}` as "move.draft_quoted")}
              </Button>
              <p className="mt-1 text-sm">{t(`hint.${keyOf(tr)}` as "hint.draft_quoted")}</p>
            </li>
          ))}
          <li className="py-2">
            <Button
              type="button"
              variant="secondary"
              className="w-full justify-start"
              disabled={busy}
              onClick={() =>
                void after(
                  () => duplicateJobAction({ id: ws.job.id }),
                  t("duplicated"),
                  (id) => `/servicos/${id}/editar/antes`,
                )
              }
            >
              <Copy aria-hidden />
              {t("duplicate")}
            </Button>
            <p className="mt-1 text-sm">{t("duplicateHelp")}</p>
          </li>
          <li className="py-2">
            <Button
              type="button"
              variant="secondary"
              className="w-full justify-start"
              disabled={busy}
              onClick={() =>
                void after(
                  () => archiveJobAction({ id: ws.job.id, archived: !ws.job.archived }),
                  ws.job.archived ? t("unarchived") : t("archived"),
                )
              }
            >
              {ws.job.archived ? <ArchiveRestore aria-hidden /> : <Archive aria-hidden />}
              {ws.job.archived ? t("unarchive") : t("archive")}
            </Button>
            <p className="mt-1 text-sm">{t("archiveHelp")}</p>
          </li>
          <li className="py-2">
            <Button asChild variant="secondary" className="w-full justify-start">
              <Link href={`/servicos/${ws.job.id}/historico`} onClick={() => setOpen(false)}>
                <History aria-hidden />
                {t("history")}
              </Link>
            </Button>
          </li>
          {canDelete(ws.job.status) ? (
            <li className="py-2">
              {confirmRemove ? (
                <Button
                  type="button"
                  variant="danger"
                  className="w-full justify-start"
                  disabled={busy}
                  onClick={() =>
                    void after(
                      () => removeJobAction({ id: ws.job.id }),
                      t("removed"),
                      () => "/servicos",
                    )
                  }
                >
                  <Trash2 aria-hidden />
                  {t("removeConfirm")}
                </Button>
              ) : (
                <Button
                  type="button"
                  variant="danger"
                  className="w-full justify-start"
                  onClick={() => setConfirmRemove(true)}
                >
                  <Trash2 aria-hidden />
                  {t("remove")}
                </Button>
              )}
              <p className="mt-1 text-sm">{t("removeHelp")}</p>
            </li>
          ) : null}
        </ul>
        {others.length === 0 && !canDelete(ws.job.status) ? (
          <p className="mt-3">{t("none")}</p>
        ) : null}
      </DialogContent>
    </Dialog>
  );
}
