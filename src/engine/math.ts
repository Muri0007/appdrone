/** Funções numéricas com a mesma semântica da planilha. */

/**
 * `ROUNDUP` do Excel: arredonda para longe do zero, com `digits` casas.
 * Ignora ruído de ponto flutuante abaixo de 1e-9 ((0,1 + 0,2) × 10 = 3,0000000000000004 continua 3), como o Excel na
 * prática e o interpretador de referência.
 */
export function roundUp(x: number, digits = 0): number {
  const f = 10 ** digits;
  const rounded = (Math.sign(x) * Math.ceil(Math.abs(x) * f - 1e-9)) / f;
  return rounded === 0 ? 0 : rounded; // nunca devolve −0
}

/** `SUM` de uma lista (vazia = 0), somando na ordem, como a planilha. */
export function sum(values: readonly number[]): number {
  let total = 0;
  for (const v of values) total += v;
  return total;
}

/** Divisão protegida como `IF(b > 0, a / b, 0)` da planilha. */
export function divIfPositive(a: number, b: number): number {
  return b > 0 ? a / b : 0;
}

/** `ROUND` do Excel: meio vai para longe do zero, com a mesma tolerância de ruído de `roundUp`. */
export function round(x: number, digits = 0): number {
  const f = 10 ** digits;
  const rounded = (Math.sign(x) * Math.round(Math.abs(x) * f + 1e-9)) / f;
  return rounded === 0 ? 0 : rounded; // nunca devolve −0
}
