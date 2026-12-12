"use client";

/*
 * "Hoje no campo" (F7, plano §4): responde sem rolar se o dia já foi lançado, quanto falta e se está tudo enviado.
 * Tudo vem do banco do aparelho, então funciona sem internet.
 */
import { cn } from "cn";
import { useLiveQuery } from "dexie-react-hooks";
import { Check, CircleAlert, CloudUpload, Plus, Sprout } from "lucide-react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import * as React from "react";
import { type Entry, type EntryStatus, todayView } from "@/domain/campo/today";
import { shortDay, todayISO } from "@/lib/campo/date";
import type { LocalOp } from "@/lib/campo/db";
import { formatMoney, formatNumber } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { FieldWithHelp } from "@/components/ui/field";
import { Select } from "@/components/ui/select";
import { EmptyState } from "@/components/ui/states";
import { ApplicationSheet, ExtraSheet, LogDaySheet } from "./entry-sheets";
import { useField } from "./field-sync";
import { ProblemSheet } from "./problem-sheet";

type Sheet = { type: "log" | "application" | "extra" | "problem"; entry: Entry | null };

const OLD_AFTER_MS = 3 * 86_400_000;

const status: Record<EntryStatus, { Icon: typeof Check; cls: string }> = {
  sent: { Icon: Check, cls: "text-ok" },
  pending: { Icon: CloudUpload, cls: "bg-confirm-soft border border-confirm text-ink px-2" },
  conflict: { Icon: CircleAlert, cls: "bg-alert-soft border border-alert text-alert px-2" },
  rejected: { Icon: CircleAlert, cls: "bg-alert-soft border border-alert text-alert px-2" },
};

const ha = (v: number) => formatNumber(v, { max: 2 });
const sheetOf = (entry: Entry) => (entry.kind === "field_log" ? "log" : entry.kind);

function startingJob(): string | null {
  return typeof window === "undefined" ? null : new URLSearchParams(location.search).get("s");
}

