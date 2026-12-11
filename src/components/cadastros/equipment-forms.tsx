"use client";

import { Trash2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import * as React from "react";
import { toast } from "sonner";
import {
  batteryFormSchema,
  droneFormSchema,
  generatorFormSchema,
  mappingDroneFormSchema,
  vehicleFormSchema,
  type BatteryForm,
  type DroneForm,
  type GeneratorForm,
  type MappingDroneForm,
  type VehicleForm,
} from "@/domain/cadastros/equipment";
import { buildEngineEquipment, type Flagged } from "@/domain/cadastros/equipment-rows";
import { findSprayPreset, MAPPING_PRESETS, presetDraft } from "@/domain/presets";
import { explainEquipment, type CompanySettings } from "@/engine";
import { formatMoney, formatNumber } from "@/lib/format";
import {
  removeItemAction,
  restoreItemAction,
  saveBatteryAction,
  saveDroneAction,
  saveSingleAction,
  setOptOutAction,
} from "@/server/actions/equipment";
import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { batteryLine, EquipmentConta, equipmentLines, explainDrone } from "./equipment-conta";
import { EquipmentForm, type SectionSpec } from "./equipment-form";
import { useFieldError } from "./field-bits";

// ───────────────────────── Drone de pulverização ─────────────────────────

const DRONE_SECTIONS = [
  {
    id: "purchase",
    fields: ["purchasePrice", "resalePct", "lifeHours", "lifeYears", "flightHoursPerYear"],
  },
  {
    id: "running",
    fields: ["maintenancePerHour", "consumablesPerHour", "insurancePerYear", "accidentReservePct"],
  },
  {
    id: "field",
    fields: ["tankL", "swathM", "speedKmh", "fieldEfficiencyPct", "groundTimeMin", "enduranceMin"],
  },
] as const satisfies readonly SectionSpec[];

const DRONE_LINKS = {
  purchasePrice: ["depreciation", "capital", "insuranceReserve"],
  resalePct: ["depreciation", "capital"],
  lifeHours: ["depreciation"],
  lifeYears: ["depreciation"],
  flightHoursPerYear: ["depreciation", "capital", "insuranceReserve"],
  maintenancePerHour: ["maintenance"],
  consumablesPerHour: ["consumables"],
  insurancePerYear: ["insuranceReserve"],
  accidentReservePct: ["insuranceReserve"],
} as const;

export function DroneEditor({
  drone,
  presetKey,
  kit,
  settings,
  canEdit,
}: {
  drone: Flagged<DroneForm>;
  presetKey: string | null;
  kit: BatteryForm;
  settings: CompanySettings;
  canEdit: boolean;
}) {
  const t = useTranslations("cadastros");
  const tc = useTranslations("cadastros.equipment.conta");
  const router = useRouter();
  const preset = findSprayPreset(presetKey);
  const confirmKeys = preset ? presetDraft(preset).confirmFields : [];

  const hints = (values: Record<string, unknown>): Record<string, string> => {
    if (!preset) return {};
    const { minM, maxM } = preset.swathM.value;
    const range =
      minM === null
        ? t("equipment.drone.swathMax", { max: formatNumber(maxM) })
        : t("equipment.drone.swathRange", { min: formatNumber(minM), max: formatNumber(maxM) });
    const swath = values.swathM;
    const above =
      typeof swath === "number" && swath > maxM
        ? ` ${t("equipment.drone.swathAbove", { max: formatNumber(maxM) })}`
        : "";
    return { swathM: `${range}${above}` };
  };

  return (
    <EquipmentForm
      idPrefix="drone"
      group="sprayDrone"
      schema={droneFormSchema}
      sections={DRONE_SECTIONS}
      withName
      initial={drone.values}
      flags={drone.flags}
      confirmKeys={confirmKeys}
      updatedAt={drone.updatedAt}
      canEdit={canEdit}
      links={DRONE_LINKS}
      hints={hints}
      accountLabel={t("form.viewAccount")}
      saveLabel={t("equipment.drone.save")}
      savedMessage={t("equipment.drone.saved")}
      save={(input) => saveDroneAction({ id: drone.id, ...input })}
      intro={
        drone.sourceNote ? <p className="mt-4 max-w-prose text-ink">{drone.sourceNote}</p> : null
      }
      conta={(values, ui) => {
        const x = explainDrone(values as DroneForm, kit, settings);
        const v = values as DroneForm;
        const lines = equipmentLines(tc, x, settings, {
          wear: {
            price: v.purchasePrice,
            resalePct: v.resalePct,
            life: v.lifeHours,
            lifeYears: v.lifeYears,
            perYear: v.flightHoursPerYear,
            unit: "hours",
          },
          insurancePerYear: v.insurancePerYear,
          accidentReservePct: v.accidentReservePct,
        });
        return {
          panel: (
            <EquipmentConta
              headingId={`drone-conta-${ui.sheet ? "sheet" : "side"}`}
              title={tc("droneTitle")}
              totalLabel={tc("droneTotal")}
              lines={lines}
              total={x.total}
              totalNote={tc("batteryPerCycle", { amount: formatMoney(x.battery.perCycle) })}
              note={tc("depreciationNote")}
              linked={ui.linked}
              stale={ui.stale}
            />
          ),
          summary: { label: tc("droneTitle"), value: formatMoney(x.total) },
        };
      }}
      footer={
        <div className="mt-10 flex flex-col gap-4 border-t border-line pt-6">
          <Link
            href={`/mais/equipamentos/baterias/${drone.id}`}
            className="inline-flex min-h-touch items-center font-bold text-brand-700 underline underline-offset-4 hover:text-brand-900"
          >
            {t("equipment.drone.kitLink")}
          </Link>
          {canEdit ? (
            <RemoveDrone id={drone.id} onRemoved={() => router.push("/mais/equipamentos/drones")} />
          ) : null}
        </div>
      }
    />
  );
}

/** Remover drone: texto em vermelho, longe do botão principal; remove "de mentirinha" e deixa desfazer por 10 s. */
function RemoveDrone({ id, onRemoved }: { id: string; onRemoved: () => void }) {
  const t = useTranslations("cadastros");
  const fieldError = useFieldError();
  const [open, setOpen] = React.useState(false);
  const [busy, setBusy] = React.useState(false);
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="quiet" className="-ml-4 self-start text-alert hover:bg-alert-soft">
          <Trash2 aria-hidden />
          {t("equipment.drone.remove")}
        </Button>
      </DialogTrigger>
      <DialogContent
        title={t("equipment.drone.removeTitle")}
        description={t("equipment.drone.removeBody")}
      >
        <div className="flex flex-col gap-3 sm:flex-row-reverse">
          <Button
            variant="danger"
            disabled={busy}
            onClick={async () => {
              setBusy(true);
              const res = await removeItemAction({ kind: "drone", id });
              setBusy(false);
              if (res.status !== "success") {
                toast.error(fieldError("generic"));
                return;
              }
              setOpen(false);
              toast(t("equipment.drone.removedToast"), {
                duration: 10_000,
                action: {
                  label: t("form.undo"),
                  onClick: () => {
                    void restoreItemAction({ kind: "drone", id }).then((r) => {
                      if (r.status !== "success") toast.error(fieldError(r.error));
                    });
                  },
                },
              });
              onRemoved();
            }}
          >
            {t("equipment.drone.removeConfirm")}
          </Button>
          <DialogClose asChild>
            <Button variant="primary">{t("form.leaveStay")}</Button>
          </DialogClose>
        </div>
      </DialogContent>
    </Dialog>
  );
}

