/**
 * Entradas do motor de cálculo (F3). Cada campo corresponde a uma célula amarela da planilha; o mapa completo
 * campo → célula está em `docs/MOTOR.md`.
 *
 * Convenções:
 * - Percentuais são **frações**: 0,25 = 25%.
 * - Dinheiro em R$, sem arredondamento (arredondar só na apresentação, CLAUDE.md §5).
 * - Os limites (mínimo, máximo, obrigatório) são conferidos pelos schemas Zod em `src/domain/calc`, não aqui.
 */

/** Sobre o que a porcentagem do piloto é calculada (Parâmetros!B16). */
export type PilotShareBase = "gross_revenue" | "net_revenue" | "profit";

/** Como contar os EPIs (1-ANTES!B50): rateio pela vida útil ou compra neste serviço. */
export type PpeMode = "depreciation" | "purchase";

/** Categoria de um item da lista de compras (Compras, coluna B). */
export type PurchaseCategory = "team_food" | "farm_supplies" | "drone_cleaning";

/** Base de cálculo de um item da lista de compras (Compras, coluna C). */
export type PurchaseBasis = "per_person_day" | "per_day" | "per_job";

/** Categoria de um imprevisto (Imprevistos, coluna C). */
export type ExtraCategory =
  | "water_food"
  | "fuel"
  | "repairs"
  | "materials"
  | "extra_labor"
  | "tolls_freight_lodging"
  | "other";

/** Etapa em que o imprevisto aconteceu (Imprevistos, coluna E). */
export type JobStage = "before" | "during" | "after";

// ------------------------------------------------------------------ Parâmetros
export interface MonthlyFixedCost {
  name: string;
  /** R$/mês */
  amount: number;
}

export interface CompanySettings {
  /** R$/L (Parâmetros!B5) */
  vehicleFuelPrice: number;
  /** R$/L (B6) */
  generatorFuelPrice: number;
  /** R$/kWh (B7) */
  gridEnergyPrice: number;
  /** R$/dia (B11) */
  helperFieldDailyRate: number;
  /** R$/dia (B12) */
  helperTravelDailyRate: number;
  /** Encargos sobre a diária, fração (B13) */
  helperChargesPct: number;
  /** Porcentagem de CADA piloto, fração (B15) */
  pilotSharePct: number;
  /** (B16) */
  pilotShareBase: PilotShareBase;
  /** Diária fixa garantida ao piloto, R$/dia (B17) */
  pilotFixedDailyRate: number;
  /** Hora de trabalho fora do campo, R$/h (B20) */
  officeHourlyRate: number;
  /** Hora de quem processa mapas, R$/h (B21) */
  mappingAnalystHourlyRate: number;
  /** R$/pessoa/noite (B24) */
  lodgingPerPersonNight: number;
  /** Custo de oportunidade do capital, fração ao ano (B27) */
  capitalCostPct: number;
  /** Dias de campo previstos por ano (B28) */
  fieldDaysPerYear: number;
  /** Custos fixos mensais (B32:B41) */
  monthlyFixedCosts: MonthlyFixedCost[];
  /** Horas de campo faturadas por mês (B43) */
  billableFieldHoursPerMonth: number;
  /** Impostos sobre o faturamento, fração (B48) */
  taxPct: number;
  /** Provisão para inadimplência, fração (B49) */
  badDebtPct: number;
  /** Comissões e taxas de pagamento, fração (B50) */
  paymentFeesPct: number;
  /** Prazo médio de recebimento, dias (B51) */
  paymentTermDays: number;
  /** Contingência sobre o custo direto, fração (B53) */
  contingencyPct: number;
  /** Margem de lucro líquida desejada, fração (B54) */
  targetMarginPct: number;
}

// ------------------------------------------------------------------ Equipamentos
export interface Battery {
  /** R$ (Equipamentos!B31) */
  price: number;
  /** Ciclos de vida nominais (B32) */
  ratedCycles: number;
  /** Aproveitamento real dos ciclos, fração (B33) */
  cycleUsePct: number;
  /** Vida útil por calendário, anos (B34) */
  lifeYears: number;
  /** Ciclos de CADA bateria por ano (B35) */
  cyclesPerYear: number;
  /** Quantidade de baterias do kit (B36) */
  count: number;
  /** kWh (B37) */
  energyKwh: number;
  /** Descarga usada por voo, fração (B38) */
  dischargePct: number;
  /** Eficiência do carregador, fração (B39) */
  chargerEfficiencyPct: number;
  /** Tempo de carga de uma bateria, min (B40) */
  chargeTimeMin: number;
  /** Carregadores trabalhando ao mesmo tempo (B41) */
  chargers: number;
  /** Potência de cada carregador, kW (B42) */
  chargerPowerKw: number;
}

