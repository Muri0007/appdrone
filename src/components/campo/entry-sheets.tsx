"use client";

/* Folhas de lançamento: diário do dia, aplicação e imprevisto. Guardam no aparelho; o envio é da fila. */
import { useTranslations } from "next-intl";
import * as React from "react";
import { EXTRA_CATEGORIES, JOB_STAGES } from "@/domain/calc/schemas";
import { EMPTY_VALUES, type FieldKind, invalidFields, WEATHER } from "@/domain/campo/ops";
import type { Entry } from "@/domain/campo/today";
import { applicationsSummary } from "@/engine/closing";
import { todayISO } from "@/lib/campo/date";
import { deleteRecord, saveRecord } from "@/lib/campo/outbox";
import { formatNumber } from "@/lib/format";
import { DialogContent } from "@/components/ui/dialog";
import { FieldWithHelp } from "@/components/ui/field";
import { Select, YesNo } from "@/components/ui/select";
import { useField } from "./field-sync";
import { FormActions, MoreDetails, NumberInput, SHEET, TextInput } from "./form-bits";

type Values = Record<string, unknown>;
type Props = { jobId: string; entry: Entry | null; onDone: () => void };

const num = (v: unknown) => (typeof v === "number" ? v : null);
const str = (v: unknown) => (typeof v === "string" ? v : "");

/** O que é comum às três folhas: valores, erros, guardar no aparelho e excluir. */
function useEntryForm(kind: FieldKind, { jobId, entry, onDone }: Props, start: Values) {
  const t = useTranslations("campo.form");
  const { db, sync } = useField();
  const [values, setValues] = React.useState<Values>({ ...start, ...entry?.data });
  const [errors, setErrors] = React.useState<Record<string, string>>({});

  const set = (field: string) => (value: unknown) => setValues((v) => ({ ...v, [field]: value }));

  async function save(data: Values, id: string, required: Record<string, string> = {}) {
    const next = { ...required };
    for (const field of invalidFields(kind, data)) next[field] ??= t("outOfRange");
    setErrors(next);
    if (!db || Object.keys(next).length > 0) return;
    await saveRecord(db, { kind, id, jobId, data });
    sync();
    onDone();
  }

  async function remove() {
    if (!db || !entry) return;
    await deleteRecord(db, kind, entry.id);
    sync();
    onDone();
  }

  return { values, setValues, set, errors, save, remove: entry ? remove : undefined };
}

export function LogDaySheet({ logs, ...props }: Props & { logs: Entry[] }) {
  const t = useTranslations("campo.log");
  const tf = useTranslations("campo.fields");
  const tw = useTranslations("campo.weather");
  const form = useEntryForm("field_log", props, {
    day: todayISO(),
    ...EMPTY_VALUES.field_log,
    hectares: null,
  });
  const v = form.values;
  // Um dia por serviço: escolher um dia já lançado abre aquele lançamento.
  const sameDay = logs.find((log) => log.day === v.day) ?? null;

  function pickDay(day: string) {
    const found = logs.find((log) => log.day === day);
    form.setValues((old) =>
      found ? { ...old, ...found.data } : { ...EMPTY_VALUES.field_log, hectares: null, day },
    );
  }

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const required: Record<string, string> =
      num(v.hectares) === null ? { hectares: t("hectaresRequired") } : {};
    const data: Values = { ...v };
    for (const [field, empty] of Object.entries(EMPTY_VALUES.field_log)) data[field] ??= empty;
    void form.save(data, sameDay?.id ?? crypto.randomUUID(), required);
  }

  const number = (name: string) => (
    <NumberInput
      name={name}
      value={num(v[name])}
      onChange={form.set(name)}
      error={form.errors[name]}
    />
  );
  const yesNo = (field: string, label: string) => (
    <FieldWithHelp id={`c-${field}`} label={label}>
      {(a11y) => <YesNo {...a11y} value={v[field] === true} onValueChange={form.set(field)} />}
    </FieldWithHelp>
  );

  return (
    <DialogContent className={SHEET} title={sameDay ? t("editTitle") : t("title")}>
      <form onSubmit={submit} noValidate className="flex flex-col gap-4">
        <NumberInput
          name="hectares"
          label={t("hectares")}
          value={num(v.hectares)}
          onChange={form.set("hectares")}
          error={form.errors.hectares}
          autoFocus
        />
        <TextInput
          name="day"
          type="date"
          value={str(v.day)}
          onChange={pickDay}
          error={form.errors.day}
        />
        {yesNo("is_field_day", t("fieldDay"))}
        <MoreDetails>
          {number("spray_flight_h")}
          {number("mapping_flight_h")}
          {number("crew_hours")}
          {number("battery_cycles")}
          {number("generator_diesel_l")}
          {number("vehicle_diesel_l")}
          {number("km")}
          {yesNo("is_travel_day", tf("is_travel_day"))}
          <FieldWithHelp id="c-weather" label={tf("weather")}>
            {(a11y) => (
              <Select
                {...a11y}
                value={str(v.weather) || "none"}
                onValueChange={(w) => form.set("weather")(w === "none" ? null : w)}
                options={["none", ...WEATHER].map((w) => ({ value: w, label: tw(w as "none") }))}
              />
            )}
          </FieldWithHelp>
          <TextInput
            name="notes"
            value={str(v.notes)}
            onChange={form.set("notes")}
            multiline
            maxLength={500}
          />
        </MoreDetails>
        <FormActions onRemove={form.remove} />
      </form>
    </DialogContent>
  );
}

