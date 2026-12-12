import fc from "fast-check";
import { describe, expect, it } from "vitest";
import {
  availableTransitions,
  canDelete,
  canEditInputs,
  canTransition,
  isForward,
  isFrozen,
  isPrevistoLocked,
  JOB_STATUSES,
  transitionOf,
  usesApprovedSnapshot,
  type JobRole,
  type JobStatus,
} from "./status";

const all = JOB_STATUSES.flatMap((f) => JOB_STATUSES.map((t) => [f, t] as const));
const pairs = (role: JobRole) =>
  all.filter(([f, t]) => canTransition(f, t, role)).map(([f, t]) => `${f}>${t}`);

describe("situação do serviço: matriz inteira (a mesma do banco, supabase/tests/080)", () => {
  it("membro: 8 mudanças", () => {
    expect(pairs("member").sort()).toEqual(
      [
        "approved>in_progress",
        "approved>quoted",
        "draft>cancelled",
        "draft>quoted",
        "in_progress>done",
        "quoted>approved",
        "quoted>cancelled",
        "quoted>draft",
      ].sort(),
    );
  });

  it("titular/admin: as 8 do membro mais 8", () => {
    expect(pairs("admin").sort()).toEqual(
      [
        "approved>cancelled",
        "approved>in_progress",
        "approved>quoted",
        "cancelled>draft",
        "closed>done",
        "done>cancelled",
        "done>closed",
        "done>in_progress",
        "draft>cancelled",
        "draft>quoted",
        "in_progress>approved",
        "in_progress>cancelled",
        "in_progress>done",
        "quoted>approved",
        "quoted>cancelled",
        "quoted>draft",
      ].sort(),
    );
  });

  it("ninguém muda para a mesma situação nem pula etapa", () => {
    for (const s of JOB_STATUSES) expect(transitionOf(s, s)).toBeNull();
    expect(transitionOf("draft", "approved")).toBeNull();
    expect(transitionOf("draft", "in_progress")).toBeNull();
    expect(transitionOf("approved", "closed")).toBeNull();
  });

  it("pede motivo ao cancelar e ao reabrir; guarda a foto só para frente", () => {
    for (const [f, t] of all) {
      const tr = transitionOf(f, t);
      if (!tr) continue;
      const reopen = ["in_progress>approved", "done>in_progress", "closed>done", "cancelled>draft"];
      expect(tr.needsNote, `${f}>${t}`).toBe(t === "cancelled" || reopen.includes(`${f}>${t}`));
      const snap = ["draft>quoted", "quoted>approved", "in_progress>done", "done>closed"];
      expect(tr.snapshot, `${f}>${t}`).toBe(snap.includes(`${f}>${t}`));
      expect(tr.needsClient).toBe(f === "draft" && t === "quoted");
    }
  });

  it("a tela oferece só o que o papel pode, para frente primeiro e cancelar por último", () => {
    expect(availableTransitions("draft", "member").map((t) => t.to)).toEqual([
      "quoted",
      "cancelled",
    ]);
    expect(availableTransitions("approved", "member").map((t) => t.to)).toEqual([
      "in_progress",
      "quoted",
    ]);
    expect(availableTransitions("approved", "admin").map((t) => t.to)).toEqual([
      "in_progress",
      "quoted",
      "cancelled",
    ]);
    expect(availableTransitions("done", "member")).toEqual([]);
    expect(availableTransitions("done", "admin").map((t) => t.to)).toEqual([
      "closed",
      "in_progress",
      "cancelled",
    ]);
    expect(availableTransitions("cancelled", "member")).toEqual([]);
    expect(availableTransitions("cancelled", "admin").map((t) => t.to)).toEqual(["draft"]);
  });
});

describe("travas por situação", () => {
  it("o previsto trava de 'Em andamento' em diante", () => {
    expect(JOB_STATUSES.filter(isPrevistoLocked)).toEqual([
      "in_progress",
      "done",
      "closed",
      "cancelled",
    ]);
    expect(JOB_STATUSES.filter(canEditInputs)).toEqual(["draft", "quoted", "approved"]);
  });

  it("tudo trava em fechado e cancelado", () => {
    expect(JOB_STATUSES.filter(isFrozen)).toEqual(["closed", "cancelled"]);
  });

  it("só rascunho pode ser excluído", () => {
    expect(JOB_STATUSES.filter(canDelete)).toEqual(["draft"]);
  });

  it("de aprovado em diante usa a foto da aprovação (cancelado só se foi aprovado antes)", () => {
    expect(JOB_STATUSES.filter((s) => usesApprovedSnapshot(s, true))).toEqual([
      "approved",
      "in_progress",
      "done",
      "closed",
      "cancelled",
    ]);
    expect(JOB_STATUSES.filter((s) => usesApprovedSnapshot(s, false))).toEqual([
      "approved",
      "in_progress",
      "done",
      "closed",
    ]);
  });

  it("para frente = rascunho → … → fechado", () => {
    expect(isForward("draft", "quoted")).toBe(true);
    expect(isForward("quoted", "draft")).toBe(false);
    expect(isForward("draft", "cancelled")).toBe(false);
  });
});

describe("propriedades: nenhuma sequência chega a um estado proibido", () => {
  const walk = (role: JobRole, picks: number[]) => {
    let s: JobStatus = "draft";
    const path: JobStatus[] = [s];
    for (const p of picks) {
      const next = availableTransitions(s, role);
      if (next.length === 0) break;
      s = next[p % next.length].to;
      path.push(s);
    }
    return path;
  };
  const picks = fc.array(fc.nat(50), { minLength: 0, maxLength: 60 });

  it("só com poderes de membro, o serviço nunca chega a fechado", () => {
    fc.assert(
      fc.property(picks, (p) => {
        expect(walk("member", p)).not.toContain("closed");
      }),
    );
  });

  it("membro que cancelou não volta (a saída de cancelado é do admin)", () => {
    fc.assert(
      fc.property(picks, (p) => {
        const path = walk("member", p);
        const i = path.indexOf("cancelled");
        if (i >= 0) expect(path.length).toBe(i + 1);
      }),
    );
  });

  it("fechado só aparece depois de concluído", () => {
    fc.assert(
      fc.property(picks, (p) => {
        const path = walk("admin", p);
        path.forEach((s, i) => {
          if (s === "closed") expect(path[i - 1]).toBe("done");
        });
      }),
    );
  });

  it("cancelar de aprovado em diante nunca é de membro", () => {
    for (const from of ["approved", "in_progress", "done", "closed"] as const) {
      expect(canTransition(from, "cancelled", "member")).toBe(false);
    }
  });
});
