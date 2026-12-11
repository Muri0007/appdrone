/**
 * "Por que este valor?" (T3.10, decisão 6 do F3-PLANO): a receita de cada linha de custo, em dados estruturados.
 *
 * Cada linha é a soma de parcelas; cada parcela é o produto de fatores (valor + unidade + o que é), dividido por
 * `divisor` quando a planilha divide (por 100 ha, por 1.000 L). O texto em português fica no catálogo
 * `messages/pt-BR.json` (`calcExplain`, `calcUnits`). Só roda quando pedido, então não pesa no cálculo.
 * Um teste confere em todos os casos de ouro que as parcelas refazem o total de cada linha.
 */
import type { JobResult } from "@/engine";
import { sum } from "@/engine/math";
import {
  AFTER_ITEMS,
  BEFORE_ITEMS,
  type CostCategory,
  type CostDriver,
  type CostLine,
  DURING_ITEMS,
} from "@/engine/stages";
import type { CompanySettings, Equipment, JobInput, PurchaseCategory } from "@/engine/types";

/** O que cada fator é. O nome curto de cada um fica em `calcExplain.terms`. */
export const EXPLAIN_TERMS = [
  "areaHa",
  "fieldDays",
  "fieldHours",
  "teamSize",
  "pilots",
  "helpers",
  "inFarmKmPerDay",
  "roadKm",
  "roundTrips",
  "roundTripCost",
  "vehicleFuelPerKm",
  "vehicleMaintenancePerKm",
  "vehicleOwnershipPerKm",
  "tollsPerTrip",
  "lodgingPerPersonNight",
  "helperFieldDailyRate",
  "helperTravelDays",
  "helperTravelDailyRate",
  "helperCharges",
  "pilotFixedDailyRate",
  "planningHours",
  "officeHourlyRate",
  "visitHoursOnSite",
  "visitPeople",
  "permitsFees",
  "agronomistFee",
  "extraInsurance",
  "mappingFlightHours",
  "mappingCostPerFlightHour",
  "mappingProcessingHoursPer100Ha",
  "mappingAnalystHourlyRate",
  "mappingDeliveryHours",
  "mappingSoftwareLicense",
  "sprayVolumeL",
  "sprayWaterCostPerM3",
  "productDosePerHa",
  "productUnitPrice",
  "purchaseQuantity",
  "purchaseUnitPrice",
  "droneFlightHours",
  "droneDepreciationPerHour",
  "droneCapitalPerHour",
  "droneMaintenancePerHour",
  "droneInsuranceReservePerHour",
  "droneSorties",
  "batteryCostPerCycle",
  "gridEnergyKwh",
  "gridEnergyPrice",
  "generatorDieselL",
  "generatorFuelPrice",
  "generatorHours",
  "generatorDepreciationPerHour",
  "generatorCapitalPerHour",
  "generatorMaintenancePerHour",
  "ppeDailyCostPerPerson",
  "ppePurchaseCostPerPerson",
  "supportDailyCost",
  "ppeWashingPerDay",
  "packagesPer100Ha",
  "packageReturnCost",
  "leftoverDisposalCost",
  "reportHours",
  "monitoringFlightHours",
  "monitoredAreaHa",
  "monitoringProcessingHoursPer100Ha",
  "monitoringDeliveryHours",
  "monitoringSoftwareLicense",
  "fixedCostPerFieldHour",
] as const;
export type ExplainTerm = (typeof EXPLAIN_TERMS)[number];

/**
 * Unidade de cada fator; o texto fica em `calcUnits`. `typed`, `typedPerHa` e `brlPerTyped` usam a unidade que a
 * pessoa digitou no produto ou na compra (`ExplainFactor.typedUnit`). `multiplier` não tem unidade (ex.: 1 + encargos).
 */
