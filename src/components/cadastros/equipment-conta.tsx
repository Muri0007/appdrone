"use client";

import { useTranslations } from "next-intl";
import type { BatteryForm, DroneForm } from "@/domain/cadastros/equipment";
import { buildEngineEquipment } from "@/domain/cadastros/equipment-rows";
import type {
  BatteryExplanation,
  CompanySettings,
  EquipmentExplanation,
  EquipmentLine,
} from "@/engine";
import { explainEquipment } from "@/engine";
import { formatMoney, formatNumber, formatPercent } from "@/lib/format";
import { Conta, type ContaLine } from "./conta";

type Tc = ReturnType<typeof useTranslations<"cadastros.equipment.conta">>;
type Unit = "hours" | "km";
const money = (v: number) => formatNumber(v, { min: 2, max: 2 });
const n = (v: number) => formatNumber(v);

type Wear = {
  price: number;
  resalePct: number;
  life: number;
  lifeYears: number;
  perYear: number;
  unit: Unit;
};

/** Linhas da conta com a fórmula escrita em números (sem cálculo: só os valores do motor e os números digitados). */
export function equipmentLines(
  tc: Tc,
  explanation: EquipmentExplanation,
  settings: CompanySettings,
  detail: {
    wear: Wear;
    insurancePerYear?: number;
    accidentReservePct?: number;
    fuel?: { kind: "generator"; litersPerHour: number } | { kind: "vehicle"; kmPerL: number };
    mapping?: { batteryPrice: number; batteryCycles: number; minutesPerBattery: number };
  },
): ContaLine[] {
  const { wear } = detail;
  const kind = wear.unit === "hours" ? "Hours" : "Km";
  const formula = (line: EquipmentLine): string | undefined => {
    switch (line.id) {
      case "depreciation":
        return tc(
          `formulas.depreciation${line.basis === "use" ? "Use" : "Time"}${kind}` as "formulas.depreciationUseHours",
          {
            price: money(wear.price),
            resale: formatPercent(wear.resalePct),
            life: n(wear.life),
            years: n(wear.lifeYears),
            perYear: n(wear.perYear),
          },
        );
      case "capital":
        return tc(`formulas.capital${kind}` as "formulas.capitalHours", {
          base: money(line.base ?? 0),
          pct: formatPercent(settings.capitalCostPct),
          perYear: n(wear.perYear),
        });
      case "insuranceReserve":
        return tc("formulas.insuranceReserve", {
          insurance: money(detail.insurancePerYear ?? 0),
          reserve: formatPercent(detail.accidentReservePct ?? 0),
          price: money(wear.price),
          perYear: n(wear.perYear),
        });
      case "insurance":
        return tc(`formulas.insurance${kind}` as "formulas.insuranceHours", {
          insurance: money(detail.insurancePerYear ?? 0),
          perYear: n(wear.perYear),
        });
      case "fuel":
        return detail.fuel?.kind === "generator"
          ? tc("formulas.fuelGenerator", {
              liters: n(detail.fuel.litersPerHour),
              price: money(settings.generatorFuelPrice),
            })
          : detail.fuel?.kind === "vehicle"
            ? tc("formulas.fuelVehicle", {
                price: money(settings.vehicleFuelPrice),
                kmPerL: n(detail.fuel.kmPerL),
              })
            : undefined;
      case "batteries":
        return detail.mapping
          ? tc("formulas.batteries", {
              price: money(detail.mapping.batteryPrice),
              cycles: n(detail.mapping.batteryCycles),
              min: n(detail.mapping.minutesPerBattery),
            })
          : undefined;
      default:
        return undefined;
    }
  };
  return explanation.lines.map((line, i) => ({
    id: line.id,
    label: tc(`lines.${line.id}`),
    formula: formula(line),
    value: formatMoney(line.value),
    sign: i === 0 ? undefined : "+",
  }));
}

/** O painel da conta de um equipamento. */
export function EquipmentConta({
  headingId,
  title,
  totalLabel,
  lines,
  total,
  note,
  totalNote,
  linked,
  stale,
}: {
  headingId: string;
  title: string;
  totalLabel: string;
  lines: ContaLine[];
  total: number;
  note?: string;
  totalNote?: string;
  linked: string[];
  stale: boolean;
}) {
  const t = useTranslations("cadastros.form");
  return (
    <Conta
      headingId={headingId}
      title={title}
      lines={lines}
      totalLabel={totalLabel}
      total={formatMoney(total)}
      totalNote={totalNote}
      note={note}
      linked={linked}
      stale={stale}
      staleNote={t("staleNote")}
    />
  );
}

/** Explicação do drone e do kit com os valores digitados (o resto do equipamento não entra na conta do drone). */
export function explainDrone(drone: DroneForm, kit: BatteryForm, settings: CompanySettings) {
  const equipment = buildEngineEquipment({
    drones: [{ id: "live", values: drone, battery: kit }],
    generator: null,
    vehicle: null,
    mapping: null,
    ppe: [],
    support: [],
  });
  return explainEquipment(equipment, settings).sprayDrones[0];
}

/** Linha única da conta do kit de baterias: R$ por ciclo e qual limite valeu. */
export function batteryLine(tc: Tc, battery: BatteryForm, e: BatteryExplanation): ContaLine {
  const calendar = e.basis === "calendar";
  return {
    id: "battery",
    label: tc("batteryTitle"),
    formula: calendar
      ? tc("formulas.batteryCalendar", {
          price: money(battery.price),
          cycles: n(e.calendarLimit),
          years: n(battery.lifeYears),
          perYear: n(battery.cyclesPerYear),
        })
      : tc("formulas.batteryCycles", {
          price: money(battery.price),
          cycles: n(e.cycleLimit),
          rated: n(battery.ratedCycles),
          use: formatPercent(battery.cycleUsePct),
        }),
    value: formatMoney(e.perCycle),
  };
}