/** Drone de pulverização (Equipamentos, colunas B, C e D). */
export interface SprayDrone {
  id: string;
  /** (B7) */
  name: string;
  /** R$ (B8) */
  purchasePrice: number;
  /** Revenda ao fim da vida útil, fração da compra (B9) */
  resalePct: number;
  /** h de voo (B10) */
  lifeHours: number;
  /** anos (B11) */
  lifeYears: number;
  /** h de voo por ano (B12) */
  flightHoursPerYear: number;
  /** R$/h de voo (B14) */
  maintenancePerHour: number;
  /** R$/h de voo (B15) */
  consumablesPerHour: number;
  /** R$/ano (B16) */
  insurancePerYear: number;
  /** Reserva para acidente, fração do valor por ano (B17) */
  accidentReservePct: number;
  /** L (B24) */
  tankL: number;
  /** Largura de faixa efetiva, m (B25) */
  swathM: number;
  /** km/h (B26) */
  speedKmh: number;
  /** Eficiência de campo, fração (B27) */
  fieldEfficiencyPct: number;
  /** Tempo em solo por sortie, min (B28) */
  groundTimeMin: number;
  /** Autonomia com tanque cheio, min (B29) */
  enduranceMin: number;
  battery: Battery;
}

export interface Generator {
  /** R$ (Equipamentos!B47) */
  purchasePrice: number;
  /** fração (B48) */
  resalePct: number;
  /** h de motor (B49) */
  lifeHours: number;
  /** anos (B50) */
  lifeYears: number;
  /** h/ano (B51) */
  hoursPerYear: number;
  /** Consumo sob a carga dos carregadores, L/h (B52) */
  fuelLPerHour: number;
  /** R$/h (B53) */
  maintenancePerHour: number;
  /** Potência nominal contínua, kW (B54) */
  powerKw: number;
  /** Tempo ligado durante o campo, fração (B55) */
  runningTimePct: number;
}

export interface Vehicle {
  /** R$ (Equipamentos!B62) */
  purchasePrice: number;
  /** fração (B63) */
  resalePct: number;
  /** km (B64) */
  lifeKm: number;
  /** anos (B65) */
  lifeYears: number;
  /** km/ano a serviço do negócio (B66) */
  kmPerYear: number;
  /** Consumo médio, km/L (B67) */
  kmPerL: number;
  /** R$/km (B68) */
  maintenancePerKm: number;
  /** Seguro + IPVA + licenciamento, R$/ano (B69) */
  insurancePerYear: number;
  /** km/h (B70) */
  averageSpeedKmh: number;
}

export interface MappingDrone {
  /** (Equipamentos!B79) */
  name: string;
  /** R$ (B80) */
  purchasePrice: number;
  /** fração (B81) */
  resalePct: number;
  /** h de voo (B82) */
  lifeHours: number;
  /** anos (B83) */
  lifeYears: number;
  /** h de voo por ano (B84) */
  flightHoursPerYear: number;
  /** Manutenção e consumíveis, R$/h de voo (B85) */
  maintenancePerHour: number;
  /** R$/ano (B86) */
  insurancePerYear: number;
  /** R$ (B87) */
  batteryPrice: number;
  /** Ciclos de vida da bateria (B88) */
  batteryCycles: number;
  /** min de voo por bateria (B89) */
  minutesPerBattery: number;
  /** Produtividade de mapeamento, ha/h (B90) */
  haPerHour: number;
}

/** EPI (Equipamentos, linhas 100 a 112). */
export interface PpeItem {
  name: string;
  /** R$ (coluna B) */
  price: number;
  /** Vida útil em dias de uso; 0 = não informado (coluna C) */
  lifeDays: number;
  /** Comprar neste serviço? (coluna E) */
  buyForJob: boolean;
  /** Quantidade por pessoa na compra (coluna F) */
  quantityPerPerson: number;
}

