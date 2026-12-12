// @vitest-environment node
import "fake-indexeddb/auto";
import { beforeEach, describe, expect, it } from "vitest";
import type { FieldOp, OpResult } from "@/domain/campo/ops";
import { type FieldDb, openFieldDb } from "./db";
import {
  applyPackage,
  deleteRecord,
  discardOp,
  pendingCount,
  resolveConflict,
  saveRecord,
} from "./outbox";
import { flush, type Send } from "./sync";

const JOB = "00000000-0000-4000-8000-000000000001";
const ID = "0e000000-0000-4000-8000-000000000001";
const OTHER = "0e000000-0000-4000-8000-000000000002";
let n = 0;
let db: FieldDb;
beforeEach(() => {
  db = openFieldDb(`u${(n += 1)}`);
});

const day = (data: Record<string, unknown>) => ({
  kind: "field_log" as const,
  id: ID,
  jobId: JOB,
  data,
});
const row = (data: Record<string, unknown>, version: number, id = ID) => ({
  id,
  version,
  day: "2026-12-12",
  hectares: 0,
  notes: "",
  deleted_at: null,
  ...data,
});

/** Servidor falso: responde cada operação com o que o teste mandar e guarda o que recebeu. */
function server(reply: (op: FieldOp) => Omit<OpResult, "opId">) {
  const sent: FieldOp[] = [];
  const send: Send = async (ops) => {
    sent.push(...ops);
    return { kind: "ok", results: ops.map((op) => ({ opId: op.opId, ...reply(op) })) };
  };
  return { sent, send };
}
const applied = (version: number) => (op: FieldOp) => ({
  status: "applied" as const,
  record: row(op.data, version),
});
const record = () => db.records.get(`field_log:${ID}`);
const ops = () => db.ops.orderBy("seq").toArray();

