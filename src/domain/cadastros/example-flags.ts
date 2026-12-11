/**
 * Valores de exemplo (docs/F4-PLANO.md, decisão 5). Um campo está "exemplo" até a pessoa **mudar o valor** ou tocar em
 * "Manter este valor". Os nomes dos campos que ainda são exemplo ficam em `org_settings.example_flags`.
 */
import { z } from "zod";
import type { FieldMeta } from "@/domain/calc/fields";
import { companySettingsSchema } from "@/domain/calc/schemas";

const isExample = (schema: z.ZodType): boolean => {
  if ((schema.meta() as FieldMeta | undefined)?.example) return true;
  if (schema instanceof z.ZodArray) {
    const el = schema.element as z.ZodType;
    return (
      el instanceof z.ZodObject &&
      Object.values(el.shape as Record<string, z.ZodType>).some((s) => isExample(s))
    );
  }
  return false;
};

/** Campos de um formulário que nascem como exemplo da planilha (lidos dos metadados do schema). */
export function exampleKeysOf(shape: object): string[] {
  return Object.entries(shape as Record<string, z.ZodType>)
    .filter(([, schema]) => isExample(schema))
    .map(([key]) => key);
}

/** Campos dos Parâmetros que nascem como exemplo da planilha (lidos dos metadados do schema). */
export const SETTINGS_EXAMPLE_KEYS: readonly string[] = Object.entries(
  companySettingsSchema.shape as Record<string, z.ZodType>,
)
  .filter(([, s]) => isExample(s))
  .map(([k]) => k);

/** Igualdade por conteúdo (números, textos, listas e objetos vindos de JSON). */
export function sameValue(a: unknown, b: unknown): boolean {
  if (a === b) return true;
  if (typeof a !== "object" || typeof b !== "object" || a === null || b === null) return false;
  if (Array.isArray(a) !== Array.isArray(b)) return false;
  const ka = Object.keys(a);
  const kb = Object.keys(b);
  return (
    ka.length === kb.length &&
    ka.every((k) => sameValue((a as Record<string, unknown>)[k], (b as Record<string, unknown>)[k]))
  );
}

/**
 * Quais campos continuam "exemplo" depois de um salvamento. Só dá para **tirar** o aviso, nunca pôr:
 * continua quem estava marcado antes, a tela ainda pede como exemplo e o valor não mudou.
 */
export function reconcileExampleFlags(
  stored: readonly string[],
  requested: readonly string[],
  storedData: object,
  nextData: object,
): string[] {
  const before = storedData as Record<string, unknown>;
  const after = nextData as Record<string, unknown>;
  return stored.filter((key) => requested.includes(key) && sameValue(before[key], after[key]));
}

/** Campos que mudaram de valor entre duas versões dos parâmetros. */
export function changedKeys(before: object, after: object): string[] {
  const a = before as Record<string, unknown>;
  const b = after as Record<string, unknown>;
  return Object.keys(b).filter((k) => !sameValue(a[k], b[k]));
}
