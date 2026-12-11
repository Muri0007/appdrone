"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Plus, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import * as React from "react";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import type { z } from "zod";
import type { FieldMeta } from "@/domain/calc/fields";
import {
  ppeItemFormSchema,
  supportItemFormSchema,
  type PpeItemForm,
  type SupportItemForm,
} from "@/domain/cadastros/equipment";
import { formatMoney } from "@/lib/format";
import {
  removeItemAction,
  restoreItemAction,
  saveListItemAction,
  seedListAction,
} from "@/server/actions/equipment";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { FieldWithHelp, NumberField, TextField } from "@/components/ui/field";
import { YesNo } from "@/components/ui/select";
import { EmptyState } from "@/components/ui/states";
import { unitAffix, useFieldError } from "./field-bits";

export type ListKind = "ppe" | "support";
type Values = PpeItemForm | SupportItemForm;
export type ListItem = {
  id: string;
  values: Values;
  flags: string[];
  updatedAt: string;
  /** Custo calculado pelo motor (por pessoa por dia, ou por dia de campo). */
  cost: number;
};

const FIELDS = {
  ppe: ["price", "lifeDays", "buyForJob", "quantityPerPerson"],
  support: ["price", "resalePct", "lifeYears", "maintenancePerYear"],
} as const;
const SCHEMAS = { ppe: ppeItemFormSchema, support: supportItemFormSchema } as const;
const GROUPS = { ppe: "calcFields.ppeItem", support: "calcFields.supportItem" } as const;
const NEW_ITEM: Record<ListKind, Values> = {
  ppe: { name: "", price: 0, lifeDays: 1, buyForJob: false, quantityPerPerson: 1 },
  support: { name: "", price: 0, resalePct: 0, lifeYears: 1, maintenancePerYear: 0 },
};

/** Lista de EPIs ou de equipamentos de apoio: uma linha por item (custo à direita), toque abre o item para editar. */
export function ItemList({
  kind,
  items,
  total,
  canEdit,
  max,
}: {
  kind: ListKind;
  items: ListItem[];
  total: number;
  canEdit: boolean;
  max: number;
}) {
  const t = useTranslations("cadastros");
  const tUi = useTranslations("ui");
  const tl = useTranslations(`cadastros.equipment.lists.${kind}`);
  const router = useRouter();
  const fieldError = useFieldError();
  const withExamples = items.filter((item) => item.flags.length > 0).length;
  const [editing, setEditing] = React.useState<ListItem | "new" | null>(null);
  const [busy, setBusy] = React.useState(false);
  const full = items.length >= max;

  async function seed() {
    setBusy(true);
    const res = await seedListAction({ kind });
    setBusy(false);
    if (res.status !== "success") {
      toast.error(fieldError(res.error));
      return;
    }
    router.refresh();
  }

  if (items.length === 0) {
    return (
      <>
        <EmptyState
          className="border-t-0 pt-2"
          title={tl("emptyTitle")}
          description={tl("emptyBody")}
          action={
            canEdit ? (
              <div className="flex flex-wrap gap-3">
                <Button variant="primary" onClick={() => setEditing("new")}>
                  <Plus aria-hidden />
                  {tl("add")}
                </Button>
                <Button disabled={busy} onClick={() => void seed()}>
                  {t("equipment.lists.seed")}
                </Button>
              </div>
            ) : null
          }
        />
        <ItemDialog kind={kind} item={editing} onClose={() => setEditing(null)} />
      </>
    );
  }

  return (
    <>
      {withExamples > 0 ? (
        <p className="mb-3 max-w-prose text-ink">
          {t("equipment.lists.exampleSummary", { count: withExamples, total: items.length })}
        </p>
      ) : null}
      <ul aria-label={tl("listLabel")} className="divide-y divide-line border-y border-line">
        {items.map((item) => (
          <li key={item.id}>
            <button
              type="button"
              disabled={!canEdit}
              onClick={() => setEditing(item)}
              className="flex min-h-14 w-full cursor-pointer items-center gap-4 px-1 py-2 text-left focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand-700 enabled:hover:bg-brand-50 disabled:cursor-default"
            >
              <span className="flex min-w-0 flex-col">
                <span className="font-bold text-pretty text-ink">{item.values.name}</span>
                {item.flags.length > 0 ? (
                  <span className="mt-0.5">
                    <Badge role="confirm">{tUi("example")}</Badge>
                  </span>
                ) : null}
              </span>
              <span className="ml-auto shrink-0 text-right">
                <span className="font-display text-lg font-bold text-brand-900 tabular">
                  {formatMoney(item.cost)}
                </span>
                <span className="block text-sm text-ink">{tl("rowUnit")}</span>
              </span>
            </button>
          </li>
        ))}
      </ul>
      <p className="mt-4 font-bold text-ink tabular">
        {tl("total", { amount: formatMoney(total) })}
      </p>
      {canEdit ? (
        <div className="mt-4 flex flex-col items-start gap-2">
          {full ? (
            <p className="text-ink">{t("equipment.lists.limit", { max })}</p>
          ) : (
            <Button onClick={() => setEditing("new")}>
              <Plus aria-hidden />
              {tl("add")}
            </Button>
          )}
        </div>
      ) : null}
      <ItemDialog kind={kind} item={editing} onClose={() => setEditing(null)} />
    </>
  );
}

