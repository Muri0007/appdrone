"use client";

import { ArrowRight, BookOpen, Plus, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import * as React from "react";
import { toast } from "sonner";
import { exampleJob } from "@/domain/calc/examples";
import { PURCHASE_BASES, PURCHASE_CATEGORIES } from "@/domain/calc/schemas";
import type { PurchaseRecord, PurchaseTemplate } from "@/domain/jobs/rows";
import { formatMoney } from "@/lib/format";
import { removeTemplateAction, saveTemplateAction } from "@/server/actions/purchase-templates";
import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { FieldWithHelp, NumberField, TextField } from "@/components/ui/field";
import { Select } from "@/components/ui/select";
import { useJobWorkspace } from "./job-workspace";

const newId = () => crypto.randomUUID();
const fromTemplate = (items: PurchaseTemplate["items"]): PurchaseRecord[] =>
  items.map((p, i) => ({
    ...p,
    id: newId(),
    position: i,
    updatedAt: "",
    actualAmount: null,
  }));

/** Modelos de lista: a da planilha, os da empresa, e guardar a lista de agora. */
function Models({ templates }: { templates: PurchaseTemplate[] }) {
  const ws = useJobWorkspace();
  const t = useTranslations("jobs.purchases");
  const te = useTranslations("jobs.errors");
  const router = useRouter();
  const [open, setOpen] = React.useState(false);
  const [name, setName] = React.useState("");
  const [busy, setBusy] = React.useState(false);

  const use = (items: PurchaseTemplate["items"]) => {
    ws.patchPurchases(() => fromTemplate(items));
    setOpen(false);
  };
  async function save(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    const res = await saveTemplateAction({
      name,
      items: ws.purchases
        .filter((p) => p.name.trim())
        .map(({ id: _i, position: _p, updatedAt: _u, actualAmount: _a, ...rest }) => {
          void [_i, _p, _u, _a];
          return rest;
        }),
    });
    setBusy(false);
    if (res.status === "success") {
      toast.success(t("modelSaved"));
      setName("");
      router.refresh();
    } else toast.error(res.error === "limitReached" ? t("modelLimit") : te(res.error));
  }
  async function remove(tpl: PurchaseTemplate) {
    const res = await removeTemplateAction({ id: tpl.id });
    if (res.status === "success") {
      toast.success(t("modelRemoved"));
      router.refresh();
    } else toast.error(te(res.error));
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button type="button" variant="secondary">
          <BookOpen aria-hidden />
          {t("models")}
        </Button>
      </DialogTrigger>
      <DialogContent title={t("modelsTitle")} description={t("modelsHelp")}>
        <div className="flex flex-col gap-4">
          <ul className="flex flex-col divide-y divide-line border-y border-line">
            <li className="flex items-center gap-3 py-2">
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="font-bold">{t("sheetModel")}</span>
                <span className="text-sm">
                  {t("modelItems", { count: exampleJob.purchases.length })}
                </span>
              </span>
              <Button type="button" onClick={() => use(exampleJob.purchases)}>
                {t("useModel")}
              </Button>
            </li>
            {templates.map((tpl) => (
              <li key={tpl.id} className="flex items-center gap-3 py-2">
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="font-bold break-words">{tpl.name}</span>
                  <span className="text-sm">{t("modelItems", { count: tpl.items.length })}</span>
                </span>
                <Button type="button" onClick={() => use(tpl.items)}>
                  {t("useModel")}
                </Button>
                <Button
                  type="button"
                  variant="quiet"
                  size="icon"
                  aria-label={t("removeModel", { name: tpl.name })}
                  onClick={() => void remove(tpl)}
                >
                  <Trash2 aria-hidden />
                </Button>
              </li>
            ))}
          </ul>
          {templates.length === 0 ? <p className="text-sm">{t("modelsEmpty")}</p> : null}
          <p className="text-sm">{t("replaceWarn")}</p>
          <form onSubmit={save} className="flex flex-col gap-3 border-t border-line pt-4">
            <FieldWithHelp id="tpl-name" label={t("saveModel")}>
              {(a11y) => (
                <TextField
                  {...a11y}
                  value={name}
                  onChange={(e) => setName(e.currentTarget.value)}
                  placeholder={t("modelName")}
                  maxLength={80}
                />
              )}
            </FieldWithHelp>
            <div className="flex justify-end gap-3">
              <DialogClose asChild>
                <Button type="button" variant="quiet">
                  {t("close")}
                </Button>
              </DialogClose>
              <Button type="submit" disabled={busy || !name.trim()}>
                {t("saveModelAction")}
              </Button>
            </div>
          </form>
        </div>
      </DialogContent>
    </Dialog>
  );
}

/** Lista de compras do serviço: previsto por item, realizado quando o serviço já está em andamento. */
export function PurchasesForm({ templates }: { templates: PurchaseTemplate[] }) {
  const ws = useJobWorkspace();
  const t = useTranslations("jobs.purchases");
  const tf = useTranslations("calcFields.purchase");
  const tcat = useTranslations("calcChoices.purchaseCategory");
  const tbasis = useTranslations("calcChoices.purchaseBasis");
  const router = useRouter();
  const lines = ws.calc.ok ? ws.calc.result.stages.purchases.plannedByLine : null;
  const planned = ws.calc.ok ? ws.calc.result.stages.purchases.plannedTotal : null;
  const canEdit = ws.purchasesEditable;
  const rows = ws.purchases;
  const actualTotal = rows.reduce((sum, p) => sum + (p.actualAmount ?? 0), 0);

  const update = (id: string, patch: Partial<PurchaseRecord>) =>
    ws.patchPurchases((list) => list.map((p) => (p.id === id ? { ...p, ...patch } : p)));

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center gap-3">
        <h2 className="text-xl">{t("title")}</h2>
        {canEdit ? (
          <div className="ml-auto">
            <Models templates={templates} />
          </div>
        ) : null}
      </div>
      <p className="max-w-prose text-ink">{t("intro")}</p>
      {!canEdit && ws.actualsEditable ? <p className="font-bold text-ink">{t("locked")}</p> : null}
      {rows.length === 0 ? <p className="text-ink">{t("empty")}</p> : null}

      <ul className="flex flex-col divide-y divide-line border-y border-line">
        {rows.map((p, i) => {
          const blank = p.name.trim() === "";
          return (
            <li key={p.id} data-purchase={p.name || undefined} className="flex flex-col gap-3 py-4">
              <FieldWithHelp
                id={`c-${p.id}-name`}
                label={tf("name.label")}
                error={blank && ws.shows("before") ? t("itemNameHint") : undefined}
              >
                {(a11y) => (
                  <TextField
                    {...a11y}
                    value={p.name}
                    onChange={(e) => update(p.id, { name: e.currentTarget.value })}
                    maxLength={120}
                    disabled={!canEdit}
                  />
                )}
              </FieldWithHelp>
              <div className="grid grid-cols-2 gap-3">
                <FieldWithHelp id={`c-${p.id}-cat`} label={tf("category.label")}>
                  {(a11y) => (
                    <Select
                      {...a11y}
                      value={p.category}
                      onValueChange={(v) => update(p.id, { category: v as typeof p.category })}
                      options={PURCHASE_CATEGORIES.map((c) => ({ value: c, label: tcat(c) }))}
                      disabled={!canEdit}
                    />
                  )}
                </FieldWithHelp>
                <FieldWithHelp id={`c-${p.id}-basis`} label={tf("basis.label")}>
                  {(a11y) => (
                    <Select
                      {...a11y}
                      value={p.basis}
                      onValueChange={(v) => update(p.id, { basis: v as typeof p.basis })}
                      options={PURCHASE_BASES.map((b) => ({ value: b, label: tbasis(b) }))}
                      disabled={!canEdit}
                    />
                  )}
                </FieldWithHelp>
              </div>
              <div className="grid grid-cols-[1fr_5.5rem_1fr] gap-3">
                <FieldWithHelp id={`c-${p.id}-qty`} label={tf("quantity.label")}>
                  {(a11y) => (
                    <NumberField
                      {...a11y}
                      value={p.quantity}
                      onValueChange={(v) => update(p.id, { quantity: v ?? 0 })}
                      disabled={!canEdit}
                    />
                  )}
                </FieldWithHelp>
                <FieldWithHelp id={`c-${p.id}-unit`} label={tf("unit.label")}>
                  {(a11y) => (
                    <TextField
                      {...a11y}
                      value={p.unit}
                      onChange={(e) => update(p.id, { unit: e.currentTarget.value })}
                      maxLength={20}
                      disabled={!canEdit}
                    />
                  )}
                </FieldWithHelp>
                <FieldWithHelp id={`c-${p.id}-price`} label={tf("unitPrice.label")}>
                  {(a11y) => (
                    <NumberField
                      {...a11y}
                      value={p.unitPrice}
                      onValueChange={(v) => update(p.id, { unitPrice: v ?? 0 })}
                      prefix="R$"
                      minDecimals={2}
                      disabled={!canEdit}
                    />
                  )}
                </FieldWithHelp>
              </div>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                <label className="flex min-h-touch cursor-pointer items-center gap-2 text-ink">
                  <input
                    type="checkbox"
                    checked={p.include}
                    onChange={(e) => update(p.id, { include: e.currentTarget.checked })}
                    disabled={!canEdit}
                    className="size-6 accent-brand-700"
                  />
                  {t("include")}
                </label>
                <span className="ml-auto font-bold tabular">
                  {lines && lines[i] !== undefined && !blank
                    ? t("planned", { value: formatMoney(p.include ? lines[i] : 0) })
                    : null}
                </span>
                {canEdit ? (
                  <Button
                    type="button"
                    variant="quiet"
                    size="icon"
                    aria-label={blank ? t("removeBlank") : t("remove", { name: p.name })}
                    onClick={() => ws.patchPurchases((list) => list.filter((x) => x.id !== p.id))}
                  >
                    <Trash2 aria-hidden />
                  </Button>
                ) : null}
              </div>
              {ws.actualsEditable ? (
                <FieldWithHelp id={`c-${p.id}-actual`} label={t("actual")} className="max-w-xs">
                  {(a11y) => (
                    <NumberField
                      {...a11y}
                      value={p.actualAmount}
                      onValueChange={(v) => update(p.id, { actualAmount: v })}
                      prefix="R$"
                      minDecimals={2}
                    />
                  )}
                </FieldWithHelp>
              ) : null}
            </li>
          );
        })}
      </ul>

      {canEdit && rows.length < 100 ? (
        <Button
          type="button"
          variant="secondary"
          className="self-start"
          onClick={() =>
            ws.patchPurchases((list) => [
              ...list,
              {
                id: newId(),
                position: list.length,
                updatedAt: "",
                name: "",
                category: "farm_supplies",
                basis: "per_job",
                quantity: 1,
                unit: "",
                unitPrice: 0,
                include: true,
                actualAmount: null,
              },
            ])
          }
        >
          <Plus aria-hidden />
          {t("add")}
        </Button>
      ) : null}

      <dl className="border-t-2 border-ink pt-3">
        <div className="flex items-baseline justify-between gap-3 py-1">
          <dt className="font-bold">{t("total")}</dt>
          <dd className="font-display text-xl font-bold text-brand-900 tabular">
            {planned === null ? "—" : formatMoney(planned)}
          </dd>
        </div>
        {ws.actualsEditable ? (
          <div className="flex items-baseline justify-between gap-3 py-1">
            <dt className="font-bold">{t("totalActual")}</dt>
            <dd className="tabular">{formatMoney(actualTotal)}</dd>
          </div>
        ) : null}
      </dl>

      <div className="border-t-2 border-ink pt-6">
        <Button
          type="button"
          variant="primary"
          size="field"
          onClick={() => router.push(`/servicos/${ws.job.id}/resultado`)}
        >
          {t("next")}
          <ArrowRight aria-hidden />
        </Button>
      </div>
    </div>
  );
}
