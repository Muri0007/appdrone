"use client";

import { cn } from "cn";
import { Trash2 } from "lucide-react";
import { useTranslations } from "next-intl";
import * as React from "react";
import { toast } from "sonner";
import { purchasesForEngine } from "@/domain/jobs/rows";
import { calculateScenarios } from "@/domain/jobs/scenario-calc";
import {
  defaultCustom,
  MAX_SAVED_SCENARIOS,
  marginCellState,
  priceAxisValue,
  priceCellState,
  type CellState,
  type CustomDraft,
  type SavedScenario,
} from "@/domain/jobs/scenarios";
import { isFrozen } from "@/domain/jobs/status";
import { formatMoney, formatNumber, formatPercent } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { FieldWithHelp, NumberField, TextField } from "@/components/ui/field";
import { MissingNotice } from "./result-body";
import { useJobWorkspace } from "./job-workspace";

const SAVE_DELAY_MS = 1000;
const STATE_STYLE: Record<CellState, string> = {
  ok: "bg-ok-soft",
  below_target: "bg-confirm-soft",
  loss: "bg-alert-soft",
};
const STATE_SYMBOL: Record<CellState, "symOk" | "symLow" | "symLoss"> = {
  ok: "symOk",
  below_target: "symLow",
  loss: "symLoss",
};
const STATE_WORD: Record<CellState, "stateOk" | "stateLow" | "stateLoss"> = {
  ok: "stateOk",
  below_target: "stateLow",
  loss: "stateLoss",
};

const sameCustom = (a: CustomDraft | null, b: CustomDraft | null) =>
  JSON.stringify(a) === JSON.stringify(b);

type GridProps = {
  name: string;
  help: string;
  rowHead: string;
  colHead: string;
  rows: { key: string; head: string; cells: { value: string; state: CellState; job: boolean }[] }[];
  cols: string[];
};

