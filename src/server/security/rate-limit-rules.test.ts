import { describe, expect, it } from "vitest";
import { rateLimitChecks } from "./rate-limit-rules";

describe("rateLimitChecks", () => {
  it("login conta por IP e por e-mail", () => {
    const checks = rateLimitChecks("login", { ip: "200.1.2.3", email: "Ana@Exemplo.com " });
    expect(checks.map((c) => c.key.split(":").slice(0, 2).join(":"))).toEqual([
      "login:ip",
      "login:email",
    ]);
    expect(checks[1]).toMatchObject({ limit: 8, windowSeconds: 900 });
  });
  it("e-mail não fica em texto no banco e não diferencia maiúsculas", () => {
    const [, a] = rateLimitChecks("login", { ip: "1.1.1.1", email: "ana@exemplo.com" });
    const [, b] = rateLimitChecks("login", { ip: "1.1.1.1", email: " ANA@exemplo.com" });
    expect(a.key).toBe(b.key);
    expect(a.key).not.toContain("ana");
  });
  it("sem o identificador, a regra é pulada (ex.: IP desconhecido)", () => {
    expect(rateLimitChecks("login", { email: "a@b.co" })).toHaveLength(1);
  });
  it("convite conta por pessoa e por empresa", () => {
    expect(rateLimitChecks("invite", { user: "u1", org: "o1" })).toHaveLength(2);
  });
  it("proposta pública: aceitar e pedir ajuste contam por IP e por link; endereço errado só por IP", () => {
    expect(rateLimitChecks("quote-accept", { ip: "1.1.1.1", link: "abc" })).toHaveLength(2);
    expect(rateLimitChecks("quote-adjust", { ip: "1.1.1.1", link: "abc" })).toHaveLength(2);
    expect(rateLimitChecks("quote-miss", { ip: "1.1.1.1", link: "abc" })).toHaveLength(1);
    const [, byLink] = rateLimitChecks("quote-accept", { ip: "1.1.1.1", link: "abc" });
    expect(byLink.key).not.toContain("abc");
  });
});
