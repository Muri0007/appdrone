import type { MappingPreset, SprayPreset } from "./types";

/**
 * Dados lidos das páginas oficiais de especificações da DJI em 11/12/2026 (consulta manual por mim, sem copiar de revenda
 * ou de terceiros). As páginas não trazem data nem versão; por isso a data é a da consulta.
 * Todos os números são "a confirmar com o fabricante": o site pode mudar e varia por região.
 */
const CONSULTED_ON = "2026-12-11";

export const SPRAY_PRESETS = [
  {
    key: "dji-agras-t70p",
    kind: "spray",
    maker: "DJI",
    name: "DJI Agras T70P",
    sourceUrl: "https://ag.dji.com/t70p/specs",
    consultedOn: CONSULTED_ON,
    edition: "página oficial em português",
    tankL: {
      value: 70,
      shownAs: 'Tanque de pulverização, Volume: "70 L" (carga operacional "70 kg")',
    },
    swathM: {
      value: { minM: 4, maxM: 11 },
      shownAs:
        'Largura da pulverização efetiva: "4 - 11 m" (nota: depende da cena de trabalho real)',
    },
    batteries: [
      {
        model: "DB2160",
        capacityMah: 41000,
        nominalVolts: 52,
        weightKg: 14.7,
        note: "É a bateria citada para o T70P na tabela de carregamento (8 a 9 min de 30% a 95%).",
      },
      { model: "DB1580", capacityMah: 30000, nominalVolts: 52, weightKg: 11.7 },
      {
        model: "DB2212",
        capacityMah: 41000,
        nominalVolts: 52,
        weightKg: 15,
        note: "A página não diz em qual configuração o DB2212 é usado.",
      },
    ],
    notPublished: ["speedKmh", "enduranceMin", "batteryCycles", "batteryEnergy"],
    notes: [
      "A página mostra os pesos máximos de decolagem por bateria (por exemplo 126 kg com DB2160 e 2 bicos); medidos ao nível do mar.",
      "Os tempos de autonomia que aparecem na página são do controle remoto, não do drone.",
    ],
  },
  {
    key: "dji-agras-t50",
    kind: "spray",
    maker: "DJI",
    name: "DJI Agras T50",
    sourceUrl: "https://ag.dji.com/t50/specs",
    consultedOn: CONSULTED_ON,
    edition: "página oficial em português",
    tankL: {
      value: 40,
      shownAs: 'Tanque de pulverização, Volume: "40 L" (carga operacional "40 kg")',
    },
    swathM: {
      value: { minM: 4, maxM: 11 },
      shownAs:
        'Largura de pulverização efetiva: "4 a 11 m" (a 3 m de altura acima das culturas; 2 bicos LX8060SZ)',
    },
    batteries: [{ model: "DB1560", capacityMah: 30000, nominalVolts: 52.22, weightKg: 12.1 }],
    notPublished: ["speedKmh", "enduranceMin", "batteryCycles", "batteryEnergy"],
    notes: [
      "A página cita carregar uma bateria em 9 a 12 minutos com o gerador D12000i ou o carregador C10000.",
      "A velocidade de 10 m/s da página é limite do sistema de detecção de obstáculos, não velocidade de trabalho.",
    ],
  },
  {
    key: "dji-agras-t40",
    kind: "spray",
    maker: "DJI",
    name: "DJI Agras T40",
    sourceUrl: "https://www.dji.com/t40/specs",
    consultedOn: CONSULTED_ON,
    edition: "página oficial, edição do Brasil",
    tankL: { value: 40, shownAs: 'Carga total, tanque de pulverização: "40 l" (carga "40 kg")' },
    swathM: {
      value: { minM: null, maxM: 11 },
      shownAs:
        'Largura máxima eficaz do pulverizador: "11 m (altitude operacional relativa 2,5 m, velocidade de voo 7 m/s)"',
    },
    batteries: [{ model: "BAX601", capacityMah: 30000, nominalVolts: 52.22, weightKg: 12 }],
    hoverFullLoadMin: {
      value: 7,
      shownAs:
        'Voo estacionário e pulverizando com carga total: "7 min" (30.000 mAh, decolagem com 90 kg; nível do mar, 25 °C, só referência)',
    },
    notPublished: ["speedKmh", "enduranceMin", "batteryCycles", "batteryEnergy"],
    notes: [
      "A página só publica a largura máxima, não uma faixa; o limite de baixo fica em branco.",
      "O tempo de voo estacionário com carga total é referência do fabricante, não a autonomia de trabalho.",
    ],
  },
  {
    key: "dji-agras-t25",
    kind: "spray",
    maker: "DJI",
    name: "DJI Agras T25",
    sourceUrl: "https://ag.dji.com/t25/specs",
    consultedOn: CONSULTED_ON,
    edition: "página oficial em português",
    tankL: {
      value: 20,
      shownAs: 'Tanque de pulverização, Volume: "20 L" (carga operacional "20 kg")',
    },
    swathM: {
      value: { minM: 4, maxM: 7 },
      shownAs:
        'Largura de pulverização efetiva: "4 a 7 m" (a 3 m de altura acima das culturas; 2 bicos LX8060SZ)',
    },
    batteries: [
      {
        model: "DB800",
        capacityMah: null,
        nominalVolts: 52.22,
        weightKg: 6.6,
        note: 'A página se contradiz: o campo "Capacidade" diz 15000 mAh e o nome do modelo diz 30000 mAh. Confirmar com o fabricante.',
      },
    ],
    notPublished: ["speedKmh", "enduranceMin", "batteryCycles", "batteryEnergy"],
    notes: [
      "Este é o T25 (não o T25P). Outros modelos da DJI podem ser acrescentados depois, com a mesma conferência.",
    ],
  },
] as const satisfies readonly SprayPreset[];

