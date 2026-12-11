import type { CompanySettings } from "@/engine";

type Key = keyof CompanySettings;

/** As 6 seções da aba Parâmetros da planilha, com os campos de cada uma (a ordem é a da planilha). */
export const SETTINGS_SECTIONS = [
  {
    id: "fuelEnergy",
    groups: [{ id: null, fields: ["vehicleFuelPrice", "generatorFuelPrice", "gridEnergyPrice"] }],
  },
  {
    id: "people",
    groups: [
      {
        id: "helper",
        fields: ["helperFieldDailyRate", "helperTravelDailyRate", "helperChargesPct"],
      },
      { id: "pilot", fields: ["pilotSharePct", "pilotShareBase", "pilotFixedDailyRate"] },
      { id: "other", fields: ["officeHourlyRate", "mappingAnalystHourlyRate"] },
    ],
  },
  { id: "lodging", groups: [{ id: null, fields: ["lodgingPerPersonNight"] }] },
  { id: "capital", groups: [{ id: null, fields: ["capitalCostPct", "fieldDaysPerYear"] }] },
  {
    id: "fixedCosts",
    groups: [{ id: null, fields: ["monthlyFixedCosts", "billableFieldHoursPerMonth"] }],
  },
  {
    id: "pricing",
    groups: [
      {
        id: null,
        fields: [
          "taxPct",
          "badDebtPct",
          "paymentFeesPct",
          "paymentTermDays",
          "contingencyPct",
          "targetMarginPct",
        ],
      },
    ],
  },
] as const satisfies readonly {
  id: string;
  groups: readonly { id: string | null; fields: readonly Key[] }[];
}[];

export type SettingsSectionId = (typeof SETTINGS_SECTIONS)[number]["id"];