const APP_MAIN = ["dose_per_ha", "spray_l_ha", "area_ha", "flights", "flight_h"];
const APP_MORE = ["height_m", "speed_ms", "swath_m", "temp_c", "humidity_pct", "wind_kmh"];

export function ApplicationSheet(props: Props) {
  const t = useTranslations("campo.app");
  const form = useEntryForm("application", props, {
    day: todayISO(),
    ...EMPTY_VALUES.application,
  });
  const v = form.values;
  // Calda aplicada e produto usado são do motor, nunca digitados (decisão 9).
  const summary = applicationsSummary(
    [
      {
        date: "",
        plot: "",
        product: "",
        dosePerHa: num(v.dose_per_ha),
        sprayVolumeLHa: num(v.spray_l_ha),
        areaHa: num(v.area_ha),
        flights: null,
        flightHours: null,
        heightM: null,
        speedMs: null,
        swathM: null,
        temperatureC: null,
        humidityPct: null,
        windKmh: null,
        note: "",
      },
    ],
    0,
  );
  const spray = summary.sprayVolumeLByLine[0];
  const product = summary.productUsedByLine[0];

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const required: Record<string, string> =
      num(v.area_ha) === null ? { area_ha: t("areaRequired") } : {};
    void form.save(v, props.entry?.id ?? crypto.randomUUID(), required);
  }
  const number = (name: string) => (
    <NumberInput
      key={name}
      name={name}
      value={num(v[name])}
      onChange={form.set(name)}
      error={form.errors[name]}
    />
  );

  return (
    <DialogContent className={SHEET} title={props.entry ? t("editTitle") : t("title")}>
      <form onSubmit={submit} noValidate className="flex flex-col gap-4">
        <TextInput name="plot" value={str(v.plot)} onChange={form.set("plot")} maxLength={80} />
        <TextInput
          name="product"
          value={str(v.product)}
          onChange={form.set("product")}
          maxLength={120}
        />
        {APP_MAIN.map(number)}
        {spray !== null || product !== null ? (
          <p className="font-bold">
            {t("computed", {
              spray: spray === null ? "—" : formatNumber(spray, { max: 1 }),
              product: product === null ? "—" : formatNumber(product, { max: 2 }),
            })}
          </p>
        ) : null}
        <TextInput
          name="day"
          type="date"
          value={str(v.day)}
          onChange={form.set("day")}
          error={form.errors.day}
        />
        <MoreDetails>
          {APP_MORE.map(number)}
          <TextInput
            name="notes"
            value={str(v.notes)}
            onChange={form.set("notes")}
            multiline
            maxLength={500}
          />
        </MoreDetails>
        <FormActions onRemove={form.remove} />
      </form>
    </DialogContent>
  );
}

export function ExtraSheet(props: Props) {
  const t = useTranslations("campo.extra");
  const tf = useTranslations("campo.fields");
  const te = useTranslations("jobs.extras");
  const tcat = useTranslations("calcChoices.extraCategory");
  const tstage = useTranslations("calcChoices.jobStage");
  const form = useEntryForm("extra", props, {
    occurred_on: todayISO(),
    description: "",
    stage: "during",
    amount: null,
    category: null,
    note: "",
  });
  const v = form.values;

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const required: Record<string, string> = {};
    if (!str(v.description).trim()) required.description = te("descriptionRequired");
    if (num(v.amount) === null) required.amount = te("amountRequired");
    void form.save(v, props.entry?.id ?? crypto.randomUUID(), required);
  }

  return (
    <DialogContent className={SHEET} title={props.entry ? t("editTitle") : t("title")}>
      <form onSubmit={submit} noValidate className="flex flex-col gap-4">
        <TextInput
          name="description"
          value={str(v.description)}
          onChange={form.set("description")}
          error={form.errors.description}
          maxLength={200}
        />
        <NumberInput
          name="amount"
          value={num(v.amount)}
          onChange={form.set("amount")}
          error={form.errors.amount}
          prefix="R$"
        />
        <TextInput
          name="occurred_on"
          type="date"
          value={str(v.occurred_on)}
          onChange={form.set("occurred_on")}
          error={form.errors.occurred_on}
        />
        <FieldWithHelp id="c-stage" label={tf("stage")}>
          {(a11y) => (
            <Select
              {...a11y}
              value={str(v.stage)}
              onValueChange={form.set("stage")}
              options={JOB_STAGES.map((s) => ({ value: s, label: tstage(s) }))}
            />
          )}
        </FieldWithHelp>
        <FieldWithHelp id="c-category" label={tf("category")}>
          {(a11y) => (
            <Select
              {...a11y}
              value={str(v.category) || "none"}
              onValueChange={(c) => form.set("category")(c === "none" ? null : c)}
              options={["none", ...EXTRA_CATEGORIES].map((c) => ({
                value: c,
                label: tcat(c as "fuel"),
              }))}
            />
          )}
        </FieldWithHelp>
        <TextInput
          name="note"
          value={str(v.note)}
          onChange={form.set("note")}
          multiline
          maxLength={500}
        />
        <FormActions onRemove={form.remove} />
      </form>
    </DialogContent>
  );
}