export const EXPLAIN_UNITS = [
  "brl",
  "brlPerKm",
  "brlPerDay",
  "brlPerHour",
  "brlPerFlightHour",
  "brlPerKwh",
  "brlPerLiter",
  "brlPerCubicMeter",
  "brlPerPersonNight",
  "brlPerPersonDay",
  "brlPerPerson",
  "brlPerTrip",
  "brlPerCycle",
  "brlPerUnit",
  "brlPerTyped",
  "ha",
  "days",
  "hours",
  "hoursPer100Ha",
  "people",
  "trips",
  "km",
  "kmPerDay",
  "liters",
  "kwh",
  "cycles",
  "unitsPer100Ha",
  "typed",
  "typedPerHa",
  "multiplier",
] as const;
export type ExplainUnit = (typeof EXPLAIN_UNITS)[number];

/** Opção do serviço que zera a linha. O texto fica em `calcExplain.off`. */
export const EXPLAIN_OFF = [
  "noTechnicalVisit",
  "noMapping",
  "noMonitoring",
  "returnsDaily",
  "productsNotSupplied",
  "ppeBoughtForJob",
  "ppeByDepreciation",
] as const;
export type ExplainOff = (typeof EXPLAIN_OFF)[number];

export interface ExplainFactor {
  term: ExplainTerm;
  value: number;
  unit: ExplainUnit;
  /** Unidade digitada no produto ou na compra, para `typed`, `typedPerHa` e `brlPerTyped`. */
  typedUnit?: string;
}

/** A parcela de um drone, produto ou item de compra aponta para ele (índice na lista da entrada). */
export interface ExplainRef {
  kind: "drone" | "product" | "purchase";
  index: number;
}

export interface ExplainPart {
  driver: CostDriver;
  factors: ExplainFactor[];
  /** A planilha divide o produto por este número (100 para "por 100 ha", 1.000 para litros → m³). */
  divisor: number;
  /** Produto dos fatores ÷ divisor, R$ */
  value: number;
  ref?: ExplainRef;
}

export type CostStage = "before" | "during" | "after";

export interface CostExplanation {
  stage: CostStage;
  item: string;
  category: CostCategory;
  /** Total da linha calculado pelo motor, R$ */
  total: number;
  /** Soma das parcelas = `total`. Vazio quando a linha está desligada (`off`). */
  parts: ExplainPart[];
  off?: ExplainOff;
}

const f = (
  term: ExplainTerm,
  value: number,
  unit: ExplainUnit,
  typedUnit?: string,
): ExplainFactor =>
  typedUnit === undefined ? { term, value, unit } : { term, value, unit, typedUnit };

function part(
  driver: CostDriver,
  factors: ExplainFactor[],
  divisor = 1,
  ref?: ExplainRef,
): ExplainPart {
  const value = factors.reduce((acc, x) => acc * x.value, 1) / divisor;
  return ref ? { driver, factors, divisor, value, ref } : { driver, factors, divisor, value };
}

type Recipe = ExplainPart[] | { off: ExplainOff };