// ───────────────────────── Kit de baterias ─────────────────────────

const BATTERY_SECTIONS = [
  {
    id: "purchase",
    fields: ["price", "count", "ratedCycles", "cycleUsePct", "lifeYears", "cyclesPerYear"],
  },
  {
    id: "charging",
    fields: [
      "energyKwh",
      "dischargePct",
      "chargerEfficiencyPct",
      "chargeTimeMin",
      "chargers",
      "chargerPowerKw",
    ],
  },
] as const satisfies readonly SectionSpec[];

const BATTERY_LINKS = {
  price: ["battery"],
  ratedCycles: ["battery"],
  cycleUsePct: ["battery"],
  lifeYears: ["battery"],
  cyclesPerYear: ["battery"],
} as const;

export function BatteryEditor({
  droneId,
  drone,
  kit,
  initial,
  flags,
  settings,
  canEdit,
}: {
  droneId: string;
  drone: DroneForm;
  /** `null` = o drone ainda não tem kit cadastrado: a primeira gravação cria. */
  kit: { id: string; updatedAt: string } | null;
  initial: BatteryForm;
  flags: string[];
  settings: CompanySettings;
  canEdit: boolean;
}) {
  const t = useTranslations("cadastros");
  const tc = useTranslations("cadastros.equipment.conta");
  const [kitId, setKitId] = React.useState(kit?.id ?? null);
  return (
    <EquipmentForm
      idPrefix="kit"
      group="battery"
      schema={batteryFormSchema}
      sections={BATTERY_SECTIONS}
      withName={false}
      initial={initial}
      flags={flags}
      updatedAt={kit?.updatedAt ?? null}
      canEdit={canEdit}
      links={BATTERY_LINKS}
      accountLabel={t("form.viewAccount")}
      saveLabel={t("equipment.batteries.save")}
      savedMessage={t("equipment.batteries.saved")}
      onSaved={(saved) => setKitId(saved.id)}
      save={(input) => saveBatteryAction({ droneId, id: kitId, ...input })}
      conta={(values, ui) => {
        const b = values as BatteryForm;
        const x = explainDrone(drone, b, settings).battery;
        return {
          panel: (
            <EquipmentConta
              headingId={`kit-conta-${ui.sheet ? "sheet" : "side"}`}
              title={tc("batteryTitle")}
              totalLabel={tc("batteryTotal")}
              lines={[batteryLine(tc, b, x)]}
              total={x.perCycle}
              note={tc("batteryNote")}
              linked={ui.linked}
              stale={ui.stale}
            />
          ),
          summary: { label: tc("viewShortBattery"), value: formatMoney(x.perCycle) },
        };
      }}
    />
  );
}