/** Equipamento de apoio (Equipamentos, linhas 118 a 129). */
export interface SupportItem {
  name: string;
  /** R$ (coluna B) */
  price: number;
  /** Revenda ao fim, fração (coluna C) */
  resalePct: number;
  /** Vida útil, anos; 0 = não informado (coluna D) */
  lifeYears: number;
  /** R$/ano (coluna E) */
  maintenancePerYear: number;
}

export interface Equipment {
  /** Frota de drones de pulverização; o serviço escolhe até 3 (`JobInput.during.dronesInUse`). */
  sprayDrones: SprayDrone[];
  generator: Generator;
  vehicle: Vehicle;
  mappingDrone: MappingDrone;
  ppe: PpeItem[];
  supportEquipment: SupportItem[];
}

// ------------------------------------------------------------------ Serviço
/** Produto da calda (1-ANTES, linhas 55 a 59). */
export interface ProductLine {
  name: string;
  /** Dose por ha (coluna B) */
  dosePerHa: number;
  /** Unidade da dose (coluna C) */
  unit: string;
  /** R$ por unidade (coluna D) */
  unitPrice: number;
}

/** Item da lista de compras (Compras, linhas 7 a 24). */
export interface JobPurchase {
  name: string;
  category: PurchaseCategory;
  basis: PurchaseBasis;
  /** (coluna D) */
  quantity: number;
  /** (coluna E) */
  unit: string;
  /** R$ (coluna F) */
  unitPrice: number;
  /** Comprar neste serviço? Não = fora do custo (coluna G) */
  include: boolean;
  /** Quanto realmente gastou, R$; `null` = ainda não informado (coluna I) */
  actualAmount: number | null;
}

/** Etapa 1 – ANTES. */
export interface BeforeStage {
  /** ha (1-ANTES!B8); obrigatório > 0 (ADR-0011) */
  areaHa: number;
  /** Volume de calda, L/ha (B9) */
  applicationRateLHa: number;
  /** 1 ou 2 (B12) */
  pilots: number;
  /** 0 a 2 (B13) */
  helpers: number;
  /** Dias de viagem pagos ao auxiliar quando dorme na fazenda (B15) */
  helperTravelDays: number;
  /** Distância da base até a propriedade, só ida, km (B19) */
  distanceKm: number;
  /** A equipe volta para a base todo dia? (B20) */
  returnsDaily: boolean;
  /** km/dia dentro da propriedade (B21) */
  inFarmKmPerDay: number;
  /** Pedágios, balsas ou fretes por viagem de ida e volta, R$ (B22) */
  tollsPerTrip: number;
  /** Fazer visita técnica antes? (B29) */
  technicalVisit: boolean;
  /** Horas no local na visita (B30) */
  visitHoursOnSite: number;
  /** Pessoas que vão em visitas e monitoramentos (B31) */
  visitPeople: number;
  /** Horas de planejamento (B36) */
  planningHours: number;
  /** Autorizações e taxas, R$ (B37) */
  permitsFees: number;
  /** Receituário agronômico / ART, R$ (B38) */
  agronomistFee: number;
  /** Seguro adicional só deste serviço, R$ (B39) */
  extraInsurance: number;
  /** Mapear a área antes? (B42) */
  mapping: boolean;
  /** h de processamento a cada 100 ha (B43) */
  mappingProcessingHoursPer100Ha: number;
  /** h fixas de entrega (B44) */
  mappingDeliveryHours: number;
  /** Licença de software, R$ (B45) */
  mappingSoftwareLicense: number;
  /** Montagem da base, h/dia (B49); só informativo */
  setupHoursPerDay: number;
  /** (B50) */
  ppeMode: PpeMode;
  /** Água da calda, R$/m³ (B51) */
  sprayWaterCostPerM3: number;
  /** Você fornece os produtos? (B53) */
  suppliesProducts: boolean;
  /** (linhas 55 a 59) */
  products: ProductLine[];
}

