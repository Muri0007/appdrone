/* Banco do aparelho (IndexedDB), um por usuário (F7, decisão 16). Só roda no navegador. */
import Dexie, { type Table } from "dexie";
import type { FieldConflict, FieldValues } from "@/domain/campo/merge";
import type { FieldKind, FieldOp } from "@/domain/campo/ops";

export type LocalRecord = {
  key: string;
  kind: FieldKind;
  id: string;
  jobId: string;
  /** O que a pessoa vê (com o que ainda não foi enviado). */
  data: FieldValues;
  /** A cópia do servidor de onde as mudanças partiram; nula enquanto nunca foi enviado. */
  base: FieldValues | null;
  version: number | null;
  deleted: boolean;
};

export type LocalOp = {
  seq?: number;
  key: string;
  opId: string;
  kind: FieldKind;
  action: FieldOp["action"];
  entityId: string;
  jobId: string;
  data: FieldValues;
  state: "queued" | "conflict" | "rejected";
  /** Já saiu do aparelho (pode ter chegado, mesmo sem resposta). */
  attempted: boolean;
  createdAt: number;
  reason?: string;
  conflicts?: FieldConflict[];
  server?: Record<string, unknown>;
};

export type FieldJob = {
  id: string;
  title: string;
  status: string;
  areaHa: number | null;
  clientName: string | null;
  propertyName: string | null;
};

export type FieldDb = Dexie & {
  records: Table<LocalRecord, string>;
  ops: Table<LocalOp, number>;
  jobs: Table<FieldJob, string>;
  meta: Table<{ key: string; value: unknown }, string>;
};

export const fieldDbName = (userId: string) => `agrocusto-${userId}`;

export function openFieldDb(userId: string): FieldDb {
  const db = new Dexie(fieldDbName(userId)) as FieldDb;
  db.version(1).stores({ records: "key, jobId", ops: "++seq, key, opId", jobs: "id", meta: "key" });
  return db;
}
