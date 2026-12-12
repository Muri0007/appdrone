/**
 * Compras do serviço: ligação entre as linhas do banco (`job_purchases`) e `JobPurchase` do motor (F5 T5.4).
 * Só troca de nome e arredonda para as 4 casas do banco (`numeric(14,4)`); não há cálculo aqui.
 */
import type { JobPurchase } from "@/engine";

export type PurchaseRecord = JobPurchase & { id: string; position: number; updatedAt: string };

/** Modelo de lista de compras salvo pela empresa. */
export type PurchaseTemplate = { id: string; name: string; items: JobPurchase[] };

type Row = Record<string, unknown>;
const round4 = (n: number) => Math.round(n * 1e4) / 1e4;

export function purchaseFromRow(row: Row): PurchaseRecord {
  return {
    id: row.id as string,
    position: Number(row.position ?? 0),
    updatedAt: row.updated_at as string,
    name: row.name as string,
    category: row.category as JobPurchase["category"],
    basis: row.basis as JobPurchase["basis"],
    quantity: Number(row.quantity),
    unit: (row.unit as string | null) ?? "",
    unitPrice: Number(row.unit_price),
    include: Boolean(row.included),
    actualAmount:
      row.actual_amount === null || row.actual_amount === undefined
        ? null
        : Number(row.actual_amount),
  };
}

export function purchaseToRow(p: JobPurchase, position: number) {
  return {
    position,
    name: p.name.trim(),
    category: p.category,
    basis: p.basis,
    quantity: round4(p.quantity),
    unit: p.unit.trim(),
    unit_price: round4(p.unitPrice),
    included: p.include,
    actual_amount: p.actualAmount === null ? null : round4(p.actualAmount),
  };
}

/** Compras para o motor, na ordem da lista. */
export const purchasesForEngine = (rows: PurchaseRecord[]): JobPurchase[] =>
  [...rows]
    .sort((a, b) => a.position - b.position)
    .map(({ id: _id, position: _pos, updatedAt: _u, ...p }) => {
      void _id;
      void _pos;
      void _u;
      return p;
    });

/** Imprevisto do serviço (gasto que não estava previsto). */
export type JobExtra = {
  id: string;
  occurredOn: string;
  description: string;
  category: string | null;
  stage: "before" | "during" | "after";
  amount: number;
  note: string;
};
