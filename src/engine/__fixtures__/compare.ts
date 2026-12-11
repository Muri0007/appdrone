/** Regras da comparação motor × planilha, usadas pelos testes de ouro e pelo relatório (docs/motor). Só para testes. */
import { computeJob } from "@/engine";
import { type CellValue, type GoldenCase, inputOf } from "@/engine/__fixtures__/golden";
import { type Computed, CORRECTED } from "@/engine/__fixtures__/cell-map";
import {
  closingFromCells,
  equipmentFromCells,
  jobFromCells,
  scenariosFromCells,
  settingsFromCells,
} from "@/engine/__fixtures__/from-cells";

/** Tolerância da comparação (ADR-0017): relativa 1e-9, com piso 1 para valores perto de zero. */
export function sameValue(actual: CellValue, expected: CellValue): boolean {
  if (typeof expected === "number")
    return (
      typeof actual === "number" &&
      Math.abs(actual - expected) <= 1e-9 * Math.max(1, Math.abs(expected))
    );
  if (expected === null || expected === "") return actual === null || actual === "";
  return actual === expected;
}

export const isSheetError = (v: CellValue) => typeof v === "object" && v !== null;

/**
 * Células em que a planilha esconde um erro com IFERROR. Na área 0 (bloqueada no formulário, ADR-0011) o motor de
 * cenários da planilha dá #DIV/0!, e a grade D mostra esse erro como margem 0%. O motor usa taxa 0 (ADR-0018 §3).
 */
export const HIDDEN_ERRORS: Record<string, (cell: string) => boolean> = {
  "area-zero": (cell) => /^Cenários![D-H](4[7-9]|5[0-4])$/.test(cell),
};

export function compute(c: GoldenCase): Computed {
  const get = inputOf(c);
  const input = {
    job: jobFromCells(get),
    scenarios: scenariosFromCells(get),
    closing: closingFromCells(get),
  };
  return computeJob(input, settingsFromCells(get), equipmentFromCells(get)) as Computed;
}

/** Valor esperado: o da planilha ou, nas células corrigidas de propósito (ADR-0018), o refeito com a regra nova. */
export function expectedOf(c: GoldenCase, cell: string): CellValue {
  const value = c.outputs[cell]!;
  const correction = CORRECTED.get(cell);
  return correction ? correction.fix(value, (k) => c.outputs[k]!, inputOf(c)) : value;
}
