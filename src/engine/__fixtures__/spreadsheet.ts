/** Entradas de exemplo da planilha (caso "padrao"), já convertidas para os tipos do motor. Só para testes. */
import { goldenBase } from "@/engine/__fixtures__/golden";
import {
  closingFromCells,
  equipmentFromCells,
  jobFromCells,
  scenariosFromCells,
  settingsFromCells,
} from "@/engine/__fixtures__/from-cells";

const get = (cell: string) => goldenBase.inputs[cell] ?? null;

export const sheetSettings = () => settingsFromCells(get);
export const sheetEquipment = () => equipmentFromCells(get);
export const sheetJob = () => jobFromCells(get);
export const sheetScenarios = () => scenariosFromCells(get);
export const sheetClosing = () => closingFromCells(get);