/** A receita de cada linha de custo das três etapas, na ordem da planilha (1-ANTES, 2-DURANTE, 3-APÓS). */
export function explainCosts(
  job: JobInput,
  settings: CompanySettings,
  equipment: Equipment,
  result: JobResult,
): CostExplanation[] {
  const { before: b, after: a } = job;
  const s = settings;
  const { productivity: p, stages: st, equipment: costs } = result;
  const t = st.travel;
  const v = costs.vehicle;
  const days = f("fieldDays", p.fieldDays, "days");
  const team = f("teamSize", t.teamSize, "people");
  const area = f("areaHa", b.areaHa, "ha");
  const office = f("officeHourlyRate", s.officeHourlyRate, "brlPerHour");
  const analyst = f("mappingAnalystHourlyRate", s.mappingAnalystHourlyRate, "brlPerHour");
  const mappingRate = f(
    "mappingCostPerFlightHour",
    costs.mappingDrone.costPerFlightHour,
    "brlPerFlightHour",
  );
  const vehicle = (term: ExplainTerm, perKm: number): ExplainPart[] => [
    part("perFieldDay", [
      f("inFarmKmPerDay", b.inFarmKmPerDay, "kmPerDay"),
      days,
      f(term, perKm, "brlPerKm"),
    ]),
    part("perKm", [f("roadKm", t.roadKm, "km"), f(term, perKm, "brlPerKm")]),
  ];
  const purchases = (category: PurchaseCategory): ExplainPart[] =>
    job.purchases.flatMap((x, index) => {
      if (!x.include || x.category !== category) return [];
      const base = [
        f("purchaseQuantity", x.quantity, "typed", x.unit),
        f("purchaseUnitPrice", x.unitPrice, "brlPerTyped", x.unit),
      ];
      const ref: ExplainRef = { kind: "purchase", index };
      if (x.basis === "per_job") return [part("fixed", base, 1, ref)];
      const perDay = x.basis === "per_person_day" ? [team, days] : [days];
      return [part("perFieldDay", [...base, ...perDay], 1, ref)];
    });
  const drones = (rate: (i: number) => ExplainFactor, usesSorties = false): ExplainPart[] =>
    p.drones.flatMap((d, index) =>
      d.inUse
        ? [
            part(
              "perHa",
              [
                usesSorties
                  ? f("droneSorties", d.sorties, "cycles")
                  : f("droneFlightHours", d.flightHours, "hours"),
                rate(index),
              ],
              1,
              { kind: "drone", index },
            ),
          ]
        : [],
    );
  const generatorHours = f("generatorHours", p.generatorHours, "hours");

  const before: Record<(typeof BEFORE_ITEMS)[number], Recipe> = {
    vehicle_fuel: vehicle("vehicleFuelPerKm", v.fuelPerKm),
    vehicle_maintenance: vehicle("vehicleMaintenancePerKm", equipment.vehicle.maintenancePerKm),
    vehicle_ownership: vehicle("vehicleOwnershipPerKm", v.ownershipPerKm),
    tolls: [
      part("perTrip", [
        f("roundTrips", t.roundTrips, "trips"),
        f("tollsPerTrip", b.tollsPerTrip, "brlPerTrip"),
      ]),
    ],
    lodging: b.returnsDaily
      ? { off: "returnsDaily" }
      : [
          part("perFieldDay", [
            days,
            team,
            f("lodgingPerPersonNight", s.lodgingPerPersonNight, "brlPerPersonNight"),
          ]),
        ],
    helpers_field_days: [
      part("perFieldDay", [
        f("helpers", b.helpers, "people"),
        days,
        f("helperFieldDailyRate", s.helperFieldDailyRate, "brlPerDay"),
        f("helperCharges", 1 + s.helperChargesPct, "multiplier"),
      ]),
    ],
    helpers_travel_days: b.returnsDaily
      ? { off: "returnsDaily" }
      : [
          part("fixed", [
            f("helpers", b.helpers, "people"),
            f("helperTravelDays", t.paidHelperTravelDays, "days"),
            f("helperTravelDailyRate", s.helperTravelDailyRate, "brlPerDay"),
            f("helperCharges", 1 + s.helperChargesPct, "multiplier"),
          ]),
        ],
    pilots_fixed_daily: [
      part("perFieldDay", [
        f("pilots", b.pilots, "people"),
        days,
        f("pilotFixedDailyRate", s.pilotFixedDailyRate, "brlPerDay"),
      ]),
    ],
    planning: [part("fixed", [f("planningHours", b.planningHours, "hours"), office])],
    visit_trip: b.technicalVisit
      ? [part("extraTrips", [f("roundTripCost", t.roundTripCost, "brl")])]
      : { off: "noTechnicalVisit" },
    visit_hours: b.technicalVisit
      ? [
          part("fixed", [
            f("visitHoursOnSite", b.visitHoursOnSite, "hours"),
            f("visitPeople", b.visitPeople, "people"),
            office,
          ]),
        ]
      : { off: "noTechnicalVisit" },
    permits_fees: [part("fixed", [f("permitsFees", b.permitsFees, "brl")])],
    agronomist: [part("fixed", [f("agronomistFee", b.agronomistFee, "brl")])],
    extra_insurance: [part("fixed", [f("extraInsurance", b.extraInsurance, "brl")])],
    mapping_flight: b.mapping
      ? [part("perHa", [f("mappingFlightHours", p.mappingFlightHours, "hours"), mappingRate])]
      : { off: "noMapping" },
    mapping_processing: b.mapping
      ? [
          part(
            "perHa",
            [
              area,
              f(
                "mappingProcessingHoursPer100Ha",
                b.mappingProcessingHoursPer100Ha,
                "hoursPer100Ha",
              ),
              analyst,
            ],
            100,
          ),
        ]
      : { off: "noMapping" },
    mapping_delivery: b.mapping
      ? [
          part("fixed", [f("mappingDeliveryHours", b.mappingDeliveryHours, "hours"), analyst]),
          part("fixed", [f("mappingSoftwareLicense", b.mappingSoftwareLicense, "brl")]),
        ]
      : { off: "noMapping" },
    spray_water: [
      part(
        "perHa",
        [
          f("sprayVolumeL", st.sprayVolumeL, "liters"),
          f("sprayWaterCostPerM3", b.sprayWaterCostPerM3, "brlPerCubicMeter"),
        ],
        1000,
      ),
    ],
    products: b.suppliesProducts
      ? b.products.flatMap((x, index) =>
          x.name === "" && x.dosePerHa * x.unitPrice === 0
            ? []
            : [
                part(
                  "perHa",
                  [
                    area,
                    f("productDosePerHa", x.dosePerHa, "typedPerHa", x.unit),
                    f("productUnitPrice", x.unitPrice, "brlPerTyped", x.unit),
                  ],
                  1,
                  { kind: "product", index },
                ),
              ],
        )
      : { off: "productsNotSupplied" },
    purchases_team_food: purchases("team_food"),
    purchases_farm_supplies: purchases("farm_supplies"),
    purchases_drone_cleaning: purchases("drone_cleaning"),
  };

  const g = costs.generator;
  const during: Record<(typeof DURING_ITEMS)[number], Recipe> = {
    drone_depreciation: drones((i) =>
      f("droneDepreciationPerHour", costs.sprayDrones[i]!.depreciationPerHour, "brlPerFlightHour"),
    ),
    drone_capital: drones((i) =>
      f("droneCapitalPerHour", costs.sprayDrones[i]!.capitalPerHour, "brlPerFlightHour"),
    ),
    drone_maintenance: drones((i) => {
      const d = equipment.sprayDrones[i]!;
      return f(
        "droneMaintenancePerHour",
        d.maintenancePerHour + d.consumablesPerHour,
        "brlPerFlightHour",
      );
    }),
    drone_insurance_reserve: drones((i) =>
      f(
        "droneInsuranceReservePerHour",
        costs.sprayDrones[i]!.insuranceReservePerHour,
        "brlPerFlightHour",
      ),
    ),
    battery_wear: drones(
      (i) => f("batteryCostPerCycle", costs.sprayDrones[i]!.batteryCostPerCycle, "brlPerCycle"),
      true,
    ),
    grid_energy: [
      part("perHa", [
        f("gridEnergyKwh", p.gridEnergyKwh, "kwh"),
        f("gridEnergyPrice", s.gridEnergyPrice, "brlPerKwh"),
      ]),
    ],
    generator_fuel: [
      part("perFieldHour", [
        f("generatorDieselL", p.generatorDieselL, "liters"),
        f("generatorFuelPrice", s.generatorFuelPrice, "brlPerLiter"),
      ]),
    ],
    generator_ownership: [
      part("perFieldHour", [
        generatorHours,
        f("generatorDepreciationPerHour", g.depreciationPerHour, "brlPerHour"),
      ]),
      part("perFieldHour", [
        generatorHours,
        f("generatorCapitalPerHour", g.capitalPerHour, "brlPerHour"),
      ]),
    ],
    generator_maintenance: [
      part("perFieldHour", [
        generatorHours,
        f("generatorMaintenancePerHour", equipment.generator.maintenancePerHour, "brlPerHour"),
      ]),
    ],
    ppe_depreciation:
      b.ppeMode === "depreciation"
        ? [
            part("perFieldDay", [
              days,
              team,
              f("ppeDailyCostPerPerson", costs.ppeDailyCostPerPerson, "brlPerPersonDay"),
            ]),
          ]
        : { off: "ppeBoughtForJob" },
    ppe_purchase:
      b.ppeMode === "purchase"
        ? [
            part("fixed", [
              team,
              f("ppePurchaseCostPerPerson", costs.ppePurchaseCostPerPerson, "brlPerPerson"),
            ]),
          ]
        : { off: "ppeByDepreciation" },
    support_equipment: [
      part("perFieldDay", [days, f("supportDailyCost", costs.supportDailyCost, "brlPerDay")]),
    ],
  };

  const after: Record<(typeof AFTER_ITEMS)[number], Recipe> = {
    ppe_washing: [
      part("perFieldDay", [days, f("ppeWashingPerDay", a.ppeWashingPerDay, "brlPerDay")]),
    ],
    package_return: [
      part(
        "perHa",
        [
          area,
          f("packagesPer100Ha", a.packagesPer100Ha, "unitsPer100Ha"),
          f("packageReturnCost", a.packageReturnCost, "brlPerUnit"),
        ],
        100,
      ),
    ],
    leftover_disposal: [part("fixed", [f("leftoverDisposalCost", a.leftoverDisposalCost, "brl")])],
    report: [part("fixed", [f("reportHours", a.reportHours, "hours"), office])],
    monitoring_flight: a.monitoring
      ? [
          part("perHa", [
            f("monitoringFlightHours", st.monitoringFlightHours, "hours"),
            mappingRate,
          ]),
        ]
      : { off: "noMonitoring" },
    monitoring_processing: a.monitoring
      ? [
          part(
            "perHa",
            [
              f("monitoredAreaHa", st.monitoredAreaHa, "ha"),
              f(
                "monitoringProcessingHoursPer100Ha",
                a.monitoringProcessingHoursPer100Ha,
                "hoursPer100Ha",
              ),
              analyst,
            ],
            100,
          ),
        ]
      : { off: "noMonitoring" },
    monitoring_delivery: a.monitoring
      ? [
          part("fixed", [
            f("monitoringDeliveryHours", a.monitoringDeliveryHours, "hours"),
            analyst,
          ]),
          part("fixed", [f("monitoringSoftwareLicense", a.monitoringSoftwareLicense, "brl")]),
        ]
      : { off: "noMonitoring" },
    monitoring_trip: a.monitoring
      ? [part("extraTrips", [f("roundTripCost", t.roundTripCost, "brl")])]
      : { off: "noMonitoring" },
    fixed_costs: [
      part("perFieldHour", [
        f("fixedCostPerFieldHour", result.settings.fixedCostPerFieldHour, "brlPerHour"),
        f("fieldHours", p.fieldHours, "hours"),
      ]),
    ],
  };

  const explainStage = <Item extends string>(
    stage: CostStage,
    lines: CostLine<Item>[],
    recipes: Record<Item, Recipe>,
  ): CostExplanation[] =>
    lines.map((l) => {
      const r = recipes[l.item];
      const base = { stage, item: l.item, category: l.category, total: l.total };
      return Array.isArray(r) ? { ...base, parts: r } : { ...base, parts: [], off: r.off };
    });
  return [
    ...explainStage("before", st.before.lines, before),
    ...explainStage("during", st.during.lines, during),
    ...explainStage("after", st.after.lines, after),
  ];
}

/** Soma das parcelas de uma linha (para conferir com `total`). */
export const explainedTotal = (e: CostExplanation) => sum(e.parts.map((x) => x.value));
