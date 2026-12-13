// @vitest-environment node
import { describe, expect, it, vi } from "vitest";
import { handleSync, type SyncDeps } from "./sync";

const op = {
  opId: "0b000000-0000-4000-8000-000000000001",
  kind: "field_log",
  action: "create",
  entityId: "0e000000-0000-4000-8000-000000000001",
  jobId: "00000000-0000-4000-8000-000000000001",
  baseVersion: null,
  data: { day: "2026-12-12", hectares: 86 },
};

const request = (body: unknown, headers: Record<string, string> = {}) =>
  new Request("http://app.local/api/campo/sync", {
    method: "POST",
    headers: { origin: "http://app.local", "content-type": "application/json", ...headers },
    body: typeof body === "string" ? body : JSON.stringify(body),
  });

function deps(patch: Partial<SyncDeps> = {}) {
  const apply = vi.fn(async () => ({ status: "applied" as const, record: { version: 1 } }));
  return {
    siteUrl: "http://app.local",
    userId: async () => "u1",
    withinLimit: async () => true,
    apply,
    ...patch,
  };
}

describe("POST /api/campo/sync", () => {
  it("aplica as operações em ordem e devolve o id de cada uma", async () => {
    const d = deps();
    const res = await handleSync(request({ ops: [op] }), d);
    expect(res.status).toBe(200);
    expect(res.headers.get("cache-control")).toBe("private, no-store");
    expect(await res.json()).toEqual({
      results: [{ opId: op.opId, status: "applied", record: { version: 1 } }],
    });
    expect(d.apply).toHaveBeenCalledWith(op);
  });
  it("recusa pedido vindo de outro site, sem tocar no banco", async () => {
    const d = deps();
    for (const origin of ["http://outro.local", ""]) {
      expect((await handleSync(request({ ops: [op] }, { origin }), d)).status).toBe(403);
    }
    expect(d.apply).not.toHaveBeenCalled();
  });
  it("sem sessão: 401", async () => {
    const res = await handleSync(request({ ops: [op] }), deps({ userId: async () => null }));
    expect(res.status).toBe(401);
  });
  it("muitos envios seguidos: 429", async () => {
    const res = await handleSync(request({ ops: [op] }), deps({ withinLimit: async () => false }));
    expect(res.status).toBe(429);
  });
  it("corpo grande demais: 413; corpo que não é o lote esperado: 400", async () => {
    expect((await handleSync(request("x".repeat(300_000)), deps())).status).toBe(413);
    expect((await handleSync(request("{"), deps())).status).toBe(400);
    expect((await handleSync(request({ ops: [] }), deps())).status).toBe(400);
  });
  it("uma operação inválida é recusada sozinha; as outras entram", async () => {
    const d = deps();
    const bad = { ...op, opId: "0b000000-0000-4000-8000-000000000002", data: { hectares: -1 } };
    const res = await handleSync(request({ ops: [bad, op] }), d);
    const { results } = await res.json();
    expect(results[0]).toEqual({ opId: bad.opId, status: "rejected", reason: "invalid" });
    expect(results[1].status).toBe("applied");
    expect(d.apply).toHaveBeenCalledTimes(1);
  });
  it("falha do banco no meio: responde o que já entrou e para (o resto é reenviado)", async () => {
    let calls = 0;
    const d = deps({
      apply: async () => {
        if ((calls += 1) > 1) throw new Error("banco fora");
        return { status: "applied", record: {} };
      },
    });
    const second = { ...op, opId: "0b000000-0000-4000-8000-000000000002" };
    const { results } = await (await handleSync(request({ ops: [op, second] }), d)).json();
    expect(results).toHaveLength(1);
  });
});
