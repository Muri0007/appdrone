import { describe, expect, it } from "vitest";
import { isRecentLogin, isSessionExpired, lastAuthenticatedAt, sessionStartedAt } from "./claims";

const DAY = 24 * 3600;
const now = 2_000_000_000;

describe("regras de sessão", () => {
  it("usa o horário do login (amr), não o do token renovado", () => {
    const claims = { sub: "u", iat: now, amr: [{ method: "password", timestamp: now - 5 * DAY }] };
    expect(sessionStartedAt(claims)).toBe(now - 5 * DAY);
    expect(isSessionExpired(claims, now)).toBe(false);
  });
  it("vence depois de 30 dias do login", () => {
    const claims = { sub: "u", amr: [{ method: "password", timestamp: now - 30 * DAY - 1 }] };
    expect(isSessionExpired(claims, now)).toBe(true);
  });
  it("exatamente 30 dias ainda vale", () => {
    expect(
      isSessionExpired({ sub: "u", amr: [{ method: "otp", timestamp: now - 30 * DAY }] }, now),
    ).toBe(false);
  });
  it("sem amr usa iat; sem nada, considera vencida", () => {
    expect(isSessionExpired({ sub: "u", iat: now - DAY }, now)).toBe(false);
    expect(isSessionExpired({ sub: "u" }, now)).toBe(true);
  });
  it("login recente: até 10 minutos, pelo método mais novo", () => {
    const claims = {
      sub: "u",
      amr: [
        { method: "password", timestamp: now - 20 * DAY },
        { method: "otp", timestamp: now - 9 * 60 },
      ],
    };
    expect(lastAuthenticatedAt(claims)).toBe(now - 9 * 60);
    expect(isRecentLogin(claims, now)).toBe(true);
    expect(
      isRecentLogin({ sub: "u", amr: [{ method: "otp", timestamp: now - 11 * 60 }] }, now),
    ).toBe(false);
    expect(isRecentLogin({ sub: "u" }, now)).toBe(false);
  });
  it("ignora horários inválidos", () => {
    expect(
      sessionStartedAt({ sub: "u", amr: [{ method: "x", timestamp: Number.NaN }], iat: now }),
    ).toBe(now);
  });
});