// ───────────────────────── Gerador, veículo e drone de mapeamento ─────────────────────────

const GENERATOR_SECTIONS = [
  {
    id: "purchase",
    fields: ["purchasePrice", "resalePct", "lifeHours", "lifeYears", "hoursPerYear"],
  },
  { id: "use", fields: ["fuelLPerHour", "maintenancePerHour", "powerKw", "runningTimePct"] },
] as const satisfies readonly SectionSpec[];
const GENERATOR_LINKS = {
  purchasePrice: ["depreciation", "capital"],
  resalePct: ["depreciation", "capital"],
  lifeHours: ["depreciation"],
  lifeYears: ["depreciation"],
  hoursPerYear: ["depreciation", "capital"],
  fuelLPerHour: ["fuel"],
  maintenancePerHour: ["maintenance"],
} as const;

const VEHICLE_SECTIONS = [
  { id: "purchase", fields: ["purchasePrice", "resalePct", "lifeKm", "lifeYears", "kmPerYear"] },
  { id: "use", fields: ["kmPerL", "maintenancePerKm", "insurancePerYear", "averageSpeedKmh"] },
] as const satisfies readonly SectionSpec[];
const VEHICLE_LINKS = {
  purchasePrice: ["depreciation", "capital"],
  resalePct: ["depreciation", "capital"],
  lifeKm: ["depreciation"],
  lifeYears: ["depreciation"],
  kmPerYear: ["depreciation", "capital", "insurance"],
  kmPerL: ["fuel"],
  maintenancePerKm: ["maintenance"],
  insurancePerYear: ["insurance"],
} as const;

