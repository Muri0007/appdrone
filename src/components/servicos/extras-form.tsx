"use client";

import { Plus, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import * as React from "react";
import { toast } from "sonner";
import { EXTRA_CATEGORIES, JOB_STAGES } from "@/domain/calc/schemas";
import type { JobExtra } from "@/domain/jobs/rows";
import { isFrozen } from "@/domain/jobs/status";
import { formatDate, formatMoney } from "@/lib/format";
import { removeExtraAction, saveExtraAction } from "@/server/actions/extras";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { FieldWithHelp, NumberField, TextArea, TextField } from "@/components/ui/field";
import { Select } from "@/components/ui/select";
import { useJobWorkspace } from "./job-workspace";

const NONE = "__none";
type Draft = {
  id: string | null;
  occurredOn: string;
  description: string;
  category: string | null;
  stage: JobExtra["stage"];
  amount: number | null;
  note: string;
};

const today = () => new Date().toLocaleDateString("sv-SE", { timeZone: "America/Sao_Paulo" });

/** Imprevistos: gastos fora do previsto. Cada um é salvo na hora, com o botão Salvar do formulário. */
export function ExtrasForm({ extras }: { extras: JobExtra[] }) {
  const ws = useJobWorkspace();
  const t = useTranslations("jobs.extras");
  const te = useTranslations("jobs.errors");
  const tcat = useTranslations("calcChoices.extraCategory");
  const tstage = useTranslations("calcChoices.jobStage");
  const router = useRouter();
  const [draft, setDraft] = React.useState<Draft | null>(null);
  const [busy, setBusy] = React.useState(false);
  const [confirmRemove, setConfirmRemove] = React.useState(false);
  const [errors, setErrors] = React.useState<Record<string, string>>({});
  const frozen = isFrozen(ws.job.status);
  const total = extras.reduce((sum, e) => sum + e.amount, 0);

  const open = (e?: JobExtra) => {
    setErrors({});
    setConfirmRemove(false);
    setDraft(
      e
        ? { ...e, id: e.id }
        : {
            id: null,
            occurredOn: today(),
            description: "",
            category: null,
            stage: "during",
            amount: null,
            note: "",
          },
    );
  };

  async function save(ev: React.FormEvent) {
    ev.preventDefault();
    if (!draft) return;
    const next: Record<string, string> = {};
    if (!draft.description.trim()) next.description = t("descriptionRequired");
    if (draft.amount === null) next.amount = t("amountRequired");
    if (!draft.occurredOn) next.occurredOn = t("dateRequired");
    setErrors(next);
    if (Object.keys(next).length > 0) return;
    setBusy(true);
    try {
      const res = await saveExtraAction({
        jobId: ws.job.id,
        id: draft.id,
        occurredOn: draft.occurredOn,
        description: draft.description,
        category: draft.category,
        stage: draft.stage,
        amount: draft.amount,
        note: draft.note,
      });
      if (res.status === "success") {
        toast.success(t("saved"));
        setDraft(null);
        router.refresh();
      } else toast.error(te(res.error));
    } catch {
      toast.error(te("generic"));
    } finally {
      setBusy(false);
    }
  }

  async function remove() {
    if (!draft?.id) return;
    setBusy(true);
    try {
      const res = await removeExtraAction({ jobId: ws.job.id, id: draft.id });
      if (res.status === "success") {
        toast.success(t("removed"));
        setDraft(null);
        router.refresh();
      } else toast.error(te(res.error));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center gap-3">
        <h2 className="text-xl">{t("title")}</h2>
        {!frozen ? (
          <Button type="button" variant="secondary" className="ml-auto" onClick={() => open()}>
            <Plus aria-hidden />
            {t("add")}
          </Button>
        ) : null}
      </div>
      <p className="max-w-prose">{t("intro")}</p>
      {frozen ? <p className="font-bold">{t("frozen")}</p> : null}
      {extras.length === 0 ? <p>{t("empty")}</p> : null}
      <ul className="divide-y divide-line border-y border-line">
        {extras.map((e) => (
          <li key={e.id}>
            <button
              type="button"
              disabled={frozen}
              onClick={() => open(e)}
              aria-label={t("open", { name: e.description })}
              className="flex min-h-14 w-full cursor-pointer items-center gap-3 px-1 py-2 text-left hover:bg-brand-50 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand-700 disabled:cursor-default"
            >
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="font-bold break-words">{e.description}</span>
                <span className="text-sm">
                  {formatDate(e.occurredOn)} · {tstage(e.stage)} ·{" "}
                  {e.category ? tcat(e.category as "fuel") : t("noCategory")}
                </span>
                {e.note ? <span className="text-sm">{e.note}</span> : null}
              </span>
              <span className="font-bold tabular">{formatMoney(e.amount)}</span>
            </button>
          </li>
        ))}
      </ul>
      <p className="flex items-baseline justify-between border-t-2 border-ink pt-3">
        <span className="font-bold">{t("total")}</span>
        <span className="font-display text-xl font-bold text-brand-900 tabular">
          {formatMoney(total)}
        </span>
      </p>

      <Dialog open={draft !== null} onOpenChange={(v) => !v && !busy && setDraft(null)}>
        {draft ? (
          <DialogContent title={draft.id ? t("edit") : t("add")}>
            <form onSubmit={save} className="flex flex-col gap-4" noValidate>
              <FieldWithHelp id="x-desc" label={t("description")} error={errors.description}>
                {(a11y) => (
                  <TextField
                    {...a11y}
                    value={draft.description}
                    onChange={(e) => setDraft({ ...draft, description: e.currentTarget.value })}
                    maxLength={200}
                    autoFocus
                  />
                )}
              </FieldWithHelp>
              <div className="grid grid-cols-2 gap-3">
                <FieldWithHelp id="x-amount" label={t("amount")} error={errors.amount}>
                  {(a11y) => (
                    <NumberField
                      {...a11y}
                      value={draft.amount}
                      onValueChange={(v) => setDraft({ ...draft, amount: v })}
                      prefix="R$"
                      minDecimals={2}
                    />
                  )}
                </FieldWithHelp>
                <FieldWithHelp id="x-date" label={t("date")} error={errors.occurredOn}>
                  {(a11y) => (
                    <TextField
                      {...a11y}
                      type="date"
                      value={draft.occurredOn}
                      onChange={(e) => setDraft({ ...draft, occurredOn: e.currentTarget.value })}
                    />
                  )}
                </FieldWithHelp>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <FieldWithHelp id="x-cat" label={t("category")}>
                  {(a11y) => (
                    <Select
                      {...a11y}
                      value={draft.category ?? NONE}
                      onValueChange={(v) => setDraft({ ...draft, category: v === NONE ? null : v })}
                      options={[
                        { value: NONE, label: t("noCategory") },
                        ...EXTRA_CATEGORIES.map((c) => ({ value: c, label: tcat(c) })),
                      ]}
                    />
                  )}
                </FieldWithHelp>
                <FieldWithHelp id="x-stage" label={t("stage")}>
                  {(a11y) => (
                    <Select
                      {...a11y}
                      value={draft.stage}
                      onValueChange={(v) => setDraft({ ...draft, stage: v as Draft["stage"] })}
                      options={JOB_STAGES.map((s) => ({ value: s, label: tstage(s) }))}
                    />
                  )}
                </FieldWithHelp>
              </div>
              <FieldWithHelp id="x-note" label={t("note")}>
                {(a11y) => (
                  <TextArea
                    {...a11y}
                    value={draft.note}
                    onChange={(e) => setDraft({ ...draft, note: e.currentTarget.value })}
                    maxLength={500}
                  />
                )}
              </FieldWithHelp>
              <div className="flex flex-wrap items-center justify-end gap-3">
                {draft.id ? (
                  confirmRemove ? (
                    <Button
                      type="button"
                      variant="danger"
                      disabled={busy}
                      onClick={() => void remove()}
                      className="mr-auto"
                    >
                      <Trash2 aria-hidden />
                      {t("removeConfirm")}
                    </Button>
                  ) : (
                    <Button
                      type="button"
                      variant="danger"
                      onClick={() => setConfirmRemove(true)}
                      className="mr-auto"
                    >
                      <Trash2 aria-hidden />
                      {t("remove")}
                    </Button>
                  )
                ) : null}
                <Button
                  type="button"
                  variant="quiet"
                  onClick={() => setDraft(null)}
                  disabled={busy}
                >
                  {t("cancel")}
                </Button>
                <Button type="submit" variant="primary" disabled={busy}>
                  {busy ? t("saving") : t("save")}
                </Button>
              </div>
            </form>
          </DialogContent>
        ) : null}
      </Dialog>
    </div>
  );
}
