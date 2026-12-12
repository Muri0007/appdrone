/**
 * Rascunho do serviço (F5 T5.2, docs/F5-PLANO.md decisões 3 e 5).
 *
 * O serviço é preenchido aos poucos e salvo sozinho. Por isso o que fica no banco (`job_inputs.data`) pode ter campos
 * vazios (`null`). O motor só recebe o serviço quando TODOS os campos obrigatórios estão válidos: enquanto faltar algum,
 * a tela mostra "Faltam N campos" no lugar do preço (nunca `NaN`, nunca zero enganoso).
 *
 * Valor que está presente mas inválido (negativo, acima do limite) não é gravado: vira vazio no banco e a tela continua
 * mostrando o erro ao lado do campo. Assim um campo com erro não impede o resto de ser salvo.
 */
import { exampleJob } from "@/domain/calc/examples";
import { jobInputSchema, unknownDrones } from "@/domain/calc/schemas";
import type { Equipment, JobInput, JobPurchase } from "@/engine";
import { fillHidden } from "./visibility";

/** Todo valor pode ser `null` (campo ainda não preenchido); itens de lista simples (ids de drone) nunca são nulos. */
export type DeepNullable<T> = T extends readonly (infer U)[]
  ? (U extends object ? DeepNullable<U> : U)[]
  : T extends object
    ? { [K in keyof T]: DeepNullable<T[K]> }
    : T | null;

/** O que fica em `job_inputs.data`: tudo do serviço, menos a lista de compras (que tem tabela própria). */
export type JobData = Omit<JobInput, "purchases">;
export type JobDraft = DeepNullable<JobData>;

export const jobDataSchema = jobInputSchema.omit({ purchases: true });

export const MAX_PRODUCTS = 20;
export const MAX_DRONES = 3;

/** Caminho do campo, como "before.areaHa" ou "before.products.0.dosePerHa". */
export type FieldPath = string;
export type MissingField = { path: FieldPath; code: string };

type Json = Record<string, unknown>;
const isObject = (v: unknown): v is Json =>
  typeof v === "object" && v !== null && !Array.isArray(v);

/** Serviço sem nenhum campo preenchido. As chaves vêm do serviço de exemplo, então acompanham o tipo do motor. */
export function blankDraft(): JobDraft {
  const blank = <T extends object>(example: T): DeepNullable<T> =>
    Object.fromEntries(
      Object.entries(example).map(([k, v]) => [k, Array.isArray(v) ? [] : null]),
    ) as DeepNullable<T>;
  return {
    before: blank(exampleJob.before),
    during: blank(exampleJob.during),
    after: blank(exampleJob.after),
    marketPricePerHa: 0,
  };
}

const primitive = (v: unknown): string | number | boolean | null =>
  typeof v === "string" || typeof v === "boolean" || (typeof v === "number" && Number.isFinite(v))
    ? v
    : null;

const PRODUCT_KEYS = ["name", "dosePerHa", "unit", "unitPrice"] as const;

/** Limpa uma linha de produto: só as 4 colunas conhecidas, só valores simples. */
function cleanRow(v: unknown): Json {
  const row = isObject(v) ? v : {};
  return Object.fromEntries(PRODUCT_KEYS.map((k) => [k, primitive(row[k])]));
}

/**
 * Leva qualquer JSON (do banco, de uma versão mais antiga do app, ou do navegador) para a forma do rascunho: só as
 * chaves conhecidas, sem valor estranho, listas no limite. Não valida regras de campo (isso é `sanitizeDraft`).
 */
export function shapeDraft(raw: unknown): JobDraft {
  const blank = blankDraft() as unknown as Record<string, Json>;
  const src = isObject(raw) ? raw : {};
  const out: Record<string, unknown> = {};
  for (const section of ["before", "during", "after"] as const) {
    const base = blank[section];
    const from = isObject(src[section]) ? (src[section] as Json) : {};
    const sec: Json = {};
    for (const key of Object.keys(base)) {
      const v = from[key];
      if (Array.isArray(base[key])) {
        const list = Array.isArray(v) ? v : [];
        if (key === "products") sec[key] = list.slice(0, MAX_PRODUCTS).map(cleanRow);
        else
          sec[key] = [
            ...new Set(list.filter((x): x is string => typeof x === "string" && x !== "")),
          ].slice(0, MAX_DRONES);
      } else sec[key] = primitive(v);
    }
    out[section] = sec;
  }
  const price = primitive(src.marketPricePerHa);
  out.marketPricePerHa = typeof price === "number" ? price : 0;
  return out as unknown as JobDraft;
}

