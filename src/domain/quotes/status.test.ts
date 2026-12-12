import { describe, expect, it } from "vitest";
import { JOB_STATUSES } from "@/domain/jobs/status";
import {
  canMarkRejected,
  canRenewLink,
  canStartNewVersion,
  canTransition,
  clientCanAccept,
  clientCanAdjust,
  displayStatus,
  jobAcceptsQuote,
  QUOTE_STATUSES,
} from "./status";

describe("situação da proposta: matriz inteira (a mesma do banco, supabase/tests/090)", () => {
  const all = QUOTE_STATUSES.flatMap((f) => QUOTE_STATUSES.map((t) => `${f}>${t}`));
  it("só estas 6 mudanças existem", () => {
    expect(all.filter((p) => canTransition(...(p.split(">") as [never, never]))).sort()).toEqual([
      "accepted>superseded",
      "draft>issued",
      "issued>accepted",
      "issued>rejected",
      "issued>superseded",
      "rejected>superseded",
    ]);
  });
  it("substituída e aceita não voltam atrás", () => {
    expect(canTransition("superseded", "issued")).toBe(false);
    expect(canTransition("accepted", "rejected")).toBe(false);
    expect(canTransition("issued", "draft")).toBe(false);
  });
});

describe("expirada é calculada pela data (sem robô)", () => {
  it("emitida até o fim do dia da validade ainda vale", () => {
    expect(displayStatus("issued", "2026-12-19", "2026-12-12")).toBe("issued");
    expect(displayStatus("issued", "2026-12-19", "2026-12-19")).toBe("issued");
    expect(displayStatus("issued", "2026-12-19", "2026-12-20")).toBe("expired");
  });
  it("só a emitida expira; as outras situações ficam como estão", () => {
    for (const s of ["draft", "accepted", "rejected", "superseded"] as const) {
      expect(displayStatus(s, "2020-01-01", "2026-12-12")).toBe(s);
    }
    expect(displayStatus("issued", null, "2026-12-12")).toBe("issued");
  });
});

describe("o que cada lado pode fazer", () => {
  it("cliente: aceita só emitida (dentro da validade); pede ajuste também vencida", () => {
    expect(clientCanAccept("issued")).toBe(true);
    for (const s of ["expired", "accepted", "rejected", "superseded", "draft"] as const) {
      expect(clientCanAccept(s)).toBe(false);
    }
    expect(clientCanAdjust("issued")).toBe(true);
    expect(clientCanAdjust("expired")).toBe(true);
    for (const s of ["accepted", "rejected", "superseded", "draft"] as const) {
      expect(clientCanAdjust(s)).toBe(false);
    }
  });
  it("dono: recusa emitida ou vencida; nova versão só com o serviço aceitando proposta e sem rascunho", () => {
    expect(canMarkRejected("issued")).toBe(true);
    expect(canMarkRejected("expired")).toBe(true);
    expect(canMarkRejected("accepted")).toBe(false);
    expect(
      jobAcceptsQuote("draft") && jobAcceptsQuote("quoted") && jobAcceptsQuote("approved"),
    ).toBe(true);
    expect(JOB_STATUSES.filter(jobAcceptsQuote)).toEqual(["draft", "quoted", "approved"]);
    expect(canStartNewVersion("accepted", "quoted", false)).toBe(true);
    expect(canStartNewVersion("rejected", "approved", false)).toBe(true);
    expect(canStartNewVersion("accepted", "in_progress", false)).toBe(false);
    expect(canStartNewVersion("issued", "quoted", true)).toBe(false);
    expect(canStartNewVersion("superseded", "quoted", false)).toBe(false);
    expect(canStartNewVersion("draft", "quoted", false)).toBe(false);
  });
  it("link novo: só de proposta viva", () => {
    expect(canRenewLink("issued")).toBe(true);
    expect(canRenewLink("expired")).toBe(true);
    expect(canRenewLink("superseded")).toBe(false);
    expect(canRenewLink("draft")).toBe(false);
  });
});
