/*
 * Fila de envio do campo (F7, decisões 6 e 7). Cada ação da pessoa vira uma operação imutável; a versão do servidor é
 * preenchida na hora do envio. Nada é apagado sozinho: conflito e recusa esperam a pessoa.
 */
import { EMPTY_VALUES, EDITABLE_FIELDS, type FieldKind, type OpResult } from "@/domain/campo/ops";
import { type FieldValues, merge3 } from "@/domain/campo/merge";
import type { FieldDb, FieldJob, LocalOp, LocalRecord } from "./db";

export const recordKey = (kind: FieldKind, id: string) => `${kind}:${id}`;

type Input = { kind: FieldKind; id: string; jobId: string; data: FieldValues };
export type FieldPackage = {
  jobs: FieldJob[];
  records: (Input & { version: number })[];
};

const editable = (kind: FieldKind, row: FieldValues): FieldValues =>
  Object.fromEntries(
    EDITABLE_FIELDS[kind].filter((f) => row[f] !== undefined).map((f) => [f, row[f]]),
  );

const changes = (from: FieldValues, to: FieldValues): FieldValues =>
  Object.fromEntries(
    Object.entries(to).filter(([field, value]) => (from[field] ?? null) !== (value ?? null)),
  );

const opsOf = (db: FieldDb, key: string) => db.ops.where("key").equals(key).sortBy("seq");
const clearOps = (db: FieldDb, key: string) => db.ops.where("key").equals(key).delete();

async function queue(
  db: FieldDb,
  record: LocalRecord,
  action: LocalOp["action"],
  data: FieldValues,
  extra: Partial<LocalOp> = {},
) {
  await db.ops.add({
    key: record.key,
    opId: crypto.randomUUID(),
    kind: record.kind,
    action,
    entityId: record.id,
    jobId: record.jobId,
    data,
    state: "queued",
    attempted: false,
    createdAt: Date.now(),
    ...extra,
  });
}

/** Põe na fila o que falta para o servidor ficar igual ao aparelho. */
async function queueDifference(db: FieldDb, record: LocalRecord) {
  if (!record.base) return queue(db, record, "create", record.data);
  const data = changes(record.base, record.data);
  if (Object.keys(data).length > 0) await queue(db, record, "update", data);
}

export async function saveRecord(db: FieldDb, input: Input): Promise<void> {
  const key = recordKey(input.kind, input.id);
  await db.transaction("rw", db.records, db.ops, async () => {
    const old = await db.records.get(key);
    const data = { ...old?.data, ...editable(input.kind, input.data) };
    const record: LocalRecord = {
      key,
      kind: input.kind,
      id: input.id,
      jobId: input.jobId,
      data,
      base: old?.base ?? null,
      version: old?.version ?? null,
      deleted: false,
    };
    await db.records.put(record);
    const ops = await opsOf(db, key);
    // Recusado: o que a pessoa corrigiu substitui a operação recusada.
    if (!old || ops.some((op) => op.state === "rejected")) {
      await clearOps(db, key);
      return queueDifference(db, record);
    }
    const changed = changes(old.data, data);
    if (Object.keys(changed).length > 0) {
      await queue(db, record, "update", changed);
    }
  });
}

export async function deleteRecord(db: FieldDb, kind: FieldKind, id: string): Promise<void> {
  const key = recordKey(kind, id);
  await db.transaction("rw", db.records, db.ops, async () => {
    const record = await db.records.get(key);
    if (!record) return;
    const ops = await opsOf(db, key);
    const maybeSent = ops.some((op) => op.attempted && op.state !== "rejected");
    if (!record.base && !maybeSent) {
      await clearOps(db, key);
      return db.records.delete(key);
    }
    await db.records.update(key, { deleted: true });
    await db.ops.bulkDelete(ops.filter((op) => !op.attempted).map((op) => op.seq!));
    await queue(db, record, "delete", {});
  });
}

/** Desiste de um lançamento recusado: volta à cópia do servidor, ou some se nunca chegou lá. */
export async function discardOp(db: FieldDb, seq: number): Promise<void> {
  await db.transaction("rw", db.records, db.ops, async () => {
    const op = await db.ops.get(seq);
    if (!op) return;
    const record = await db.records.get(op.key);
    await clearOps(db, op.key);
    if (!record) return;
    if (!record.base) return db.records.delete(op.key);
    await db.records.put({ ...record, data: record.base, deleted: false });
  });
}

export const pendingCount = (db: FieldDb) => db.ops.count();

export async function applyPackage(db: FieldDb, pkg: FieldPackage): Promise<void> {
  await db.transaction("rw", db.records, db.ops, db.jobs, async () => {
    await db.jobs.clear();
    await db.jobs.bulkPut(pkg.jobs);
    const pending = new Set((await db.ops.toArray()).map((op) => op.key));
    const incoming = pkg.records
      .map((r) => ({
        key: recordKey(r.kind, r.id),
        kind: r.kind,
        id: r.id,
        jobId: r.jobId,
        data: editable(r.kind, r.data),
        base: editable(r.kind, r.data),
        version: r.version,
        deleted: false,
      }))
      .filter((r) => !pending.has(r.key));
    const keep = new Set([...pending, ...incoming.map((r) => r.key)]);
    const gone = (await db.records.toCollection().primaryKeys()).filter((k) => !keep.has(k));
    await db.records.bulkDelete(gone);
    await db.records.bulkPut(incoming);
  });
}