const MAPPING_SECTIONS = [
  {
    id: "purchase",
    fields: ["purchasePrice", "resalePct", "lifeHours", "lifeYears", "flightHoursPerYear"],
  },
  {
    id: "use",
    fields: [
      "maintenancePerHour",
      "insurancePerYear",
      "batteryPrice",
      "batteryCycles",
      "minutesPerBattery",
      "haPerHour",
    ],
  },
] as const satisfies readonly SectionSpec[];
const MAPPING_LINKS = {
  purchasePrice: ["depreciation", "capital"],
  resalePct: ["depreciation", "capital"],
  lifeHours: ["depreciation"],
  lifeYears: ["depreciation"],
  flightHoursPerYear: ["depreciation", "capital", "insurance"],
  maintenancePerHour: ["maintenance"],
  insurancePerYear: ["insurance"],
  batteryPrice: ["batteries"],
  batteryCycles: ["batteries"],
  minutesPerBattery: ["batteries"],
} as const;

export type SingleKind = "generator" | "vehicle" | "mapping";
type SingleValues = GeneratorForm | VehicleForm | MappingDroneForm;

/** Gerador, veículo e drone de mapeamento: um por empresa; a primeira gravação cria. */
export function SingleEditor({
  kind,
  record,
  initial,
  flags,
  settings,
  canEdit,
}: {
  kind: SingleKind;
  record: { id: string; updatedAt: string } | null;
  initial: SingleValues;
  flags: string[];
  settings: CompanySettings;
  canEdit: boolean;
}) {
  const t = useTranslations("cadastros");
  const tc = useTranslations("cadastros.equipment.conta");
  const [rowId, setRowId] = React.useState(record?.id ?? null);

  const cfg = {
    generator: {
      group: "generator" as const,
      schema: generatorFormSchema,
      sections: GENERATOR_SECTIONS,
      links: GENERATOR_LINKS,
      title: tc("generatorTitle"),
      totalLabel: tc("generatorTotal"),
      short: tc("viewShortGenerator"),
    },
    vehicle: {
      group: "vehicle" as const,
      schema: vehicleFormSchema,
      sections: VEHICLE_SECTIONS,
      links: VEHICLE_LINKS,
      title: tc("vehicleTitle"),
      totalLabel: tc("vehicleTotal"),
      short: tc("viewShortVehicle"),
    },
    mapping: {
      group: "mappingDrone" as const,
      schema: mappingDroneFormSchema,
      sections: MAPPING_SECTIONS,
      links: MAPPING_LINKS,
      title: tc("mappingTitle"),
      totalLabel: tc("mappingTotal"),
      short: tc("viewShort"),
    },
  }[kind];

  const maxFlightMin = (name: unknown) =>
    MAPPING_PRESETS.find((p) => p.name === name)?.maxFlightMin.value;

  return (
    <EquipmentForm
      key={kind}
      idPrefix={kind}
      group={cfg.group}
      schema={cfg.schema}
      sections={cfg.sections}
      withName
      initial={initial as Record<string, unknown>}
      flags={flags}
      updatedAt={record?.updatedAt ?? null}
      canEdit={canEdit}
      links={cfg.links}
      accountLabel={t("form.viewAccount")}
      saveLabel={t("equipment.single.save")}
      savedMessage={t("equipment.single.saved")}
      onSaved={(saved) => setRowId(saved.id)}
      save={(input) => saveSingleAction({ kind, id: rowId, ...input })}
      hints={(values): Record<string, string> => {
        const max = kind === "mapping" ? maxFlightMin(values.name) : undefined;
        return max ? { minutesPerBattery: t("equipment.single.presetHint", { max }) } : {};
      }}
      intro={kind === "mapping" ? <MappingPresets /> : null}
      conta={(values, ui) => {
        const equipment = buildEngineEquipment({
          drones: [],
          generator: kind === "generator" ? (values as GeneratorForm) : null,
          vehicle: kind === "vehicle" ? (values as VehicleForm) : null,
          mapping: kind === "mapping" ? (values as MappingDroneForm) : null,
          ppe: [],
          support: [],
        });
        const explained = explainEquipment(equipment, settings);
        const x =
          kind === "generator"
            ? explained.generator
            : kind === "vehicle"
              ? explained.vehicle
              : explained.mappingDrone;
        const v = values as Record<string, number>;
        const lines =
          kind === "generator"
            ? equipmentLines(tc, x, settings, {
                wear: {
                  price: v.purchasePrice,
                  resalePct: v.resalePct,
                  life: v.lifeHours,
                  lifeYears: v.lifeYears,
                  perYear: v.hoursPerYear,
                  unit: "hours",
                },
                fuel: { kind: "generator", litersPerHour: v.fuelLPerHour },
              })
            : kind === "vehicle"
              ? equipmentLines(tc, x, settings, {
                  wear: {
                    price: v.purchasePrice,
                    resalePct: v.resalePct,
                    life: v.lifeKm,
                    lifeYears: v.lifeYears,
                    perYear: v.kmPerYear,
                    unit: "km",
                  },
                  insurancePerYear: v.insurancePerYear,
                  fuel: { kind: "vehicle", kmPerL: v.kmPerL },
                })
              : equipmentLines(tc, x, settings, {
                  wear: {
                    price: v.purchasePrice,
                    resalePct: v.resalePct,
                    life: v.lifeHours,
                    lifeYears: v.lifeYears,
                    perYear: v.flightHoursPerYear,
                    unit: "hours",
                  },
                  insurancePerYear: v.insurancePerYear,
                  mapping: {
                    batteryPrice: v.batteryPrice,
                    batteryCycles: v.batteryCycles,
                    minutesPerBattery: v.minutesPerBattery,
                  },
                });
        return {
          panel: (
            <EquipmentConta
              headingId={`${kind}-conta-${ui.sheet ? "sheet" : "side"}`}
              title={cfg.title}
              totalLabel={cfg.totalLabel}
              lines={lines}
              total={x.total}
              note={tc("depreciationNote")}
              linked={ui.linked}
              stale={ui.stale}
            />
          ),
          summary: { label: cfg.short, value: formatMoney(x.total) },
        };
      }}
    />
  );
}

