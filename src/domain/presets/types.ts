/**
 * Modelos de equipamento com dados do fabricante (F4 T4.4, docs/F4-PLANO.md decisão 7).
 *
 * Regras (CLAUDE.md §5: nunca inventar dado técnico):
 * - só entra o que a página oficial do fabricante mostra, com o link, a data da consulta e a frase da página;
 * - o que o fabricante não publica fica FORA daqui e continua como exemplo em âmbar na tela;
 * - preço nunca entra (varia por revenda);
 * - tudo é "a confirmar com o fabricante" até a pessoa confirmar na tela.
 */

/** Um número lido da página oficial, com o texto que o mostra. */
export type Published<T> = {
  value: T;
  /** Como a página mostra (rótulo e valor), para quem revisar conferir. */
  shownAs: string;
};

/** Itens que o fabricante NÃO publica; na tela continuam como exemplo. */
export type NotPublished =
  "speedKmh" | "enduranceMin" | "batteryCycles" | "batteryEnergy" | "areaPerFlight" | "haPerHour";

export type PresetBattery = {
  model: string;
  capacityMah: number | null;
  nominalVolts: number | null;
  weightKg: number | null;
  /** Observação da revisão (divergência dentro da própria página, por exemplo). */
  note?: string;
};

type PresetBase = {
  key: string;
  /** Nome que a pessoa vê e que vai para o cadastro. */
  name: string;
  maker: "DJI";
  /** Página oficial de especificações lida. */
  sourceUrl: string;
  /** AAAA-MM-DD */
  consultedOn: string;
  /** Qual edição da página foi lida (idioma e região). */
  edition: string;
  notPublished: readonly NotPublished[];
  /** Observações da revisão: divergências e condições que o fabricante cita. */
  notes: readonly string[];
};

export type SprayPreset = PresetBase & {
  kind: "spray";
  tankL: Published<number>;
  /** Largura efetiva de pulverização publicada: faixa que depende da lavoura. Só dica, nunca vira valor do campo. */
  swathM: Published<{ minM: number | null; maxM: number }>;
  batteries: readonly PresetBattery[];
  /** Voo estacionário com carga total (min), quando a página publica; é referência, não a autonomia de trabalho. */
  hoverFullLoadMin?: Published<number>;
};

export type MappingPreset = PresetBase & {
  kind: "mapping";
  /** Tempo máximo de voo, sem vento, em condição de teste do fabricante (min). Teto, não o tempo de trabalho. */
  maxFlightMin: Published<number>;
  hoverMin: Published<number>;
  battery: PresetBattery & { energyWh: number | null };
};

export type DronePreset = SprayPreset | MappingPreset;
