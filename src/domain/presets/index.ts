import { MAPPING_PRESETS, SPRAY_PRESETS } from "./dji";
import type { DronePreset, MappingPreset, SprayPreset } from "./types";

export { MAPPING_PRESETS, SPRAY_PRESETS };
export type {
  DronePreset,
  MappingPreset,
  NotPublished,
  PresetBattery,
  Published,
  SprayPreset,
} from "./types";

export type SprayPresetKey = (typeof SPRAY_PRESETS)[number]["key"];
export type MappingPresetKey = (typeof MAPPING_PRESETS)[number]["key"];

const ALL: readonly DronePreset[] = [...SPRAY_PRESETS, ...MAPPING_PRESETS];

export function findPreset(key: string | null | undefined): DronePreset | undefined {
  return key ? ALL.find((p) => p.key === key) : undefined;
}
export const findSprayPreset = (key: string | null | undefined): SprayPreset | undefined => {
  const p = findPreset(key);
  return p?.kind === "spray" ? p : undefined;
};
export const findMappingPreset = (key: string | null | undefined): MappingPreset | undefined => {
  const p = findPreset(key);
  return p?.kind === "mapping" ? p : undefined;
};

/** "2026-12-11" → "11/12/2026" (texto gravado na nota da fonte; a tela formata datas pelo `next-intl`). */
export function brDate(iso: string): string {
  const [y, m, d] = iso.split("-");
  return `${d}/${m}/${y}`;
}

/** Nota gravada no equipamento: de onde vieram os números do modelo. */
export function presetSourceNote(preset: DronePreset): string {
  const host = new URL(preset.sourceUrl);
  return `${preset.name}: dados do site oficial do fabricante (${host.host}${host.pathname}), consultado em ${brDate(preset.consultedOn)}. A confirmar com o fabricante.`;
}

/**
 * O que um modelo preenche num drone novo: o nome e o tanque (único número que o fabricante publica como valor fixo).
 * Faixa de pulverização, velocidade, autonomia e ciclos NÃO entram (ver `SprayPreset`); o preço nunca vem do modelo.
 * `confirmFields` são os campos que ficam "a confirmar com o fabricante" até a pessoa confirmar.
 */
export function presetDraft(preset: DronePreset): {
  name: string;
  tankL?: number;
  confirmFields: readonly "tankL"[];
  sourceNote: string;
} {
  const sourceNote = presetSourceNote(preset);
  if (preset.kind === "spray") {
    return { name: preset.name, tankL: preset.tankL.value, confirmFields: ["tankL"], sourceNote };
  }
  return { name: preset.name, confirmFields: [], sourceNote };
}