/** Uma grade de cenários: cor + símbolo + palavra (nunca só a cor), com a célula "deste serviço" contornada. */
function Grid({ name, help, rowHead, colHead, rows, cols }: GridProps) {
  const t = useTranslations("jobs.scenarios");
  return (
    <section className="flex flex-col gap-2" aria-labelledby={`g-${name}`}>
      <h3 id={`g-${name}`} className="text-lg">
        {name}
      </h3>
      <p className="max-w-prose text-sm">{help}</p>
      <div
        role="region"
        tabIndex={0}
        aria-label={t("gridScroll", { name })}
        className="overflow-x-auto rounded-app border-2 border-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700"
      >
        <table className="relative w-full border-collapse text-sm tabular">
          <caption className="sr-only">{name}</caption>
          <thead>
            <tr>
              <th
                scope="col"
                rowSpan={2}
                className="sticky left-0 z-10 border-r-2 border-b-2 border-ink bg-paper px-2 py-2 text-left align-bottom font-bold"
              >
                {rowHead}
              </th>
              <th
                scope="colgroup"
                colSpan={cols.length}
                className="border-b border-line px-2 py-1.5 text-left font-normal"
              >
                {colHead} →
              </th>
            </tr>
            <tr>
              {cols.map((c) => (
                <th
                  key={c}
                  scope="col"
                  className="border-b-2 border-ink px-2 py-2 text-right font-bold whitespace-nowrap"
                >
                  {c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.key} className="border-t border-line">
                <th
                  scope="row"
                  className="sticky left-0 z-10 border-r-2 border-ink bg-paper px-2 py-2 text-left font-bold whitespace-nowrap"
                >
                  {r.head}
                </th>
                {r.cells.map((c, i) => (
                  <td
                    key={cols[i]}
                    className={cn(
                      "px-2 py-2 text-right whitespace-nowrap",
                      STATE_STYLE[c.state],
                      c.job && "outline-3 -outline-offset-3 outline-ink",
                    )}
                  >
                    <span aria-hidden className="mr-1">
                      {t(STATE_SYMBOL[c.state])}
                    </span>
                    <span className="sr-only">
                      {t(STATE_WORD[c.state])}
                      {c.job ? `, ${t("thisJob")}` : ""}:{" "}
                    </span>
                    {c.value}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export function ScenariosForm() {
  const ws = useJobWorkspace();
  const t = useTranslations("jobs.scenarios");
  const tf = useTranslations("calcFields.scenario");
  const frozen = isFrozen(ws.job.status);

  const [custom, setCustom] = React.useState<CustomDraft>(
    () => ws.scenarios.custom ?? defaultCustom(ws.draft, ws.settings),
  );
  const [name, setName] = React.useState("");
  const [nameError, setNameError] = React.useState<string | null>(null);
  const [saveState, setSaveState] = React.useState<"idle" | "saving" | "saved" | "error">("idle");
  const saved = ws.scenarios.saved;

  const purchases = React.useMemo(
    () => purchasesForEngine(ws.purchases.filter((p) => p.name.trim() !== "")),
    [ws.purchases],
  );
  const calc = React.useMemo(
    () =>
      calculateScenarios({
        draft: ws.draft,
        purchases,
        settings: ws.settings,
        equipment: ws.equipment,
        custom,
      }),
    [ws.draft, purchases, ws.settings, ws.equipment, custom],
  );

  // O cenário personalizado é salvo sozinho (1 s depois de parar de digitar), como o resto do serviço.
  const latest = React.useRef({ custom, saved, ws });
  React.useEffect(() => {
    latest.current = { custom, saved, ws };
  });
  React.useEffect(() => {
    if (frozen || sameCustom(custom, ws.scenarios.custom)) return;
    const timer = setTimeout(() => {
      const { custom: c, saved: s, ws: w } = latest.current;
      void w.saveScenarios({ custom: c, saved: s }).then((r) => {
        setSaveState(r === "saved" ? "saved" : "error");
      });
    }, SAVE_DELAY_MS);
    return () => clearTimeout(timer);
  }, [custom, frozen, ws.scenarios.custom]);

  const set = (key: keyof CustomDraft) => (v: number | null) => {
    setSaveState("idle");
    setCustom((c) => ({ ...c, [key]: v }));
  };

  async function saveNamed() {
    const trimmed = name.trim();
    if (!trimmed) {
      setNameError(t("nameRequired"));
      return;
    }
    if (saved.length >= MAX_SAVED_SCENARIOS) {
      setNameError(t("limit"));
      return;
    }
    setNameError(null);
    setSaveState("saving");
    const item: SavedScenario = { id: crypto.randomUUID(), name: trimmed.slice(0, 60), custom };
    const r = await ws.saveScenarios({ custom, saved: [...saved, item] });
    if (r === "saved") {
      setName("");
      setSaveState("saved");
      toast.success(t("saved"));
    } else {
      setSaveState("error");
      toast.error(t("saveError"));
    }
  }

  async function removeNamed(id: string) {
    const r = await ws.saveScenarios({
      custom: ws.scenarios.custom,
      saved: saved.filter((s) => s.id !== id),
    });
    if (r === "saved") toast.success(t("removed"));
    else toast.error(t("saveError"));
  }

  const savedCalcs = React.useMemo(
    () =>
      saved.map((s) => ({
        s,
        calc: calculateScenarios({
          draft: ws.draft,
          purchases,
          settings: ws.settings,
          equipment: ws.equipment,
          custom: s.custom,
        }),
      })),
    [saved, ws.draft, purchases, ws.settings, ws.equipment],
  );

  const customFields = (
    <div className="grid items-end gap-4 sm:grid-cols-2">
      <FieldWithHelp id="sc-area" label={tf("areaHa.label")} unit="ha">
        {(a11y) => <NumberField {...a11y} value={custom.areaHa} onValueChange={set("areaHa")} />}
      </FieldWithHelp>
      <FieldWithHelp id="sc-km" label={tf("distanceKm.label")} unit="km">
        {(a11y) => (
          <NumberField {...a11y} value={custom.distanceKm} onValueChange={set("distanceKm")} />
        )}
      </FieldWithHelp>
      <FieldWithHelp id="sc-wind" label={tf("weatherLossPct.label")}>
        {(a11y) => (
          <NumberField
            {...a11y}
            value={custom.weatherLossPct}
            onValueChange={set("weatherLossPct")}
            percent
            suffix="%"
          />
        )}
      </FieldWithHelp>
      <FieldWithHelp id="sc-margin" label={tf("targetMarginPct.label")}>
        {(a11y) => (
          <NumberField
            {...a11y}
            value={custom.targetMarginPct}
            onValueChange={set("targetMarginPct")}
            percent
            suffix="%"
          />
        )}
      </FieldWithHelp>
    </div>
  );

  if (!calc.ok && calc.reason === "incomplete") {
    return (
      <div className="flex flex-col gap-4">
        <h2 className="text-xl">{t("title")}</h2>
        <p>{t("needComplete")}</p>
        <MissingNotice />
      </div>
    );
  }

  const job = ws.calc.ok ? ws.calc.input : null;
  const money = (v: number) => formatMoney(v);
  const jobMargin = ws.settings.targetMarginPct;
  const s = calc.ok ? calc.scenarios : null;
  const diff = s && calc.ok ? s.custom.pricePerHa - calc.suggestedPricePerHa : 0;

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-2">
        <h2 className="text-xl">{t("title")}</h2>
        <p className="max-w-prose">{t("intro")}</p>
        {frozen ? <p className="font-bold">{t("readOnly")}</p> : null}
      </div>

      <section aria-labelledby="sc-what-if" className="flex flex-col gap-4">
        <h3 id="sc-what-if" className="text-lg">
          {t("blockWhatIf")}
        </h3>
        {customFields}
        <div className="flex flex-wrap items-center gap-3">
          <Button
            type="button"
            variant="quiet"
            className="-ml-4"
            onClick={() => {
              setSaveState("idle");
              setCustom(defaultCustom(ws.draft, ws.settings));
            }}
          >
            {t("reset")}
          </Button>
          <p role="status" className="text-sm">
            {saveState === "saved" ? t("autosaved") : saveState === "error" ? t("saveError") : ""}
          </p>
        </div>

        {!calc.ok ? (
          <p role="alert" className="font-bold">
            {calc.reason === "tooBig" ? t("tooBig") : t("customInvalid")}
          </p>
        ) : s ? (
          <div
            className="flex flex-col gap-3 border-2 border-ink p-4"
            data-testid="scenario-result"
          >
            <h4 className="font-bold">{t("resultTitle")}</h4>
            <p className="font-display text-3xl font-bold text-brand-900 tabular">
              {money(s.custom.pricePerHa)}
              <span className="ml-1 text-base font-normal text-ink">/ha</span>
            </p>
            <p className="font-bold" aria-label={t("vsJob")}>
              {Math.abs(diff) < 0.005
                ? t("sameAsJob")
                : diff > 0
                  ? t("higher", { value: money(diff) })
                  : t("lower", { value: money(-diff) })}
            </p>
            <dl className="divide-y divide-line border-y border-line">
              {[
                [t("totalPrice"), money(s.custom.price)],
                [t("totalCost"), money(s.custom.totalCost)],
                [t("ownerProfit"), money(s.custom.ownerProfit)],
              ].map(([k, v]) => (
                <div key={k} className="flex items-baseline justify-between gap-3 py-2">
                  <dt>{k}</dt>
                  <dd className="font-bold tabular">{v}</dd>
                </div>
              ))}
            </dl>
            <p className="text-sm">
              {t("fieldTime", {
                days: formatNumber(s.custom.fieldDays),
                hours: formatNumber(s.custom.fieldHours, { max: 1 }),
              })}
            </p>
          </div>
        ) : null}
      </section>

      <section aria-labelledby="sc-saved" className="flex flex-col gap-4">
        <h3 id="sc-saved" className="text-lg">
          {t("blockSaved")}
        </h3>
        {!frozen ? (
          <div className="flex flex-col gap-2">
            <FieldWithHelp
              id="sc-name"
              label={t("saveName")}
              help={t("saveNameHelp")}
              error={nameError ?? undefined}
            >
              {(a11y) => (
                <TextField
                  {...a11y}
                  value={name}
                  maxLength={60}
                  onChange={(e) => setName(e.currentTarget.value)}
                  disabled={!calc.ok}
                />
              )}
            </FieldWithHelp>
            <div>
              <Button
                type="button"
                variant="secondary"
                disabled={!calc.ok || saveState === "saving"}
                onClick={() => void saveNamed()}
              >
                {saveState === "saving" ? t("saving") : t("saveButton")}
              </Button>
            </div>
          </div>
        ) : null}
        {savedCalcs.length === 0 ? <p>{t("none")}</p> : null}
        {savedCalcs.length > 0 ? (
          <div
            role="region"
            tabIndex={0}
            aria-label={t("gridScroll", { name: t("blockSaved") })}
            className="overflow-x-auto rounded-app border-2 border-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700"
          >
            <table className="relative w-full border-collapse text-sm tabular">
              <caption className="sr-only">{t("blockSaved")}</caption>
              <thead>
                <tr className="border-b-2 border-ink">
                  <th
                    scope="col"
                    className="sticky left-0 z-10 border-r-2 border-ink bg-paper px-2 py-2 text-left"
                  >
                    {t("colName")}
                  </th>
                  <th scope="col" className="px-2 py-2 text-right">
                    {t("colArea")}
                  </th>
                  <th scope="col" className="px-2 py-2 text-right">
                    {t("colKm")}
                  </th>
                  <th scope="col" className="px-2 py-2 text-right">
                    {t("colWind")}
                  </th>
                  <th scope="col" className="px-2 py-2 text-right">
                    {t("colMargin")}
                  </th>
                  <th scope="col" className="px-2 py-2 text-right">
                    {t("colPrice")}
                  </th>
                  <th scope="col" className="px-2 py-2 text-right">
                    {t("colProfit")}
                  </th>
                </tr>
              </thead>
              <tbody>
                {savedCalcs.map(({ s: item, calc: c }) => (
                  <tr key={item.id} className="border-t border-line">
                    <th
                      scope="row"
                      className="sticky left-0 z-10 min-w-36 border-r-2 border-ink bg-paper px-2 py-2 text-left"
                    >
                      <span className="block font-bold break-words">{item.name}</span>
                      <span className="mt-1 flex items-center gap-1">
                        <Button
                          type="button"
                          variant="secondary"
                          className="min-h-9 px-3 text-sm"
                          aria-label={t("useLabel", { name: item.name })}
                          onClick={() => {
                            setSaveState("idle");
                            setCustom(item.custom);
                          }}
                        >
                          {t("use")}
                        </Button>
                        {!frozen ? (
                          <Button
                            type="button"
                            variant="quiet"
                            className="min-h-9 px-2"
                            aria-label={t("removeLabel", { name: item.name })}
                            onClick={() => void removeNamed(item.id)}
                          >
                            <Trash2 aria-hidden />
                          </Button>
                        ) : null}
                      </span>
                    </th>
                    <td className="px-2 py-2 text-right whitespace-nowrap">
                      {item.custom.areaHa === null ? "" : `${formatNumber(item.custom.areaHa)} ha`}
                    </td>
                    <td className="px-2 py-2 text-right whitespace-nowrap">
                      {item.custom.distanceKm === null
                        ? ""
                        : `${formatNumber(item.custom.distanceKm)} km`}
                    </td>
                    <td className="px-2 py-2 text-right">
                      {item.custom.weatherLossPct === null
                        ? ""
                        : formatPercent(item.custom.weatherLossPct)}
                    </td>
                    <td className="px-2 py-2 text-right">
                      {item.custom.targetMarginPct === null
                        ? ""
                        : formatPercent(item.custom.targetMarginPct)}
                    </td>
                    <td className="px-2 py-2 text-right font-bold whitespace-nowrap">
                      {c.ok ? money(c.scenarios.custom.pricePerHa) : "—"}
                    </td>
                    <td className="px-2 py-2 text-right whitespace-nowrap">
                      {c.ok ? money(c.scenarios.custom.ownerProfit) : "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : null}
      </section>

      {calc.ok && s && job ? (
        <div className="flex flex-col gap-8">
          <ul className="flex flex-col gap-1 border-y border-line py-3 text-sm">
            <li>
              {t("legendPrice", {
                ok: t("symOk"),
                low: t("symLow"),
                price: money(calc.adoptedPricePerHa),
              })}
            </li>
            <li>
              {t("legendMargin", {
                ok: t("symOk"),
                low: t("symLow"),
                loss: t("symLoss"),
                target: formatPercent(s.targetMarginPct),
              })}
            </li>
          </ul>
          <Grid
            name={t("gridAreaDistance")}
            help={t("gridAreaDistanceHelp")}
            rowHead={t("rowArea")}
            colHead={t("colDistance")}
            cols={calc.input.areaDistance.distances.map((d) => formatNumber(d))}
            rows={s.areaDistance.map((r) => ({
              key: String(r.value),
              head: `${formatNumber(r.value)}`,
              cells: r.cells.map((v, i) => ({
                value: money(v),
                state: priceCellState(v, calc.adoptedPricePerHa),
                job:
                  r.value === job.before.areaHa &&
                  calc.input.areaDistance.distances[i] === job.before.distanceKm,
              })),
            }))}
          />
          <Grid
            name={t("gridWeatherMargin")}
            help={t("gridWeatherMarginHelp")}
            rowHead={t("rowWind")}
            colHead={t("colMarginHead")}
            cols={calc.input.weatherMargin.margins.map((m) => formatPercent(m))}
            rows={s.weatherMargin.map((r) => ({
              key: String(r.value),
              head: formatPercent(r.value),
              cells: r.cells.map((v, i) => ({
                value: money(v),
                state: priceCellState(v, calc.adoptedPricePerHa),
                job:
                  r.value === job.during.weatherLossPct &&
                  calc.input.weatherMargin.margins[i] === jobMargin,
              })),
            }))}
          />
          <Grid
            name={t("gridMarketPrice")}
            help={t("gridMarketPriceHelp")}
            rowHead={t("rowArea")}
            colHead={t("colPriceHead")}
            cols={calc.input.marketPrice.pricesPerHa.map((p) => money(p))}
            rows={s.marketPrice.map((r) => ({
              key: String(r.value),
              head: `${formatNumber(r.value)}`,
              cells: r.cells.map((v, i) => ({
                value: `${formatNumber(v * 100, { min: 1, max: 1 })}%`,
                state: marginCellState(v, s.targetMarginPct),
                job:
                  r.value === job.before.areaHa &&
                  calc.input.marketPrice.pricesPerHa[i] === priceAxisValue(calc.adoptedPricePerHa),
              })),
            }))}
          />
        </div>
      ) : null}
    </div>
  );
}