export function FieldToday() {
  const t = useTranslations("campo.today");
  const { db, ready } = useField();
  const [chosen, setChosen] = React.useState(startingJob);
  const [sheet, setSheet] = React.useState<Sheet | null>(null);
  const [openedAt] = React.useState(() => Date.now());
  const data = useLiveQuery(
    async () =>
      db
        ? {
            jobs: await db.jobs.toArray(),
            records: await db.records.toArray(),
            ops: await db.ops.toArray(),
          }
        : null,
    [db],
  );

  if (!data) {
    return !db && ready ? (
      <EmptyState
        icon={<Sprout />}
        title={t("offlineFirstTitle")}
        description={t("offlineFirstText")}
      />
    ) : (
      <div role="status" className="flex flex-col gap-4 text-lg">
        <p>{t("loading")}</p>
        {["h-14", "h-24", "h-16"].map((height) => (
          <div key={height} aria-hidden className={cn("rounded-app bg-paper-2", height)} />
        ))}
      </div>
    );
  }
  const job =
    data.jobs.find((j) => j.id === chosen) ??
    data.jobs.find((j) => j.status === "in_progress") ??
    data.jobs[0];
  if (!job) {
    return (
      <EmptyState
        icon={<Sprout />}
        title={t("noJobTitle")}
        description={t("noJobText")}
        action={
          <Button asChild variant="primary" size="field">
            <Link href="/servicos">{t("seeJobs")}</Link>
          </Button>
        }
      />
    );
  }

  const today = todayISO();
  const view = todayView(data.records, data.ops, job.id, today);
  const oldest = data.ops
    .filter((op) => openedAt - op.createdAt > OLD_AFTER_MS)
    .sort((a, b) => a.createdAt - b.createdAt)[0];
  const opOf = (entry: Entry): LocalOp | undefined =>
    data.ops.find((op) => op.key === entry.key && op.state !== "queued");
  const label = (j: typeof job) => [j.propertyName, j.title].filter(Boolean).join(", ");

  function choose(id: string) {
    setChosen(id);
    // Sem navegar: offline não há como buscar outra página.
    history.replaceState(null, "", `?s=${id}`);
  }
  const open = (entry: Entry) =>
    setSheet({ type: opOf(entry) ? "problem" : sheetOf(entry), entry });
  const close = () => setSheet(null);
  const percent = job.areaHa ? Math.min(100, (view.doneHa / job.areaHa) * 100) : 0;
  const problem = sheet?.type === "problem" && sheet.entry ? opOf(sheet.entry) : undefined;

  const line = (e: Entry) => {
    const d = e.data;
    if (e.kind === "field_log") return t("diaryLine", { hectares: ha(Number(d.hectares ?? 0)) });
    if (e.kind === "extra") {
      return t("extraLine", {
        description: String(d.description ?? ""),
        amount: formatMoney(Number(d.amount ?? 0)),
      });
    }
    const what = [d.plot, d.product].filter(Boolean).join(", ") || t("applicationNoName");
    return t("applicationLine", { what, hectares: ha(Number(d.area_ha ?? 0)) });
  };

  const addButton = (type: "application" | "extra", main: boolean) => (
    <Button
      type="button"
      variant={main ? "primary" : "secondary"}
      className={cn(
        "text-lg",
        main ? "col-span-2 min-h-16" : "min-h-14",
        // Depois do dia lançado, o outro botão fica sozinho na linha.
        view.todayLog && "col-span-2",
      )}
      onClick={() => setSheet({ type, entry: null })}
    >
      <Plus aria-hidden />
      {t(type)}
    </Button>
  );

  return (
    <div className="grid items-start gap-5 text-lg lg:grid-cols-2 lg:gap-10">
      <div className="flex flex-col gap-5">
        {data.jobs.length > 1 ? (
          <FieldWithHelp id="c-job" label={t("job")}>
            {(a11y) => (
              <Select
                {...a11y}
                value={job.id}
                onValueChange={choose}
                options={data.jobs.map((j) => ({ value: j.id, label: label(j) }))}
              />
            )}
          </FieldWithHelp>
        ) : (
          <p className="font-bold">{label(job)}</p>
        )}

        {oldest ? (
          <p
            role="alert"
            className="rounded-app border-2 border-alert bg-alert-soft p-3 font-bold text-alert"
          >
            {t("oldPending", {
              date: shortDay(new Date(oldest.createdAt).toLocaleDateString("sv-SE")),
            })}
          </p>
        ) : null}

        <section aria-live="polite" className="flex flex-col gap-2">
          <h2 className="font-sans text-lg font-normal">{t("today", { date: shortDay(today) })}</h2>
          {view.dayHa === null ? (
            <p className="font-bold">{t("noEntryToday")}</p>
          ) : (
            <p
              data-testid="day-number"
              className="font-display text-[3.5rem] leading-none font-bold text-brand-900 tabular"
            >
              {ha(view.dayHa)} ha
            </p>
          )}
          {job.areaHa ? (
            <>
              {/* Contorno = previsto; preenchido = lançado (DESIGN, "régua do serviço"). */}
              <div aria-hidden className="h-4 rounded-app border-2 border-brand-700">
                <div className="h-full bg-brand-700" style={{ width: `${percent}%` }} />
              </div>
              <p className="tabular">
                {t("progress", { done: ha(view.doneHa), planned: ha(job.areaHa) })}
              </p>
            </>
          ) : (
            <p className="tabular">{t("progressNoArea", { done: ha(view.doneHa) })}</p>
          )}
        </section>

        <div className="grid grid-cols-2 gap-3">
          {view.todayLog ? null : (
            <Button
              type="button"
              variant="primary"
              size="field"
              className="col-span-2 min-h-16"
              onClick={() => setSheet({ type: "log", entry: null })}
            >
              {t("logDay")}
            </Button>
          )}
          {addButton("application", view.todayLog !== null)}
          {addButton("extra", false)}
        </div>
      </div>

      {view.entries.length > 0 ? (
        <ul className="divide-y divide-line border-y border-line">
          {view.entries.map((e) => {
            const { Icon, cls } = status[e.status];
            return (
              <li key={e.key}>
                <button
                  type="button"
                  onClick={() => open(e)}
                  aria-label={t("open", { name: line(e) })}
                  className="flex min-h-16 w-full cursor-pointer flex-wrap items-center gap-x-3 gap-y-1 py-2 text-left focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand-700"
                >
                  <span className="min-w-0 flex-1 break-words">
                    {e.day === today ? "" : `${shortDay(e.day)}: `}
                    {line(e)}
                  </span>
                  <span
                    className={cn(
                      "inline-flex items-center gap-1 rounded-app text-base font-bold",
                      cls,
                    )}
                  >
                    <Icon className="size-4" aria-hidden />
                    {t(e.status)}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      ) : null}

      <Dialog open={sheet !== null} onOpenChange={(v) => !v && close()}>
        {sheet?.type === "log" ? (
          <LogDaySheet jobId={job.id} entry={sheet.entry} logs={view.logs} onDone={close} />
        ) : sheet?.type === "application" ? (
          <ApplicationSheet jobId={job.id} entry={sheet.entry} onDone={close} />
        ) : sheet?.type === "extra" ? (
          <ExtraSheet jobId={job.id} entry={sheet.entry} onDone={close} />
        ) : problem && sheet?.entry ? (
          <ProblemSheet
            entry={sheet.entry}
            op={problem}
            onDone={close}
            onEdit={() => setSheet({ type: sheetOf(sheet.entry!), entry: sheet.entry })}
          />
        ) : null}
      </Dialog>
    </div>
  );
}