/** Etapa 2 – DURANTE. */
export interface DuringStage {
  /** Horas úteis de voo por dia (2-DURANTE!B5) */
  usefulFlightHoursPerDay: number;
  /** Perda por vento, clima e paradas, fração (B6) */
  weatherLossPct: number;
  /** Parte da energia das baterias que vem do gerador, fração (B7) */
  generatorEnergyPct: number;
  /** Ids dos drones da frota usados neste serviço (B11:D11), de 1 a 3 */
  dronesInUse: string[];
}

/** Etapa 3 – APÓS. */
export interface AfterStage {
  /** Lavagem e checagem, h/dia (3-APÓS!B5); só informativo */
  washHoursPerDay: number;
  /** Lavagem dos EPIs, R$/dia (B6) */
  ppeWashingPerDay: number;
  /** Embalagens vazias a cada 100 ha (B9) */
  packagesPer100Ha: number;
  /** Devolução por embalagem, R$ (B10) */
  packageReturnCost: number;
  /** Sobras de calda e efluentes, R$ por serviço (B11) */
  leftoverDisposalCost: number;
  /** Horas de relatório (B14) */
  reportHours: number;
  /** Voltar para monitorar? (B17) */
  monitoring: boolean;
  /** Parte da área monitorada, fração (B18) */
  monitoringAreaPct: number;
  /** h de processamento a cada 100 ha monitorados (B19) */
  monitoringProcessingHoursPer100Ha: number;
  /** h fixas de entrega (B20) */
  monitoringDeliveryHours: number;
  /** Licença de software, R$ (B21) */
  monitoringSoftwareLicense: number;
}

export interface JobInput {
  before: BeforeStage;
  during: DuringStage;
  after: AfterStage;
  purchases: JobPurchase[];
  /** Preço por ha que você pretende cobrar; 0 = usar o sugerido arredondado para cima (Resultado!B23, ADR-0010) */
  marketPricePerHa: number;
}

// ------------------------------------------------------------------ Cenários
export interface ScenarioInput {
  /** Cenário personalizado (Cenários!B5:B8) */
  custom: { areaHa: number; distanceKm: number; weatherLossPct: number; targetMarginPct: number };
  /** Grade área × distância (A24:A31 × D23:H23) */
  areaDistance: { areas: number[]; distances: number[] };
  /** Grade perda por vento × margem (A36:A42 × D35:I35) */
  weatherMargin: { weatherLosses: number[]; margins: number[] };
  /** Grade área × preço de mercado (A47:A54 × D46:H46) */
  marketPrice: { areas: number[]; pricesPerHa: number[] };
}

// ------------------------------------------------------------------ Fechamento
/** Um dia do diário de campo. Valores não anotados = 0. */
export interface FieldLogDay {
  date: string;
  fieldDay: boolean;
  travelDay: boolean;
  hectares: number;
  sprayFlightHours: number;
  mappingFlightHours: number;
  /** Horas da equipe em campo (relógio) */
  crewHours: number;
  batteryCycles: number;
  generatorDieselL: number;
  vehicleDieselL: number;
  km: number;
  note: string;
}

/** Uma aplicação copiada do app do drone. `null` = não anotado (fica fora das médias). */
export interface FieldApplication {
  date: string;
  plot: string;
  product: string;
  /** L ou kg por ha */
  dosePerHa: number | null;
  /** Calda, L/ha */
  sprayVolumeLHa: number | null;
  areaHa: number | null;
  flights: number | null;
  flightHours: number | null;
  heightM: number | null;
  speedMs: number | null;
  swathM: number | null;
  temperatureC: number | null;
  humidityPct: number | null;
  windKmh: number | null;
  note: string;
}

/** Gasto que não estava previsto. Sem categoria = `null` ("Sem categoria" no fechamento). */
export interface JobExtra {
  date: string;
  description: string;
  category: ExtraCategory | null;
  amount: number;
  stage: JobStage;
  note: string;
}

export interface ClosingInput {
  fieldLog: FieldLogDay[];
  applications: FieldApplication[];
  extras: JobExtra[];
  /** Compras calculadas pela planilha: quanto realmente gastou (Compras!I35:I38); `null` = não informado */
  actualVehicleDiesel: number | null;
  actualGeneratorDiesel: number | null;
  actualPpe: number | null;
  actualWaterProducts: number | null;
  /** Valor realmente faturado, R$; 0 = preço por ha × hectares aplicados (Previsto x Realizado!B8) */
  invoicedAmount: number;
}
