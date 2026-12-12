"use client";

import { ArrowLeft, Lock } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import * as React from "react";
import { displayTitle } from "@/domain/jobs/title";
import { formatMoney } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { Notice } from "@/components/ui/notice";
import {
  MoreActions,
  MoveProvider,
  PendingApprovalBanner,
  PendingAcceptanceProvider,
  type PendingAcceptance,
} from "./job-actions";
import { ResultBar, ResultPanel } from "./result-bar";
import { StatusChip } from "./status-chip";
import { StepStrip } from "./step-strip";
import { useJobWorkspace } from "./job-workspace";

/** Avisos do topo do serviço: só aparecem quando há o que dizer. */
function Banners() {
  const ws = useJobWorkspace();
  const t = useTranslations("jobs");
  const ts = useTranslations("jobs.status");
  const router = useRouter();
  return (
    <div className="flex flex-col gap-3 empty:hidden">
      {ws.conflict ? (
        <Notice tone="confirm">
          <p className="font-bold">{t("save.conflict")}</p>
          <Button
            type="button"
            variant="secondary"
            className="self-start"
            onClick={() => router.refresh()}
          >
            {t("save.seeNew")}
          </Button>
        </Notice>
      ) : null}
      {ws.recovery ? (
        <Notice tone="confirm">
          <p className="font-bold">{t("save.recover")}</p>
          <div className="flex flex-wrap gap-3">
            <Button type="button" variant="secondary" onClick={ws.applyRecovery}>
              {t("save.recoverAction")}
            </Button>
            <Button type="button" variant="quiet" onClick={ws.discardRecovery}>
              {t("save.discard")}
            </Button>
          </div>
        </Notice>
      ) : null}
      {ws.drift && !ws.conflict ? (
        <Notice tone="confirm">
          <p>
            {t("drift.message", { from: formatMoney(ws.drift.from), to: formatMoney(ws.drift.to) })}
          </p>
          <Button type="button" variant="secondary" className="self-start" onClick={ws.acceptDrift}>
            {t("drift.update")}
          </Button>
        </Notice>
      ) : null}
      {ws.frozen ? (
        <p className="flex items-start gap-2 rounded-app border-2 border-line-strong p-3 text-ink">
          <Lock className="mt-0.5 size-5 shrink-0" aria-hidden />
          <span>{t("save.frozenNote")}</span>
        </p>
      ) : null}
      {!ws.editable && !ws.locked ? (
        <p className="flex items-start gap-2 rounded-app border-2 border-line-strong p-3 text-ink">
          <Lock className="mt-0.5 size-5 shrink-0" aria-hidden />
          <span>
            {t(ws.headerEditable ? "save.locked" : "save.frozen", { status: ts(ws.job.status) })}
          </span>
        </p>
      ) : null}
      {ws.job.archived ? (
        <p className="flex items-start gap-2 rounded-app border-2 border-line-strong p-3 text-ink">
          <Lock className="mt-0.5 size-5 shrink-0" aria-hidden />
          <span>{t("save.archived")}</span>
        </p>
      ) : null}
    </div>
  );
}

/** Moldura do serviço aberto: cabeçalho, avisos, faixa de etapas, conteúdo e a conta (painel ou barra). */
export function JobShell({
  children,
  pendingAcceptance = null,
}: {
  children: React.ReactNode;
  /** Cliente aceitou a proposta e o serviço ainda não foi aprovado. */
  pendingAcceptance?: PendingAcceptance | null;
}) {
  const ws = useJobWorkspace();
  const t = useTranslations("jobs");
  // As grades de Cenários são largas: nessa tela o painel do lado sai (o preço segue no topo) e a página usa a largura toda.
  const pathname = usePathname();
  const wide = pathname.endsWith("/cenarios");
  // Propostas têm tela própria (editor com prévia): sem faixa de etapas nem painel da conta.
  const slim = pathname.includes("/propostas");
  return (
    <PendingAcceptanceProvider value={pendingAcceptance}>
      <MoveProvider>
        <div
          className={
            wide || slim ? undefined : "lg:grid lg:grid-cols-[minmax(0,1fr)_20rem] lg:gap-6"
          }
        >
          <div className="min-w-0">
            <div className="mb-4 flex flex-col items-start gap-2">
              <Link
                href="/servicos"
                className="-ml-2 inline-flex min-h-touch items-center gap-1 px-2 font-bold text-brand-700 underline underline-offset-4 hover:text-brand-900"
              >
                <ArrowLeft className="size-4" aria-hidden />
                {t("header.back")}
              </Link>
              <div className="flex w-full flex-wrap items-center gap-x-3 gap-y-2">
                <h1 className="text-2xl md:text-3xl">
                  {displayTitle(ws.header.title || ws.job.title)}
                </h1>
                <StatusChip status={ws.job.status} />
                <div className="ml-auto">
                  <MoreActions />
                </div>
              </div>
            </div>
            <PendingApprovalBanner />
            <Banners />
            {slim ? null : <StepStrip />}
            <div className="pt-6 pb-32 lg:pb-8">{children}</div>
          </div>
          {wide || slim ? null : <ResultPanel />}
          {slim ? null : <ResultBar />}
        </div>
      </MoveProvider>
    </PendingAcceptanceProvider>
  );
}