describe("fila do campo", () => {
  it("lançar guarda no aparelho e fica pendente", async () => {
    await saveRecord(db, day({ day: "2026-12-12", hectares: 86 }));
    expect((await record())?.data.hectares).toBe(86);
    expect(await pendingCount(db)).toBe(1);
  });

  it("envia em ordem: criar e depois editar com a versão que o servidor devolveu", async () => {
    await saveRecord(db, day({ day: "2026-12-12", hectares: 86 }));
    await saveRecord(db, day({ day: "2026-12-12", hectares: 90 }));
    let version = 0;
    const s = server((op) => applied((version += 1))(op));
    await flush(db, s.send);
    expect(s.sent.map((o) => [o.action, o.baseVersion])).toEqual([
      ["create", null],
      ["update", 1],
    ]);
    expect(s.sent[1].data).toEqual({ hectares: 90 });
    expect(await pendingCount(db)).toBe(0);
    expect((await record())?.version).toBe(2);
  });

  it("sem internet não perde nada, e o reenvio usa o mesmo id de operação", async () => {
    await saveRecord(db, day({ day: "2026-12-12", hectares: 86 }));
    const tried: string[] = [];
    const offline: Send = async (list) => {
      tried.push(...list.map((o) => o.opId));
      return { kind: "offline" };
    };
    expect((await flush(db, offline)).status).toBe("offline");
    expect(await pendingCount(db)).toBe(1);
    const s = server(applied(1));
    await flush(db, s.send);
    expect(s.sent[0].opId).toBe(tried[0]);
    expect(await pendingCount(db)).toBe(0);
  });

  it("apagar o que nunca foi enviado só tira do aparelho", async () => {
    await saveRecord(db, day({ day: "2026-12-12" }));
    await deleteRecord(db, "field_log", ID);
    expect(await record()).toBeUndefined();
    expect(await pendingCount(db)).toBe(0);
  });

  it("apagar o que talvez já tenha chegado no servidor manda apagar depois", async () => {
    await saveRecord(db, day({ day: "2026-12-12" }));
    await flush(db, async () => ({ kind: "offline" }));
    await deleteRecord(db, "field_log", ID);
    const s = server((op) => ({
      status: "applied",
      // O banco devolve o registro com `deleted_at` quando apaga.
      record: op.action === "create" ? row({}, 1) : row({ deleted_at: "2026-12-12T12:00:00Z" }, 2),
    }));
    await flush(db, s.send);
    expect(s.sent.map((o) => o.action)).toEqual(["create", "delete"]);
    expect(await record()).toBeUndefined();
  });

  const synced = async (data: Record<string, unknown>) =>
    applyPackage(db, {
      jobs: [],
      records: [
        {
          kind: "field_log",
          id: ID,
          jobId: JOB,
          version: 1,
          data: { day: "2026-12-12", hectares: 80, notes: "", ...data },
        },
      ],
    });

  it("o pacote do servidor não passa por cima do que ainda não foi enviado", async () => {
    await synced({});
    await saveRecord(db, day({ hectares: 86 }));
    await synced({ hectares: 70 });
    expect((await record())?.data.hectares).toBe(86);
    expect((await record())?.version).toBe(1);
  });

  it("conflito em campos diferentes se resolve sozinho e reenvia", async () => {
    await synced({});
    await saveRecord(db, day({ hectares: 86 }));
    let first = true;
    const s = server(() => {
      if (first) {
        first = false;
        return {
          status: "conflict",
          reason: "version",
          record: row({ hectares: 80, notes: "vento" }, 2),
        };
      }
      return { status: "applied", record: row({ hectares: 86, notes: "vento" }, 3) };
    });
    await flush(db, s.send);
    expect(s.sent[1]).toMatchObject({ action: "update", baseVersion: 2, data: { hectares: 86 } });
    expect(s.sent[1].opId).not.toBe(s.sent[0].opId);
    expect((await record())?.data).toMatchObject({ hectares: 86, notes: "vento" });
    expect(await pendingCount(db)).toBe(0);
  });

  it("mesmo campo dos dois lados: para, pergunta e segue com a escolha", async () => {
    await synced({});
    await saveRecord(db, day({ hectares: 86 }));
    const conflict = server(() => ({
      status: "conflict",
      reason: "version",
      record: row({ hectares: 90 }, 2),
    }));
    await flush(db, conflict.send);
    expect(conflict.sent).toHaveLength(1);
    const [op] = await ops();
    expect(op.state).toBe("conflict");
    expect(op.conflicts).toEqual([{ field: "hectares", server: 90, mine: 86 }]);

    await resolveConflict(db, op.seq!, { hectares: "mine" });
    const s = server(applied(3));
    await flush(db, s.send);
    expect(s.sent[0]).toMatchObject({ baseVersion: 2, data: { hectares: 86 } });
    expect(await pendingCount(db)).toBe(0);
  });

  it("o mesmo dia lançado em outro aparelho vira uma edição daquele lançamento", async () => {
    await saveRecord(db, day({ day: "2026-12-12", hectares: 86 }));
    const s = server((op) =>
      op.action === "create"
        ? { status: "conflict", reason: "day_taken", record: row({ notes: "outro" }, 4, OTHER) }
        : { status: "applied", record: row({ hectares: 86, notes: "outro" }, 5, OTHER) },
    );
    await flush(db, s.send);
    expect(s.sent[1]).toMatchObject({ action: "update", entityId: OTHER, baseVersion: 4 });
    expect(await record()).toBeUndefined();
    expect((await db.records.get(`field_log:${OTHER}`))?.data).toMatchObject({
      hectares: 86,
      notes: "outro",
    });
  });

  it("editar o que foi apagado no servidor pergunta; 'o meu' recria", async () => {
    await synced({});
    await saveRecord(db, day({ hectares: 86 }));
    await flush(
      db,
      server(() => ({ status: "conflict", reason: "deleted", record: row({}, 2) })).send,
    );
    const [op] = await ops();
    await resolveConflict(db, op.seq!, "mine");
    const s = server((o) => ({ status: "applied", record: row(o.data, 1, o.entityId) }));
    await flush(db, s.send);
    expect(s.sent[0].action).toBe("create");
    expect(s.sent[0].entityId).not.toBe(ID);
    expect(s.sent[0].data).toMatchObject({ day: "2026-12-12", hectares: 86 });
  });

  it("recusado fica guardado com o motivo e não trava os outros lançamentos", async () => {
    await saveRecord(db, day({ day: "2026-12-12", hectares: 86 }));
    await saveRecord(db, { ...day({ day: "2026-12-11" }), id: OTHER });
    const s = server((op) =>
      op.entityId === ID
        ? { status: "rejected", reason: "job_not_open" }
        : { status: "applied", record: row(op.data, 1, OTHER) },
    );
    await flush(db, s.send);
    const left = await ops();
    expect(left).toHaveLength(1);
    expect(left[0]).toMatchObject({ state: "rejected", reason: "job_not_open" });
    expect((await record())?.data.hectares).toBe(86);
  });

  it("sessão vencida: nada se perde", async () => {
    await saveRecord(db, day({ day: "2026-12-12" }));
    expect((await flush(db, async () => ({ kind: "signed-out" }))).status).toBe("signed-out");
    expect(await pendingCount(db)).toBe(1);
  });
});

describe("descartar o que não foi aceito", () => {
  it("o que nunca chegou some do aparelho", async () => {
    await saveRecord(db, day({ day: "2026-12-12" }));
    await flush(db, server(() => ({ status: "rejected", reason: "job_not_open" })).send);
    const [op] = await ops();
    await discardOp(db, op.seq!);
    expect(await record()).toBeUndefined();
    expect(await pendingCount(db)).toBe(0);
  });
  it("o que já existia volta a ser a cópia do servidor", async () => {
    await applyPackage(db, {
      jobs: [],
      records: [{ kind: "field_log", id: ID, jobId: JOB, version: 1, data: { hectares: 80 } }],
    });
    await saveRecord(db, day({ hectares: 86 }));
    await flush(db, server(() => ({ status: "rejected", reason: "job_not_open" })).send);
    const [op] = await ops();
    await discardOp(db, op.seq!);
    expect((await record())?.data.hectares).toBe(80);
    expect(await pendingCount(db)).toBe(0);
  });
});