/** Passa a partir da cópia nova do servidor e põe na fila só o que ainda difere. */
async function rebase(
  db: FieldDb,
  record: LocalRecord,
  server: Record<string, unknown>,
  data: FieldValues,
) {
  const next = {
    ...record,
    base: editable(record.kind, server),
    version: Number(server.version),
    data,
    deleted: false,
  };
  await db.records.put(next);
  await clearOps(db, record.key);
  await queueDifference(db, next);
}

async function onApplied(db: FieldDb, op: LocalOp, server: Record<string, unknown>) {
  await db.ops.delete(op.seq!);
  const record = await db.records.get(op.key);
  if (!record) return;
  const rest = await opsOf(db, op.key);
  if (server.deleted_at && rest.length === 0) return db.records.delete(op.key);
  const base = editable(record.kind, server);
  await db.records.update(op.key, {
    base,
    version: Number(server.version),
    ...(rest.length === 0 ? { data: base, deleted: false } : {}),
  });
}

/** O mesmo dia já foi lançado (outro aparelho): o meu passa a ser uma edição daquele. */
async function adoptExisting(db: FieldDb, record: LocalRecord, server: Record<string, unknown>) {
  const id = String(server.id);
  const adopted: LocalRecord = { ...record, key: recordKey(record.kind, id), id };
  const start = { ...EMPTY_VALUES[record.kind], day: record.data.day };
  const theirs = editable(record.kind, server);
  const { merged, conflicts } = merge3(EDITABLE_FIELDS[record.kind], start, theirs, {
    ...start,
    ...record.data,
  });
  await db.records.delete(record.key);
  await clearOps(db, record.key);
  if (conflicts.length === 0) return rebase(db, adopted, server, merged);
  adopted.base = theirs;
  adopted.version = Number(server.version);
  await db.records.put(adopted);
  await queue(db, adopted, "update", changes(theirs, adopted.data), {
    state: "conflict",
    reason: "version",
    conflicts,
    server,
  });
}

export async function applyResult(db: FieldDb, result: OpResult): Promise<void> {
  await db.transaction("rw", db.records, db.ops, async () => {
    const op = await db.ops.where("opId").equals(result.opId).first();
    if (!op) return;
    if (result.status === "applied" && result.record) return onApplied(db, op, result.record);
    const record = await db.records.get(op.key);
    const server = result.record;
    if (result.status !== "conflict" || !record || !server) {
      await db.ops.update(op.seq!, { state: "rejected", reason: result.reason ?? "invalid" });
      return;
    }
    if (result.reason === "day_taken") return adoptExisting(db, record, server);

    let conflicts: LocalOp["conflicts"] = [];
    if (result.reason === "version" && op.action !== "delete") {
      const out = merge3(
        EDITABLE_FIELDS[record.kind],
        record.base ?? EMPTY_VALUES[record.kind],
        editable(record.kind, server),
        record.data,
      );
      if (out.conflicts.length === 0) return rebase(db, record, server, out.merged);
      conflicts = out.conflicts;
    }
    // Espera a pessoa; as operações seguintes deste registro já estão refletidas em `data`.
    await db.ops.bulkDelete(
      (await opsOf(db, op.key)).filter((o) => o.seq !== op.seq).map((o) => o.seq!),
    );
    await db.ops.update(op.seq!, {
      state: "conflict",
      reason: result.reason ?? "version",
      conflicts,
      server,
    });
  });
}

/**
 * A resposta da pessoa a um conflito: "server"/"mine" para o registro inteiro (apagar × editar) ou campo a campo.
 */
export async function resolveConflict(
  db: FieldDb,
  seq: number,
  choice: "server" | "mine" | Record<string, "server" | "mine">,
): Promise<void> {
  await db.transaction("rw", db.records, db.ops, async () => {
    const op = await db.ops.get(seq);
    const record = op && (await db.records.get(op.key));
    if (!op?.server || !record) return;
    const theirs = editable(record.kind, op.server);

    if (typeof choice === "string") {
      await clearOps(db, record.key);
      if (op.reason === "deleted") {
        await db.records.delete(record.key);
        if (choice === "server") return;
        // Apagado no servidor: o meu volta como um lançamento novo.
        const id = crypto.randomUUID();
        const fresh = {
          ...record,
          key: recordKey(record.kind, id),
          id,
          base: null,
          version: null,
          deleted: false,
        };
        await db.records.put(fresh);
        return queueDifference(db, fresh);
      }
      const version = Number(op.server.version);
      if (choice === "server") {
        return db.records.put({ ...record, data: theirs, base: theirs, version, deleted: false });
      }
      await db.records.put({ ...record, base: theirs, version });
      return queue(db, record, op.action, {});
    }

    const { merged } = merge3(
      EDITABLE_FIELDS[record.kind],
      record.base ?? EMPTY_VALUES[record.kind],
      theirs,
      record.data,
    );
    for (const { field } of op.conflicts ?? []) {
      merged[field] = choice[field] === "mine" ? record.data[field] : theirs[field];
    }
    await rebase(db, record, op.server, merged);
  });
}
