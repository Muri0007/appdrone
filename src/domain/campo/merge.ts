/** Mescla por campo (F7, decisão 7): só pergunta quando o mesmo campo mudou dos dois lados com valores diferentes. */
export type FieldValues = Record<string, unknown>;
export type FieldConflict = { field: string; server: unknown; mine: unknown };

const same = (a: unknown, b: unknown) => (a ?? null) === (b ?? null);

export function merge3(
  fields: readonly string[],
  base: FieldValues,
  server: FieldValues,
  mine: FieldValues,
): { merged: FieldValues; conflicts: FieldConflict[] } {
  const merged: FieldValues = {};
  const conflicts: FieldConflict[] = [];
  for (const field of fields) {
    const [b, s, m] = [base[field] ?? null, server[field] ?? null, mine[field] ?? null];
    if (same(m, b)) merged[field] = s;
    else if (same(s, b)) merged[field] = m;
    else {
      merged[field] = s;
      if (!same(s, m)) conflicts.push({ field, server: s, mine: m });
    }
  }
  return { merged, conflicts };
}
