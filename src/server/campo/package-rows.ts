import { EDITABLE_FIELDS, type FieldKind } from "@/domain/campo/ops";

type Row = Record<string, unknown> & { id: string; job_id: string; version: number };

export function toRecords(kind: FieldKind, rows: Row[]) {
  return rows.map((row) => ({
    kind,
    id: row.id,
    jobId: row.job_id,
    version: row.version,
    data: Object.fromEntries(EDITABLE_FIELDS[kind].map((f) => [f, row[f] ?? null])),
  }));
}

export const columnsOf = (kind: FieldKind) =>
  ["id", "job_id", "version", ...EDITABLE_FIELDS[kind]].join(", ");
