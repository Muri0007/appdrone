"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Plus, Trash2 } from "lucide-react";
import { useTranslations } from "next-intl";
import * as React from "react";
import {
  Controller,
  type FieldErrors,
  useFieldArray,
  useForm,
  useWatch,
  type Control,
} from "react-hook-form";
import { toast } from "sonner";
import type { z } from "zod";
import type { FieldMeta } from "@/domain/calc/fields";
import { companySettingsSchema, PILOT_SHARE_BASES } from "@/domain/calc/schemas";
import type { CadastroErrorCode } from "@/domain/cadastros/errors";
import { changedKeys } from "@/domain/cadastros/example-flags";
import { settingsFormSchema, settingsWarnings } from "@/domain/cadastros/settings";
import { type CompanySettings } from "@/engine";
import { formatMoney } from "@/lib/format";
import { saveSettingsAction } from "@/server/actions/settings";
import { useShellStatus } from "@/components/shell/shell-status";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { FieldWithHelp, NumberField, TextField } from "@/components/ui/field";
import { Notice } from "@/components/ui/notice";
import { Select } from "@/components/ui/select";
import { ErrorSummary, SaveBar, UnsavedGuard, unitAffix, useFieldError } from "./field-bits";
import { SETTINGS_SECTIONS } from "./settings-sections";
import { SETTINGS_LINKS, SettingsConta, settingsNumbers } from "./settings-conta";

type Props = {
  settings: CompanySettings;
  flags: string[];
  updatedAt: string | null;
  canEdit: boolean;
};

type Base = { settings: CompanySettings; flags: string[]; updatedAt: string | null };
type NumericKey = Exclude<keyof CompanySettings, "pilotShareBase" | "monthlyFixedCosts">;

const SHAPE = companySettingsSchema.shape as Record<keyof CompanySettings, z.ZodType>;
const metaOf = (key: keyof CompanySettings) => SHAPE[key].meta() as FieldMeta | undefined;

type Ctx = {
  control: Control<CompanySettings>;
  flags: string[];
  disabled: boolean;
  keep: (key: string) => void;
  clear: (key: string) => void;
  setBadInput: (id: string, bad: boolean) => void;
  affects: (key: keyof CompanySettings) => string | undefined;
};
const SettingsContext = React.createContext<Ctx | null>(null);
function useSettingsCtx() {
  const ctx = React.useContext(SettingsContext);
  if (!ctx) throw new Error("SettingsContext ausente");
  return ctx;
}