export const MAPPING_PRESETS = [
  {
    key: "dji-mavic-3-enterprise",
    kind: "mapping",
    maker: "DJI",
    name: "DJI Mavic 3 Enterprise",
    sourceUrl: "https://enterprise.dji.com/mavic-3-enterprise/specs",
    consultedOn: CONSULTED_ON,
    edition: "página oficial em português",
    maxFlightMin: {
      value: 45,
      shownAs:
        'Tempo máx. de voo (sem vento): "45 minutos" (velocidade constante de 32,4 km/h ao nível do mar, até 0% de bateria; 36 min com a bateria EU C1)',
    },
    hoverMin: {
      value: 38,
      shownAs:
        'Tempo máx. de voo estacionário (sem vento): "38 minutos" (30 min com a bateria EU C1)',
    },
    battery: {
      model: "Bateria de Voo Inteligente da Série Mavic 3",
      capacityMah: 5000,
      nominalVolts: 15.4,
      weightKg: null,
      energyWh: 77,
      note: "Versão EU C1: 4230 mAh e 65,15 Wh.",
    },
    notPublished: ["batteryCycles", "areaPerFlight", "haPerHour"],
    notes: [
      "O tempo de voo é teto de laboratório; no mapeamento real use o tempo que você consegue por bateria.",
      "A página também lista os modelos 3T e 3TA; foram ignorados.",
    ],
  },
  {
    key: "dji-mavic-3-multispectral",
    kind: "mapping",
    maker: "DJI",
    name: "DJI Mavic 3 Multispectral",
    sourceUrl: "https://enterprise.dji.com/mavic-3-m/specs",
    consultedOn: CONSULTED_ON,
    edition: "página oficial em português",
    maxFlightMin: {
      value: 43,
      shownAs:
        'Tempo máx. de voo (sem vento): "43 minutos" (velocidade constante de 36 km/h ao nível do mar, até 0%)',
    },
    hoverMin: {
      value: 37,
      shownAs: 'Duração máx. de voo estacionário (sem vento): "37 minutos"',
    },
    battery: {
      model: "Bateria de Voo Inteligente",
      capacityMah: 5000,
      nominalVolts: 15.4,
      weightKg: null,
      energyWh: 77,
    },
    notPublished: ["batteryCycles", "areaPerFlight", "haPerHour"],
    notes: [
      "O tempo de voo é teto de laboratório; no mapeamento real use o tempo que você consegue por bateria.",
      "Câmera multiespectral de 5 MP com 4 bandas (verde, vermelho, borda vermelha e infravermelho próximo).",
    ],
  },
] as const satisfies readonly MappingPreset[];
