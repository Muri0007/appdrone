"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslations } from "next-intl";
import * as React from "react";
import { Controller, type Control, useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import type { z } from "zod";
import type { FieldMeta } from "@/domain/calc/fields";
import type { CadastroErrorCode } from "@/domain/cadastros/errors";
import { changedKeys, sameValue } from "@/domain/cadastros/example-flags";
import { useShellStatus } from "@/components/shell/shell-status";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { FieldWithHelp, NumberField, TextField } from "@/components/ui/field";
import type { SaveEquipmentResult } from "@/server/actions/equipment";
import { ErrorSummary, SaveBar, UnsavedGuard, unitAffix, useFieldError } from "./field-bits";

export type CalcGroup = "sprayDrone" | "battery" | "generator" | "vehicle" | "mappingDrone";
export type SectionSpec = {
  id: "purchase" | "running" | "field" | "charging" | "use";
  /** Campos da seção. Os que ficam lado a lado no desktop vão em `pairs`. */
  fields: readonly string[];
};
type Values = Record<string, unknown>;

export type ContaView = {
  /** O painel da conta (já montado com os valores ao vivo). */
  panel: React.ReactNode;
  /** Resultado curto da conta, para a barra de baixo do celular. */
  summary: { label: string; value: string };
};

export type EquipmentFormProps = {
  group: CalcGroup;
  schema: z.ZodObject;
  sections: readonly SectionSpec[];
  /** Mostra o campo Nome no topo. */
  withName: boolean;
  initial: Values;
  /** Campos que ainda são exemplo (ou "a confirmar"). */
  flags: readonly string[];
  /** Subconjunto de `flags` que vem do modelo do fabricante e mostra "A confirmar". */
  confirmKeys?: readonly string[];
  updatedAt: string | null;
  canEdit: boolean;
  /** Conta ao vivo, montada pelos valores digitados. */
  conta: (values: Values, ui: { linked: string[]; stale: boolean; sheet: boolean }) => ContaView;
  /** Campo → linhas da conta que ele alimenta (as linhas ficam destacadas enquanto o campo está em foco). */
  links?: Readonly<Record<string, readonly string[]>>;
  /** Frases extras sob campos, conforme os valores digitados (ex.: faixa que o fabricante informa). */
  hints?: (values: Values) => Record<string, string>;
  save: (input: {
    values: unknown;
    flags: string[];
    expectedUpdatedAt: string | null;
  }) => Promise<SaveEquipmentResult>;
  saveLabel: string;
  savedMessage: string;
  /** Texto de apresentação acima dos campos (fonte do modelo, aviso de modelo etc.). */
  intro?: React.ReactNode;
  /** Depois dos campos (ex.: remover drone). */
  footer?: React.ReactNode;
  /** Chamado depois de salvar (a tela guarda o id novo quando a primeira gravação cria a linha). */
  onSaved?: (saved: { id: string; updatedAt: string }) => void;
  /** Rótulo acessível da coluna da conta. */
  accountLabel: string;
  idPrefix: string;
};

type Ctx = {
  control: Control<Values>;
  group: CalcGroup;
  schema: z.ZodObject;
  flags: readonly string[];
  confirmKeys: readonly string[];
  disabled: boolean;
  hints: Record<string, string>;
  keep: (key: string) => void;
  setBadInput: (id: string, bad: boolean) => void;
  idPrefix: string;
};
const FormContext = React.createContext<Ctx | null>(null);
function useCtx() {
  const ctx = React.useContext(FormContext);
  if (!ctx) throw new Error("EquipmentForm ausente");
  return ctx;
}

const metaOf = (schema: z.ZodObject, key: string) =>
  (schema.shape as Record<string, z.ZodType>)[key]?.meta() as FieldMeta | undefined;

/** Rótulo e ajuda de um campo no catálogo `calcFields.<grupo>`. */
function useCalcText(group: CalcGroup) {
  const t = useTranslations(`calcFields.${group}` as "calcFields.sprayDrone");
  const units = useTranslations("calcUnits");
  const lookup = t as unknown as ((key: string) => string) & { has: (key: string) => boolean };
  return {
    label: (name: string) => lookup(`${name}.label`),
    help: (name: string) => (lookup.has(`${name}.help`) ? lookup(`${name}.help`) : undefined),
    unit: (unit: string) => (units as unknown as (key: string) => string)(unit),
  };
}

function NumberInput({ name }: { name: string }) {
  const ctx = useCtx();
  const text = useCalcText(ctx.group);
  const fieldError = useFieldError();
  const meta = metaOf(ctx.schema, name);
  const affix = unitAffix(meta?.unit);
  const id = `${ctx.idPrefix}-${name}`;
  // A ajuda do catálogo pode não terminar em ponto; a dica do fabricante entra como outra frase.
  const help =
    [text.help(name), ctx.hints[name]]
      .filter((x): x is string => Boolean(x))
      .map((x) => (/[.!?]$/.test(x) ? x : `${x}.`))
      .join(" ") || undefined;
  return (
    <Controller
      control={ctx.control}
      name={name}
      render={({ field, fieldState }) => (
        <div data-field={name}>
          <FieldWithHelp
            id={id}
            label={text.label(name)}
            unit={affix.labelUnit && meta?.unit ? text.unit(meta.unit) : undefined}
            help={help}
            example={
              ctx.flags.includes(name)
                ? ctx.confirmKeys.includes(name)
                  ? "toConfirm"
                  : true
                : false
            }
            onKeepExample={() => ctx.keep(name)}
            error={fieldError(fieldState.error?.message, meta)}
          >
            {(a11y) => (
              <NumberField
                {...a11y}
                value={field.value as number | null}
                onValueChange={(v) => {
                  field.onChange(v);
                  ctx.keep(name);
                }}
                onInvalidChange={(bad) => ctx.setBadInput(id, bad)}
                prefix={affix.prefix}
                suffix={affix.suffix}
                percent={affix.percent}
                minDecimals={affix.minDecimals}
                disabled={ctx.disabled}
              />
            )}
          </FieldWithHelp>
        </div>
      )}
    />
  );
}

function NameInput() {
  const ctx = useCtx();
  const t = useTranslations("cadastros.equipment");
  const fieldError = useFieldError();
  return (
    <Controller
      control={ctx.control}
      name="name"
      render={({ field, fieldState }) => (
        <div data-field="name">
          <FieldWithHelp
            id={`${ctx.idPrefix}-name`}
            label={t("nameLabel")}
            error={fieldError(fieldState.error?.message)}
            required
          >
            {(a11y) => (
              <TextField
                {...a11y}
                value={(field.value as string | undefined) ?? ""}
                maxLength={120}
                disabled={ctx.disabled}
                onChange={(e) => field.onChange(e.currentTarget.value)}
              />
            )}
          </FieldWithHelp>
        </div>
      )}
    />
  );
}

type Walked = { id: string; label: string; code: string };
function flattenErrors(errors: unknown, label: (key: string) => string): Walked[] {
  const out: Walked[] = [];
  const walk = (node: unknown, path: string[]) => {
    if (!node || typeof node !== "object") return;
    const n = node as { message?: unknown } & Record<string, unknown>;
    if (typeof n.message === "string" && n.message) {
      out.push({ id: path[0] ?? "", label: label(path[0] ?? ""), code: n.message });
      return;
    }
    for (const [k, v] of Object.entries(n)) if (k !== "ref") walk(v, [...path, k]);
  };
  walk(errors, []);
  return out;
}

/**
 * Formulário de um equipamento com a conta ao lado (docs/F4-PLANO.md §5.9): exemplos marcados, valor derivado ao vivo,
 * "Salvar" explícito, aviso ao sair com mudanças e conflito entre aparelhos.
 */
export function EquipmentForm(props: EquipmentFormProps) {
  const t = useTranslations("cadastros");
  const tUi = useTranslations("ui");
  const text = useCalcText(props.group);
  const fieldError = useFieldError();
  const { setSave } = useShellStatus();

  const [base, setBase] = React.useState({
    values: props.initial,
    flags: [...props.flags],
    updatedAt: props.updatedAt,
  });
  const [flags, setFlags] = React.useState<string[]>([...props.flags]);
  const [focused, setFocused] = React.useState<string | null>(null);
  const [saving, setSaving] = React.useState(false);
  const [showSummary, setShowSummary] = React.useState(false);
  const [contaOpen, setContaOpen] = React.useState(false);
  const [conflict, setConflict] = React.useState<{ current: string | null } | null>(null);
  const [serverError, setServerError] = React.useState<CadastroErrorCode | null>(null);
  const [badInputs, setBadInputs] = React.useState<string[]>([]);

  const form = useForm<Values>({
    resolver: zodResolver(props.schema) as never,
    defaultValues: props.initial,
    mode: "onChange",
  });
  const values = useWatch({ control: form.control }) as Values;

  // A conta usa os valores digitados enquanto passam no schema; com campo inválido mostra o último valor bom, esmaecido.
  const parsed = props.schema.safeParse(values);
  const [lastGood, setLastGood] = React.useState<Values>(props.initial);
  if (parsed.success && !sameValue(lastGood, parsed.data)) setLastGood(parsed.data as Values);
  const stale = !parsed.success;
  const calcValues = parsed.success ? (parsed.data as Values) : lastGood;

  const changed = React.useMemo(() => changedKeys(base.values, values), [base.values, values]);
  const confirmedOnly = base.flags.filter((k) => !flags.includes(k));
  const dirtyCount = new Set([...changed, ...confirmedOnly]).size;

  const keep = React.useCallback((key: string) => setFlags((f) => f.filter((k) => k !== key)), []);
  const setBadInput = React.useCallback((id: string, bad: boolean) => {
    setBadInputs((list) =>
      bad ? (list.includes(id) ? list : [...list, id]) : list.filter((x) => x !== id),
    );
  }, []);

  const linked = (focused && props.links?.[focused]) || [];
  const view = props.conta(calcValues, { linked: [...linked], stale, sheet: false });
  const sheetView = props.conta(calcValues, { linked: [], stale, sheet: true });
  const hints = props.hints?.(values) ?? {};

  async function submit(vals: Values, expected: string | null) {
    setSaving(true);
    setServerError(null);
    setSave("saving");
    try {
      const res = await props.save({ values: vals, flags, expectedUpdatedAt: expected });
      if (res.status === "success") {
        setBase({ values: vals, flags: res.flags, updatedAt: res.updatedAt });
        setFlags(res.flags);
        form.reset(vals);
        setConflict(null);
        setShowSummary(false);
        setSave("saved");
        toast.success(props.savedMessage);
        props.onSaved?.({ id: res.id, updatedAt: res.updatedAt });
        return;
      }
      setSave("error");
      if (res.error === "conflict") {
        setConflict({ current: res.currentUpdatedAt ?? null });
        return;
      }
      if (res.fieldErrors) {
        for (const [path, code] of Object.entries(res.fieldErrors)) {
          form.setError(path, { message: code });
        }
        setShowSummary(true);
      } else {
        setServerError(res.error);
      }
    } catch {
      setSave("error");
      setServerError("generic");
    } finally {
      setSaving(false);
    }
  }

  const labelOf = (key: string) => (key === "name" ? t("equipment.nameLabel") : text.label(key));
  const summaryItems = [
    ...flattenErrors(form.formState.errors, labelOf).map((e) => ({
      id: `${props.idPrefix}-${e.id}`,
      label: e.label,
      message: fieldError(e.code, metaOf(props.schema, e.id)) ?? "",
    })),
    ...badInputs.map((id) => ({
      id,
      label: labelOf(id.slice(props.idPrefix.length + 1)),
      message: tUi("invalidNumber"),
    })),
  ];

  const ctx: Ctx = {
    control: form.control as unknown as Control<Values>,
    group: props.group,
    schema: props.schema,
    flags,
    confirmKeys: props.confirmKeys ?? [],
    disabled: !props.canEdit,
    hints,
    keep,
    setBadInput,
    idPrefix: props.idPrefix,
  };

  return (
    <FormContext.Provider value={ctx}>
      <UnsavedGuard dirty={dirtyCount > 0} />
      <form
        noValidate
        onSubmit={(e) => {
          void form.handleSubmit(
            (vals) => {
              if (badInputs.length > 0) {
                setShowSummary(true);
                return;
              }
              return submit(vals, base.updatedAt);
            },
            () => setShowSummary(true),
          )(e);
        }}
        onFocusCapture={(e) =>
          setFocused(
            (e.target as HTMLElement).closest("[data-field]")?.getAttribute("data-field") ?? null,
          )
        }
        onBlurCapture={() => setFocused(null)}
      >
        {props.intro}
        {!props.canEdit ? (
          <p className="mb-4 max-w-prose rounded-app border-2 border-line-strong p-3 text-ink">
            {t("form.readOnly")}
          </p>
        ) : null}
        {conflict ? (
          <div
            role="alert"
            className="mb-6 rounded-app border-2 border-confirm bg-confirm-soft p-4"
          >
            <h2 className="text-lg">{t("form.conflictTitle")}</h2>
            <p className="mt-1 text-ink">{t("form.conflictBody")}</p>
            <div className="mt-3 flex flex-wrap gap-3">
              <Button onClick={() => window.location.reload()}>{t("form.conflictReload")}</Button>
              <Button
                variant="primary"
                disabled={saving}
                onClick={() => void submit(form.getValues(), conflict.current)}
              >
                {t("form.conflictOverwrite")}
              </Button>
            </div>
          </div>
        ) : null}
        {serverError ? (
          <p
            role="alert"
            className="mb-6 rounded-app border-2 border-alert bg-alert-soft p-3 font-bold text-alert"
          >
            {fieldError(serverError)}
          </p>
        ) : null}
        {showSummary ? <ErrorSummary items={summaryItems} /> : null}

        <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_20rem] lg:gap-6">
          <div className="min-w-0">
            {props.withName ? (
              <div className="mt-6 max-w-md">
                <NameInput />
              </div>
            ) : null}
            {props.sections.map((section) => (
              <section
                key={section.id}
                aria-labelledby={`${props.idPrefix}-sec-${section.id}`}
                className="mt-8 flex flex-col gap-5 border-t border-line pt-6"
              >
                <h2 id={`${props.idPrefix}-sec-${section.id}`} className="text-xl">
                  {t(`equipment.sections.${section.id}`)}
                </h2>
                {section.fields.map((name) => (
                  <NumberInput key={name} name={name} />
                ))}
              </section>
            ))}
            {props.footer}
          </div>
          <aside
            className="hidden lg:sticky lg:top-24 lg:block lg:self-start"
            aria-label={props.accountLabel}
          >
            {view.panel}
          </aside>
        </div>

        {props.canEdit ? (
          <SaveBar
            dirtyCount={dirtyCount}
            saving={saving}
            saveLabel={props.saveLabel}
            summary={{ ...view.summary, stale }}
            onOpenSummary={() => setContaOpen(true)}
          />
        ) : null}
      </form>

      <Dialog open={contaOpen} onOpenChange={setContaOpen}>
        <DialogContent title={t("form.viewAccount")}>{sheetView.panel}</DialogContent>
      </Dialog>
    </FormContext.Provider>
  );
}
