/**
 * Casos de ouro gerados por `pnpm gen:golden` (scripts/gen-golden.mjs) a partir da planilha (ADR-0004, ADR-0017).
 * Só para testes: lê arquivos do disco, por isso nunca é importado pelo motor.
 */
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

/** Valor de uma célula como o interpretador da planilha devolve. `null` = célula vazia. */
export type CellValue = number | string | boolean | null | { err: string };

export interface GoldenCase {
  id: string;
  description: string;
  options?: Record<string, unknown>;
  /** Só nos casos em que a planilha dá erro de propósito (ex.: área 0, ADR-0011). */
  errors?: string[];
  /** Entradas que mudam em relação aos valores de exemplo da planilha. Chave: "Aba!A1". */
  overrides: Record<string, CellValue>;
  /** Valor de toda célula de fórmula. Chave: "Aba!A1". */
  outputs: Record<string, CellValue>;
}

export interface GoldenBase {
  excelCheckedCells: number;
  cases: string[];
  /** Valores de exemplo de todas as células de entrada (amarelas). */
  inputs: Record<string, CellValue>;
  /** Opções das listas suspensas ("Sim"/"Não", base do piloto…). */
  choices: Record<string, string[]>;
  /** Rótulo da linha de cada célula de fórmula. */
  labels: Record<string, string>;
}

const DIR = fileURLToPath(new URL("./golden/", import.meta.url));
const read = <T>(name: string): T => JSON.parse(readFileSync(`${DIR}${name}.json`, "utf8")) as T;

export const goldenBase = read<GoldenBase>("_base");
export const goldenCases: GoldenCase[] = goldenBase.cases.map((id) => read<GoldenCase>(id));

/** Entrada do caso: o valor do caso ou, se ele não mudou, o exemplo da planilha. */
export function inputOf(c: GoldenCase): (cell: string) => CellValue {
  return (cell) => (cell in c.overrides ? c.overrides[cell] : (goldenBase.inputs[cell] ?? null));
}

interface SheetModel {
  sheets: { name: string; cells: Record<string, { a: string; v?: CellValue }> }[];
}
let model: SheetModel | undefined;
/** Texto fixo de uma célula da planilha original (reference/), para conferir rótulos e categorias. */
export function sheetText(cell: string): string {
  model ??= JSON.parse(
    readFileSync(
      fileURLToPath(new URL("../../../reference/modelo-excel.json", import.meta.url)),
      "utf8",
    ),
  ) as SheetModel;
  const i = cell.lastIndexOf("!");
  const sheet = model.sheets.find((s) => s.name === cell.slice(0, i));
  const found = sheet && Object.values(sheet.cells).find((c) => c.a === cell.slice(i + 1));
  return found?.v === undefined || found.v === null ? "" : String(found.v);
}
