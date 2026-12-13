/* Envio da fila (F7, decisão 5): em ordem, no máximo uma operação por registro em cada lote. */
import { type FieldOp, type OpResult, SYNC_BATCH_MAX } from "@/domain/campo/ops";
import type { FieldDb, LocalOp } from "./db";
import { applyResult } from "./outbox";

export type SendResult =
  { kind: "ok"; results: OpResult[] } | { kind: "offline" | "signed-out" | "error" };
export type Send = (ops: FieldOp[]) => Promise<SendResult>;
export type FlushResult = { status: "done" | "offline" | "signed-out" | "error"; sent: number };

/** As próximas: a primeira de cada registro, se não estiver esperando a pessoa. */
async function nextBatch(db: FieldDb): Promise<LocalOp[]> {
  const seen = new Set<string>();
  const heads: LocalOp[] = [];
  for (const op of await db.ops.orderBy("seq").toArray()) {
    if (seen.has(op.key)) continue;
    seen.add(op.key);
    if (op.state === "queued") heads.push(op);
    if (heads.length === SYNC_BATCH_MAX) break;
  }
  return heads;
}

export async function flush(
  db: FieldDb,
  send: Send,
  onProgress?: (sent: number) => void,
): Promise<FlushResult> {
  let sent = 0;
  for (;;) {
    const batch = await nextBatch(db);
    if (batch.length === 0) return { status: "done", sent };
    const payload = await Promise.all(
      batch.map(async (op): Promise<FieldOp> => {
        const record = await db.records.get(op.key);
        await db.ops.update(op.seq!, { attempted: true });
        return {
          opId: op.opId,
          kind: op.kind,
          action: op.action,
          entityId: op.entityId,
          jobId: op.jobId,
          baseVersion: op.action === "create" ? null : (record?.version ?? null),
          data: op.data,
        };
      }),
    );
    const response = await send(payload);
    if (response.kind !== "ok") return { status: response.kind, sent };
    const answered = new Set(response.results.map((r) => r.opId));
    for (const result of response.results) await applyResult(db, result);
    sent += response.results.length;
    onProgress?.(sent);
    // Servidor que não respondeu tudo: para em vez de repetir em laço.
    if (payload.some((op) => !answered.has(op.opId))) return { status: "error", sent };
  }
}

export const sendOverHttp: Send = async (ops) => {
  let response: Response;
  try {
    response = await fetch("/api/campo/sync", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ops }),
    });
  } catch {
    return { kind: "offline" };
  }
  if (response.status === 401) return { kind: "signed-out" };
  if (!response.ok) return { kind: "error" };
  const body = (await response.json()) as { results: OpResult[] };
  return { kind: "ok", results: body.results };
};