function ItemDialog({
  kind,
  item,
  onClose,
}: {
  kind: ListKind;
  item: ListItem | "new" | null;
  onClose: () => void;
}) {
  const open = item !== null;
  // O formulário nasce de novo a cada item aberto (`key`), sem estado de um item para o outro.
  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      {item !== null ? (
        <ItemFormDialog
          key={item === "new" ? "new" : item.id}
          kind={kind}
          item={item}
          onClose={onClose}
        />
      ) : null}
    </Dialog>
  );
}

function ItemFormDialog({
  kind,
  item,
  onClose,
}: {
  kind: ListKind;
  item: ListItem | "new";
  onClose: () => void;
}) {
  const t = useTranslations("cadastros");
  const tl = useTranslations(`cadastros.equipment.lists.${kind}`);
  const tf = useTranslations(GROUPS[kind]);
  const tu = useTranslations("calcUnits");
  const fieldError = useFieldError();
  const router = useRouter();
  const existing = item === "new" ? null : item;
  const schema = SCHEMAS[kind] as z.ZodObject;
  const shape = schema.shape as Record<string, z.ZodType>;
  const [flags, setFlags] = React.useState<string[]>(existing?.flags ?? []);
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const form = useForm<Record<string, unknown>>({
    resolver: zodResolver(schema) as never,
    defaultValues: (existing?.values ?? NEW_ITEM[kind]) as Record<string, unknown>,
    mode: "onChange",
  });
  const label = (key: string) => (tf as unknown as (k: string) => string)(`${key}.label`);

  async function submit(values: Record<string, unknown>) {
    setBusy(true);
    setError(null);
    const res = await saveListItemAction({
      kind,
      id: existing?.id ?? null,
      values,
      flags,
      expectedUpdatedAt: existing?.updatedAt ?? null,
    });
    setBusy(false);
    if (res.status === "success") {
      toast.success(t("equipment.lists.saved"));
      onClose();
      router.refresh();
      return;
    }
    if (res.fieldErrors) {
      for (const [path, code] of Object.entries(res.fieldErrors))
        form.setError(path, { message: code });
      return;
    }
    setError(fieldError(res.error) ?? "");
  }

  async function remove() {
    if (!existing) return;
    setBusy(true);
    const res = await removeItemAction({ kind, id: existing.id });
    setBusy(false);
    if (res.status !== "success") {
      setError(fieldError(res.error) ?? "");
      return;
    }
    onClose();
    router.refresh();
    toast(t("equipment.lists.removedToast"), {
      duration: 10_000,
      action: {
        label: t("form.undo"),
        onClick: () => {
          void restoreItemAction({ kind, id: existing.id }).then((r) => {
            if (r.status !== "success") toast.error(fieldError(r.error));
            else router.refresh();
          });
        },
      },
    });
  }

  return (
    <DialogContent title={existing ? tl("dialogEdit") : tl("dialogNew")}>
      <form
        noValidate
        className="flex flex-col gap-4"
        onSubmit={(e) => void form.handleSubmit(submit)(e)}
      >
        <Controller
          control={form.control}
          name="name"
          render={({ field, fieldState }) => (
            <FieldWithHelp
              id="item-name"
              label={t("equipment.lists.name")}
              error={fieldError(fieldState.error?.message)}
              required
            >
              {(a11y) => (
                <TextField
                  {...a11y}
                  value={(field.value as string) ?? ""}
                  maxLength={120}
                  onChange={(e) => field.onChange(e.currentTarget.value)}
                />
              )}
            </FieldWithHelp>
          )}
        />
        {FIELDS[kind].map((name) => {
          const meta = shape[name]?.meta() as FieldMeta | undefined;
          const affix = unitAffix(meta?.unit);
          return (
            <Controller
              key={name}
              control={form.control}
              name={name}
              render={({ field, fieldState }) => (
                <FieldWithHelp
                  id={`item-${name}`}
                  label={label(name)}
                  unit={
                    affix.labelUnit && meta?.unit
                      ? (tu as unknown as (k: string) => string)(meta.unit)
                      : undefined
                  }
                  example={flags.includes(name)}
                  onKeepExample={() => setFlags((f) => f.filter((k) => k !== name))}
                  error={fieldError(fieldState.error?.message, meta)}
                >
                  {(a11y) =>
                    name === "buyForJob" ? (
                      <YesNo
                        {...a11y}
                        value={field.value as boolean}
                        onValueChange={(v) => field.onChange(v)}
                      />
                    ) : (
                      <NumberField
                        {...a11y}
                        value={field.value as number | null}
                        onValueChange={(v) => {
                          field.onChange(v);
                          setFlags((f) => f.filter((k) => k !== name));
                        }}
                        prefix={affix.prefix}
                        suffix={affix.suffix}
                        percent={affix.percent}
                        minDecimals={affix.minDecimals}
                      />
                    )
                  }
                </FieldWithHelp>
              )}
            />
          );
        })}
        {error ? (
          <p role="alert" className="font-bold text-alert">
            {error}
          </p>
        ) : null}
        <div className="flex flex-col gap-3 sm:flex-row-reverse">
          <Button type="submit" variant="primary" disabled={busy}>
            {t("equipment.lists.save")}
          </Button>
          {existing ? (
            <Button
              variant="quiet"
              className="text-alert hover:bg-alert-soft sm:mr-auto"
              disabled={busy}
              onClick={() => void remove()}
            >
              <Trash2 aria-hidden />
              {t("equipment.lists.remove")}
            </Button>
          ) : null}
        </div>
      </form>
    </DialogContent>
  );
}
