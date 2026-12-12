"use client";

import { Plus, Trash2 } from "lucide-react";
import { useTranslations } from "next-intl";
import * as React from "react";
import { fieldIssues } from "@/domain/jobs/draft";
import { saveClientAction, saveClientPropertyAction } from "@/server/actions/clients";
import { formatNumber } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { ChoiceRow } from "@/components/ui/choice-row";
import { Dialog, DialogClose, DialogContent } from "@/components/ui/dialog";
import { FieldWithHelp, NumberField, TextField } from "@/components/ui/field";
import { Select } from "@/components/ui/select";
import { unitAffix, useFieldError } from "@/components/cadastros/field-bits";
import { useJobWorkspace } from "./job-workspace";

const NONE = "__none";

/** Abre um diálogo de uma linha para cadastrar cliente ou propriedade sem sair do serviço. */
function QuickCreate({
  kind,
  clientId,
  open,
  onOpenChange,
}: {
  kind: "client" | "property";
  clientId: string | null;
  open: boolean;
  onOpenChange: (v: boolean) => void;
}) {
  const t = useTranslations("jobs.fields");
  const fieldError = useFieldError();
  const ws = useJobWorkspace();
  const [name, setName] = React.useState("");
  const [error, setError] = React.useState<string | null>(null);
  const [busy, setBusy] = React.useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      if (kind === "client") {
        const res = await saveClientAction({ id: null, values: { name }, expectedUpdatedAt: null });
        if (res.status === "success") {
          ws.addClient({ id: res.id, name: name.trim() });
          ws.setHeader({ clientId: res.id, propertyId: null });
          setName("");
          onOpenChange(false);
        } else setError(fieldError(res.fieldErrors?.name ?? res.error) ?? null);
      } else if (clientId) {
        const res = await saveClientPropertyAction({
          id: null,
          clientId,
          values: { name },
          expectedUpdatedAt: null,
        });
        if (res.status === "success") {
          ws.addProperty({ id: res.id, clientId, name: name.trim(), areaHa: null });
          ws.setHeader({ propertyId: res.id });
          setName("");
          onOpenChange(false);
        } else setError(fieldError(res.fieldErrors?.name ?? res.error) ?? null);
      }
    } catch {
      setError(fieldError("generic") ?? null);
    } finally {
      setBusy(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent title={kind === "client" ? t("newClientTitle") : t("newPropertyTitle")}>
        <form onSubmit={submit} className="flex flex-col gap-4">
          <FieldWithHelp id={`quick-${kind}`} label={t("newName")} error={error ?? undefined}>
            {(a11y) => (
              <TextField
                {...a11y}
                value={name}
                onChange={(e) => setName(e.currentTarget.value)}
                autoComplete="off"
                maxLength={120}
                autoFocus
              />
            )}
          </FieldWithHelp>
          <div className="flex justify-end gap-3">
            <DialogClose asChild>
              <Button type="button" variant="secondary">
                {t("cancel")}
              </Button>
            </DialogClose>
            <Button
              type="submit"
              disabled={busy || name.trim().length < (kind === "client" ? 2 : 1)}
            >
              {t("create")}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

/** Cliente, propriedade, cultura, início previsto e nome. Tudo opcional até marcar como "Orçado". */
export function HeaderBlock() {
  const ws = useJobWorkspace();
  const t = useTranslations("jobs.fields");
  const [dialog, setDialog] = React.useState<"client" | "property" | null>(null);
  const { header, registry } = ws;
  const disabled = !ws.headerEditable;
  const properties = registry.properties.filter((p) => p.clientId === header.clientId);
  const property = registry.properties.find((p) => p.id === header.propertyId);
  const areaIsEmpty = ws.draft.before.areaHa === null;

  return (
    <div className="flex flex-col gap-5">
      <FieldWithHelp id="h-client" label={t("client")} help={t("clientHelp")}>
        {(a11y) => (
          <div className="flex flex-wrap items-start gap-3">
            <div className="min-w-0 flex-1 basis-60">
              <Select
                {...a11y}
                value={header.clientId ?? NONE}
                onValueChange={(v) =>
                  ws.setHeader({ clientId: v === NONE ? null : v, propertyId: null })
                }
                options={[
                  { value: NONE, label: t("noOptionClient") },
                  ...registry.clients.map((c) => ({ value: c.id, label: c.name })),
                ]}
                disabled={disabled}
              />
            </div>
            <Button
              type="button"
              variant="secondary"
              onClick={() => setDialog("client")}
              disabled={disabled}
            >
              <Plus aria-hidden />
              {t("newClient")}
            </Button>
          </div>
        )}
      </FieldWithHelp>

      <FieldWithHelp
        id="h-property"
        label={t("property")}
        help={header.clientId ? undefined : t("needClientFirst")}
      >
        {(a11y) => (
          <div className="flex flex-wrap items-start gap-3">
            <div className="min-w-0 flex-1 basis-60">
              <Select
                {...a11y}
                value={header.propertyId ?? NONE}
                onValueChange={(v) => ws.setHeader({ propertyId: v === NONE ? null : v })}
                options={[
                  { value: NONE, label: t("noOptionProperty") },
                  ...properties.map((p) => ({ value: p.id, label: p.name })),
                ]}
                disabled={disabled || !header.clientId}
              />
            </div>
            <Button
              type="button"
              variant="secondary"
              onClick={() => setDialog("property")}
              disabled={disabled || !header.clientId}
            >
              <Plus aria-hidden />
              {t("newProperty")}
            </Button>
          </div>
        )}
      </FieldWithHelp>
      {property?.areaHa && areaIsEmpty && ws.editable ? (
        <Button
          type="button"
          variant="secondary"
          className="self-start"
          onClick={() => ws.setField(["before", "areaHa"], property.areaHa)}
        >
          {t("suggestArea", { area: formatNumber(property.areaHa) })}
        </Button>
      ) : null}

      <FieldWithHelp id="h-crop" label={t("crop")} help={t("cropHelp")}>
        {(a11y) => (
          <TextField
            {...a11y}
            value={header.cropTarget}
            onChange={(e) => ws.setHeader({ cropTarget: e.currentTarget.value })}
            maxLength={60}
            disabled={disabled}
          />
        )}
      </FieldWithHelp>

      <FieldWithHelp id="h-start" label={t("plannedStart")}>
        {(a11y) => (
          <TextField
            {...a11y}
            type="date"
            value={header.plannedStart ?? ""}
            onChange={(e) => ws.setHeader({ plannedStart: e.currentTarget.value || null })}
            disabled={disabled || !ws.editable}
            className="max-w-xs"
          />
        )}
      </FieldWithHelp>

      <FieldWithHelp id="h-title" label={t("title")} help={t("titleHelp")}>
        {(a11y) => (
          <TextField
            {...a11y}
            value={header.title}
            onChange={(e) => ws.setHeader({ title: e.currentTarget.value })}
            maxLength={160}
            disabled={disabled}
          />
        )}
      </FieldWithHelp>

      <QuickCreate
        kind={dialog ?? "client"}
        clientId={header.clientId}
        open={dialog !== null}
        onOpenChange={(v) => !v && setDialog(null)}
      />
    </div>
  );
}

/** Produtos da calda: só aparecem quando a empresa fornece os produtos. */
export function ProductsBlock() {
  const ws = useJobWorkspace();
  const t = useTranslations("jobs.fields");
  const fieldError = useFieldError();
  if (ws.draft.before.suppliesProducts !== true) return null;
  const rows = ws.draft.before.products;
  const issues = fieldIssues(ws.draft);
  const priceAffix = unitAffix("brlPerUnit");

  const update = (i: number, key: string, value: unknown) =>
    ws.setField(["before", "products", i, key], value);
  const err = (i: number, key: string) => {
    const issue = issues.get(`before.products.${i}.${key}`);
    return issue && (ws.shows("before") || !issue.empty) ? fieldError(issue.code) : undefined;
  };

  return (
    <div data-field="before.products" className="flex flex-col gap-3">
      {rows.length === 0 ? <p className="text-ink">{t("productsEmpty")}</p> : null}
      <ul className="flex flex-col divide-y divide-line border-y border-line">
        {rows.map((row, i) => (
          <li
            key={i}
            className="grid grid-cols-2 items-end gap-x-3 gap-y-3 py-4 md:grid-cols-[1fr_8rem_6rem_9rem_auto]"
          >
            <FieldWithHelp
              id={`p-${i}-name`}
              label={t("productName")}
              error={err(i, "name")}
              className="col-span-2 md:col-span-1"
            >
              {(a11y) => (
                <TextField
                  {...a11y}
                  value={row.name ?? ""}
                  onChange={(e) => update(i, "name", e.currentTarget.value)}
                  maxLength={120}
                  disabled={!ws.editable}
                />
              )}
            </FieldWithHelp>
            <FieldWithHelp id={`p-${i}-dose`} label={t("productDose")} error={err(i, "dosePerHa")}>
              {(a11y) => (
                <NumberField
                  {...a11y}
                  value={row.dosePerHa}
                  onValueChange={(v) => update(i, "dosePerHa", v)}
                  disabled={!ws.editable}
                />
              )}
            </FieldWithHelp>
            <FieldWithHelp id={`p-${i}-unit`} label={t("productUnit")} error={err(i, "unit")}>
              {(a11y) => (
                <TextField
                  {...a11y}
                  value={row.unit ?? ""}
                  onChange={(e) => update(i, "unit", e.currentTarget.value)}
                  maxLength={20}
                  disabled={!ws.editable}
                />
              )}
            </FieldWithHelp>
            <FieldWithHelp
              id={`p-${i}-price`}
              label={t("productPrice")}
              error={err(i, "unitPrice")}
            >
              {(a11y) => (
                <NumberField
                  {...a11y}
                  value={row.unitPrice}
                  onValueChange={(v) => update(i, "unitPrice", v)}
                  prefix={priceAffix.prefix}
                  minDecimals={priceAffix.minDecimals}
                  disabled={!ws.editable}
                />
              )}
            </FieldWithHelp>
            <Button
              type="button"
              variant="secondary"
              aria-label={t("removeProduct", { n: i + 1 })}
              disabled={!ws.editable}
              onClick={() =>
                ws.patchDraft((d) => ({
                  ...d,
                  before: { ...d.before, products: d.before.products.filter((_, k) => k !== i) },
                }))
              }
            >
              <Trash2 aria-hidden />
            </Button>
          </li>
        ))}
      </ul>
      {rows.length < 20 ? (
        <Button
          type="button"
          variant="secondary"
          className="self-start"
          disabled={!ws.editable}
          onClick={() =>
            ws.patchDraft((d) => ({
              ...d,
              before: {
                ...d.before,
                products: [
                  ...d.before.products,
                  { name: null, dosePerHa: null, unit: null, unitPrice: null },
                ],
              },
            }))
          }
        >
          <Plus aria-hidden />
          {t("addProduct")}
        </Button>
      ) : null}
    </div>
  );
}

/** Drones usados: de 1 a 3, a área se divide entre eles pela produtividade de cada um. */
export function DronesBlock() {
  const ws = useJobWorkspace();
  const t = useTranslations("jobs.fields");
  const tf = useTranslations("calcFields.during.dronesInUse");
  const fieldError = useFieldError();
  const picked = ws.draft.during.dronesInUse ?? [];
  const issue = ws.issueOf("during.dronesInUse");
  const error = issue && (ws.shows("during") || !issue.empty) ? fieldError(issue.code) : undefined;
  const full = picked.length >= 3;

  function toggle(id: string, on: boolean) {
    ws.setField(["during", "dronesInUse"], on ? [...picked, id] : picked.filter((x) => x !== id));
  }

  return (
    <fieldset
      data-field="during.dronesInUse"
      className="flex flex-col gap-3"
      aria-describedby="drones-help"
    >
      <legend className="font-bold text-ink">{tf("label")}</legend>
      <p id="drones-help" className="text-sm text-ink">
        {tf("help")} {t("dronePicked", { count: picked.length })}
        {full ? ` ${t("droneLimit")}` : ""}
      </p>
      {ws.dronesRemoved ? <p className="font-bold text-ink">{t("dronesRemoved")}</p> : null}
      {ws.drones.length === 0 ? <p className="text-ink">{t("dronesNone")}</p> : null}
      <div className="flex flex-col gap-2">
        {ws.drones.map((d) => {
          const on = picked.includes(d.id);
          return (
            <ChoiceRow
              key={d.id}
              type="checkbox"
              checked={on}
              disabled={!ws.editable || (!on && full)}
              onChange={(e) => toggle(d.id, e.currentTarget.checked)}
              title={d.name}
              help={on ? t("droneOrder", { n: picked.indexOf(d.id) + 1 }) : undefined}
              invalid={Boolean(error)}
            />
          );
        })}
      </div>
      {error ? (
        <p className="text-sm font-bold text-alert" role="alert">
          {error}
        </p>
      ) : null}
    </fieldset>
  );
}