function setAt(root: unknown, path: readonly PropertyKey[], value: unknown): void {
  let node = root as Record<PropertyKey, unknown>;
  for (const key of path.slice(0, -1)) node = node[key] as Record<PropertyKey, unknown>;
  node[path[path.length - 1]] = value;
}
function getAt(root: unknown, path: readonly PropertyKey[]): unknown {
  let node: unknown = root;
  for (const key of path) {
    if (typeof node !== "object" || node === null) return undefined;
    node = (node as Record<PropertyKey, unknown>)[key];
  }
  return node;
}

/**
 * Troca por vazio todo valor que não passa na regra do próprio campo (negativo, acima do limite, texto longo).
 * Erro de lista inteira (nenhum drone, drone repetido) fica: é o que `missingFields` mostra.
 */
export function sanitizeDraft(draft: JobDraft): JobDraft {
  const copy = structuredClone(draft);
  const parsed = jobDataSchema.safeParse(copy);
  if (parsed.success) return copy;
  for (const issue of parsed.error.issues) {
    const value = getAt(copy, issue.path);
    if (issue.path.length > 0 && value !== null && value !== undefined && !Array.isArray(value)) {
      setAt(copy, issue.path, null);
    }
  }
  copy.marketPricePerHa ??= 0;
  return copy;
}

const pathOf = (path: readonly PropertyKey[]) => path.map(String).join(".");

/** Campos que ainda faltam (ou lista vazia, ou drone repetido), na ordem do formulário. */
export function missingFields(draft: JobDraft): MissingField[] {
  const parsed = jobDataSchema.safeParse(fillHidden(draft));
  if (parsed.success) return [];
  return parsed.error.issues.map((i) => ({ path: pathOf(i.path), code: i.message }));
}

/** Um erro por campo: o código da regra e se o campo está vazio (falta) ou preenchido com valor ruim. */
export type FieldIssue = { code: string; empty: boolean };

export function fieldIssues(draft: JobDraft): Map<FieldPath, FieldIssue> {
  const filled = fillHidden(draft);
  const map = new Map<FieldPath, FieldIssue>();
  const parsed = jobDataSchema.safeParse(filled);
  if (parsed.success) return map;
  for (const i of parsed.error.issues) {
    const value = getAt(filled, i.path);
    const path = pathOf(i.path);
    if (!map.has(path))
      map.set(path, { code: i.message, empty: value === null || value === undefined });
  }
  return map;
}

/** O serviço pronto para o motor, ou `null` enquanto faltar campo. */
export function completeData(draft: JobDraft): JobData | null {
  const parsed = jobDataSchema.safeParse(fillHidden(draft));
  return parsed.success ? (parsed.data as JobData) : null;
}

/** Rascunho vindo de fora → limpo e com valores inválidos trocados por vazio. */
export const normalizeDraft = (raw: unknown): JobDraft => sanitizeDraft(shapeDraft(raw));

export const toJobInput = (data: JobData, purchases: JobPurchase[]): JobInput => ({
  ...data,
  purchases,
});

/** Tira do serviço os drones que não estão mais cadastrados. Devolve quais saíram (a tela avisa). */
export function dropUnknownDrones(
  draft: JobDraft,
  equipment: Pick<Equipment, "sprayDrones">,
): { draft: JobDraft; removed: string[] } {
  const ids = draft.during.dronesInUse;
  const removed = unknownDrones(
    { during: { dronesInUse: ids } } as Pick<JobInput, "during">,
    equipment,
  );
  if (removed.length === 0) return { draft, removed };
  return {
    draft: {
      ...draft,
      during: { ...draft.during, dronesInUse: ids.filter((id) => !removed.includes(id)) },
    },
    removed,
  };
}