function NumberSetting({ name }: { name: NumericKey }) {
  const ctx = useSettingsCtx();
  const tf = useTranslations("calcFields.settings");
  const tu = useTranslations("calcUnits");
  const fieldError = useFieldError();
  const meta = metaOf(name);
  const affix = unitAffix(meta?.unit);
  const id = `s-${name}`;
  return (
    <Controller
      control={ctx.control}
      name={name}
      render={({ field, fieldState }) => (
        <div data-field={name}>
          <FieldWithHelp
            id={id}
            label={tf(`${name}.label`)}
            unit={
              affix.labelUnit && meta?.unit ? tu(meta.unit as Parameters<typeof tu>[0]) : undefined
            }
            help={tf(`${name}.help`)}
            example={ctx.flags.includes(name)}
            onKeepExample={() => ctx.keep(name)}
            affects={ctx.affects(name)}
            error={fieldError(fieldState.error?.message, meta)}
          >
            {(a11y) => (
              <NumberField
                {...a11y}
                value={field.value as number | null}
                onValueChange={(v) => {
                  field.onChange(v);
                  ctx.clear(name);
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

function PilotBaseSetting() {
  const ctx = useSettingsCtx();
  const tf = useTranslations("calcFields.settings");
  const choices = useTranslations("calcChoices.pilotShareBase");
  const id = "s-pilotShareBase";
  return (
    <Controller
      control={ctx.control}
      name="pilotShareBase"
      render={({ field }) => (
        <div data-field="pilotShareBase">
          <FieldWithHelp
            id={id}
            label={tf("pilotShareBase.label")}
            help={tf("pilotShareBase.help")}
            affects={ctx.affects("pilotShareBase")}
          >
            {(a11y) => (
              <Select
                {...a11y}
                value={field.value}
                onValueChange={(v) => field.onChange(v)}
                options={PILOT_SHARE_BASES.map((b) => ({ value: b, label: choices(b) }))}
                disabled={ctx.disabled}
              />
            )}
          </FieldWithHelp>
        </div>
      )}
    />
  );
}

function FixedCostsSetting({ total }: { total: number }) {
  const ctx = useSettingsCtx();
  const t = useTranslations("cadastros.settings.fixed");
  const tf = useTranslations("calcFields.settings");
  const tf2 = useTranslations("ui");
  const fieldError = useFieldError();
  const { fields, append, remove } = useFieldArray({
    control: ctx.control,
    name: "monthlyFixedCosts",
  });
  const example = ctx.flags.includes("monthlyFixedCosts");
  const amountMeta = (
    SHAPE.monthlyFixedCosts as z.ZodArray<z.ZodObject>
  ).element.shape.amount.meta() as FieldMeta | undefined;
  return (
    <div data-field="monthlyFixedCosts" className="flex flex-col gap-3">
      <div>
        <h3 id="s-monthlyFixedCosts-label" className="text-lg">
          {tf("monthlyFixedCosts.label")}
        </h3>
        <p className="flex flex-wrap items-center gap-x-2 text-sm text-ink">
          {tf("monthlyFixedCosts.help")}
          {ctx.affects("monthlyFixedCosts") ? (
            <span className="sr-only">{ctx.affects("monthlyFixedCosts")}</span>
          ) : null}
          {example ? (
            <>
              <span className="inline-flex items-center gap-1 rounded-app border border-confirm bg-confirm-soft px-1.5 py-0.5 font-bold">
                {tf2("example")}
              </span>
              <button
                type="button"
                onClick={() => ctx.keep("monthlyFixedCosts")}
                className="inline-flex min-h-touch items-center font-bold text-brand-700 underline underline-offset-4 hover:text-brand-900"
              >
                {t("keepAll")}
              </button>
            </>
          ) : null}
        </p>
      </div>
      {fields.length === 0 ? <p className="text-ink">{t("empty")}</p> : null}
      <ul className="flex flex-col divide-y divide-line border-y border-line">
        {fields.map((row, i) => (
          <li
            key={row.id}
            className="grid grid-cols-[1fr_auto] items-end gap-x-3 gap-y-2 py-3 md:grid-cols-[1fr_11rem_auto]"
          >
            <Controller
              control={ctx.control}
              name={`monthlyFixedCosts.${i}.name`}
              render={({ field, fieldState }) => (
                <FieldWithHelp
                  id={`s-monthlyFixedCosts-${i}-name`}
                  label={t("name")}
                  error={fieldError(fieldState.error?.message)}
                  className="col-span-2 md:col-span-1"
                >
                  {(a11y) => (
                    <TextField
                      {...a11y}
                      value={field.value ?? ""}
                      maxLength={120}
                      disabled={ctx.disabled}
                      onChange={(e) => {
                        field.onChange(e.currentTarget.value);
                        ctx.clear("monthlyFixedCosts");
                      }}
                    />
                  )}
                </FieldWithHelp>
              )}
            />
            <Controller
              control={ctx.control}
              name={`monthlyFixedCosts.${i}.amount`}
              render={({ field, fieldState }) => (
                <FieldWithHelp
                  id={`s-monthlyFixedCosts-${i}-amount`}
                  label={t("amount")}
                  error={fieldError(fieldState.error?.message, amountMeta)}
                >
                  {(a11y) => (
                    <NumberField
                      {...a11y}
                      value={field.value}
                      prefix="R$"
                      minDecimals={2}
                      disabled={ctx.disabled}
                      onValueChange={(v) => {
                        field.onChange(v);
                        ctx.clear("monthlyFixedCosts");
                      }}
                      onInvalidChange={(bad) =>
                        ctx.setBadInput(`s-monthlyFixedCosts-${i}-amount`, bad)
                      }
                    />
                  )}
                </FieldWithHelp>
              )}
            />
            {ctx.disabled ? null : (
              <Button
                variant="quiet"
                size="icon"
                aria-label={t("remove")}
                onClick={() => {
                  remove(i);
                  ctx.clear("monthlyFixedCosts");
                }}
              >
                <Trash2 aria-hidden />
              </Button>
            )}
          </li>
        ))}
      </ul>
      <div className="flex flex-wrap items-center gap-4">
        {ctx.disabled || fields.length >= 30 ? null : (
          <Button
            onClick={() => {
              append({ name: "", amount: 0 });
              ctx.clear("monthlyFixedCosts");
            }}
          >
            <Plus aria-hidden />
            {t("add")}
          </Button>
        )}
        <p className="ml-auto text-ink">
          {t("total")}: <strong className="tabular">{formatMoney(total)}</strong>
        </p>
      </div>
    </div>
  );
}

/** Erros do formulário em lista simples (id do campo, rótulo, código), para o resumo no topo. */
function flattenErrors(
  errors: FieldErrors<CompanySettings>,
  label: (path: string) => string,
): { id: string; label: string; code: string }[] {
  const out: { id: string; label: string; code: string }[] = [];
  const walk = (node: unknown, path: string[]) => {
    if (!node || typeof node !== "object") return;
    const n = node as { message?: unknown; ref?: unknown } & Record<string, unknown>;
    if (typeof n.message === "string" && n.message) {
      out.push({ id: `s-${path.join("-")}`, label: label(path.join(".")), code: n.message });
      return;
    }
    for (const [k, v] of Object.entries(n)) if (k !== "ref") walk(v, [...path, k]);
  };
  walk(errors, []);
  return out;
}

export function SettingsForm({ settings, flags: initialFlags, updatedAt, canEdit }: Props) {
  const t = useTranslations("cadastros");
  const tf = useTranslations("calcFields.settings");
  const tFixed = useTranslations("cadastros.settings.conta");
  const tUi = useTranslations("ui");
  const fieldError = useFieldError();
  const { setSave } = useShellStatus();

  const [base, setBase] = React.useState<Base>({ settings, flags: initialFlags, updatedAt });
  const [flags, setFlags] = React.useState<string[]>(initialFlags);
  const [pilots, setPilots] = React.useState<1 | 2>(1);
  const [focused, setFocused] = React.useState<string | null>(null);
  const [saving, setSaving] = React.useState(false);
  const [showSummary, setShowSummary] = React.useState(false);
  const [contaOpen, setContaOpen] = React.useState(false);
  const [conflict, setConflict] = React.useState<{ current: string | null } | null>(null);
  const [serverError, setServerError] = React.useState<CadastroErrorCode | null>(null);
  const [badInputs, setBadInputs] = React.useState<string[]>([]);

  const form = useForm<CompanySettings>({
    resolver: zodResolver(settingsFormSchema),
    defaultValues: settings,
    mode: "onChange",
  });
  const values = useWatch({ control: form.control }) as CompanySettings;

  // A conta usa os valores digitados enquanto eles passam no schema do motor; se algum campo está inválido,
  // mostra os últimos valores salvos, esmaecidos.
  const live = React.useMemo(() => companySettingsSchema.safeParse(values), [values]);
  const calc = live.success ? live.data : base.settings;
  const stale = !live.success;
  const numbers = settingsNumbers(calc, pilots);
  const warnings = settingsWarnings(calc);

  const changed = React.useMemo(() => changedKeys(base.settings, values), [base.settings, values]);
  const confirmedOnly = base.flags.filter((k) => !flags.includes(k));
  const dirtyCount = new Set([...changed, ...confirmedOnly]).size;
  const remainingExamples = flags.length;

  const keep = (key: string) => setFlags((f) => f.filter((k) => k !== key));
  const setBadInput = React.useCallback((id: string, bad: boolean) => {
    setBadInputs((list) =>
      bad ? (list.includes(id) ? list : [...list, id]) : list.filter((x) => x !== id),
    );
  }, []);

  const contaLabels: Record<string, string> = {
    total: tFixed("fixed.total"),
    hours: tFixed("fixed.hours"),
    deductions: tFixed("price.deductions"),
    pilot: tFixed("price.pilot"),
    margin: tFixed("price.margin"),
  };
  const affects = (key: keyof CompanySettings) => {
    const link = SETTINGS_LINKS[key];
    return link
      ? t("form.affects", { lines: link.lines.map((l) => contaLabels[l]).join(", ") })
      : undefined;
  };
  const focusLink = focused ? SETTINGS_LINKS[focused as keyof CompanySettings] : undefined;
  const linked = {
    fixed: focusLink?.panel === "fixed" ? focusLink.lines : [],
    price: focusLink?.panel === "price" ? focusLink.lines : [],
  };

  const ctx: Ctx = {
    control: form.control,
    flags,
    disabled: !canEdit,
    keep,
    clear: keep,
    setBadInput,
    affects,
  };

  async function submit(vals: CompanySettings, expected: string | null) {
    setSaving(true);
    setServerError(null);
    setSave("saving");
    try {
      const res = await saveSettingsAction({ settings: vals, flags, expectedUpdatedAt: expected });
      if (res.status === "success") {
        setBase({ settings: vals, flags: res.flags, updatedAt: res.updatedAt });
        setFlags(res.flags);
        form.reset(vals);
        setConflict(null);
        setShowSummary(false);
        setSave("saved");
        toast.success(t("settings.saved"));
        return;
      }
      setSave("error");
      if (res.error === "conflict") {
        setConflict({ current: res.currentUpdatedAt ?? null });
        return;
      }
      if (res.fieldErrors) {
        for (const [path, code] of Object.entries(res.fieldErrors)) {
          form.setError(path as never, { message: code });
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

  const summaryItems = [
    ...flattenErrors(form.formState.errors, (path) => {
      const [key] = path.split(".");
      return key === "monthlyFixedCosts"
        ? tf("monthlyFixedCosts.label")
        : tf(`${key as NumericKey}.label`);
    }).map((e) => {
      const key = e.id.replace(/^s-/, "").split("-")[0] as keyof CompanySettings;
      return { id: e.id, label: e.label, message: fieldError(e.code, metaOf(key)) ?? "" };
    }),
    ...badInputs.map((id) => ({
      id,
      label: tf(`${id.replace(/^s-/, "").split("-")[0] as NumericKey}.label`),
      message: tUi("invalidNumber"),
    })),
  ];

  const summary =
    focusLink?.panel === "price"
      ? {
          label: tFixed("price.resultShort", { amount: formatMoney(100) }),
          value: formatMoney(numbers.leftover * 100),
        }
      : {
          label: tFixed("fixed.resultShort"),
          value: formatMoney(numbers.derived.fixedCostPerFieldHour),
        };

  return (
    <SettingsContext.Provider value={ctx}>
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
        <p className="mb-2 max-w-prose text-lg text-ink">
          {t("settings.intro")} {t("settings.examples", { count: remainingExamples })}
        </p>
        {!canEdit ? (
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
            {SETTINGS_SECTIONS.map((section) => (
              <section
                key={section.id}
                aria-labelledby={`sec-${section.id}`}
                className="mt-8 flex flex-col gap-5 border-t border-line pt-6 first:mt-6"
              >
                <h2 id={`sec-${section.id}`} className="text-xl">
                  {t(`settings.sections.${section.id}`)}
                </h2>
                {section.groups.map((group, gi) => (
                  <div key={gi} className="flex flex-col gap-5">
                    {group.id ? (
                      <h3 className="text-lg">{t(`settings.groups.${group.id}`)}</h3>
                    ) : null}
                    {group.fields.map((name) =>
                      name === "monthlyFixedCosts" ? (
                        <FixedCostsSetting key={name} total={numbers.derived.monthlyFixedTotal} />
                      ) : name === "pilotShareBase" ? (
                        <PilotBaseSetting key={name} />
                      ) : (
                        <NumberSetting key={name} name={name} />
                      ),
                    )}
                    {section.id === "fixedCosts" && gi === section.groups.length - 1
                      ? warnings
                          .filter((w) => w.code === "fewHours")
                          .map((w) => (
                            <Notice key={w.code} tone="confirm">
                              <p>
                                {t("warnings.fewHours", {
                                  hours: w.code === "fewHours" ? w.hours : 0,
                                  perHour: w.code === "fewHours" ? formatMoney(w.perHour) : "",
                                })}
                              </p>
                            </Notice>
                          ))
                      : null}
                    {section.id === "pricing" && gi === section.groups.length - 1
                      ? warnings
                          .filter((w) => w.code === "dividerTwoPilots")
                          .map((w) => (
                            <Notice key={w.code} tone="confirm">
                              <p>
                                {t("warnings.dividerTwoPilots", {
                                  leftover:
                                    w.code === "dividerTwoPilots"
                                      ? `${Math.round(w.leftover * 100)}%`
                                      : "",
                                })}
                              </p>
                            </Notice>
                          ))
                      : null}
                  </div>
                ))}
              </section>
            ))}
          </div>
          <aside
            className="hidden lg:sticky lg:top-24 lg:block lg:self-start"
            aria-label={t("form.viewAccount")}
          >
            <SettingsConta
              settings={calc}
              pilots={pilots}
              onPilotsChange={setPilots}
              linked={linked}
              stale={stale}
              idSuffix="side"
            />
          </aside>
        </div>

        {canEdit ? (
          <SaveBar
            dirtyCount={dirtyCount}
            saving={saving}
            saveLabel={t("settings.save")}
            summary={{ ...summary, stale }}
            onOpenSummary={() => setContaOpen(true)}
          />
        ) : null}
      </form>

      <Dialog open={contaOpen} onOpenChange={setContaOpen}>
        <DialogContent title={t("form.viewAccount")}>
          <SettingsConta
            settings={calc}
            pilots={pilots}
            onPilotsChange={setPilots}
            linked={{ fixed: [], price: [] }}
            stale={stale}
            idSuffix="sheet"
          />
        </DialogContent>
      </Dialog>
    </SettingsContext.Provider>
  );
}