/** Avisa quais modelos de mapeamento têm dados do fabricante (o nome igual mostra a referência de tempo de voo). */
function MappingPresets() {
  const t = useTranslations("cadastros.equipment.single");
  return (
    <section className="mt-4 max-w-prose">
      <h2 className="text-lg">{t("presetsTitle")}</h2>
      <p className="text-ink">
        {t("presetsBody", { names: MAPPING_PRESETS.map((p) => p.name).join(", ") })}
      </p>
    </section>
  );
}

/** "Não tenho": a empresa não usa a peça e o serviço não soma esse custo. */
export function OptOutBar({
  kind,
  optedOut,
  canEdit,
}: {
  kind: "generator" | "mapping";
  optedOut: boolean;
  canEdit: boolean;
}) {
  const t = useTranslations("cadastros.equipment.single");
  const fieldError = useFieldError();
  const router = useRouter();
  const [busy, setBusy] = React.useState(false);
  async function set(value: boolean) {
    setBusy(true);
    const res = await setOptOutAction({ kind, value });
    setBusy(false);
    if (res.status !== "success") {
      toast.error(fieldError(res.error));
      return;
    }
    router.refresh();
  }
  if (optedOut) {
    return (
      <div className="mt-6 rounded-app border-2 border-line-strong p-4">
        <h2 className="text-lg">{t(`optedOutTitle.${kind}`)}</h2>
        <p className="mt-1 max-w-prose text-ink">{t("optedOutBody")}</p>
        {canEdit ? (
          <Button className="mt-3" disabled={busy} onClick={() => void set(false)}>
            {t("optedOutUndo")}
          </Button>
        ) : null}
      </div>
    );
  }
  if (!canEdit) return null;
  return (
    <div className="mt-8 flex flex-col items-start gap-1 border-t border-line pt-6">
      <Button variant="secondary" disabled={busy} onClick={() => void set(true)}>
        {t(`optOut.${kind}`)}
      </Button>
      <p className="text-sm text-ink">{t("optOutHelp")}</p>
    </div>
  );
}
