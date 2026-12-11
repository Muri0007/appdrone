import { describe, expect, it } from "vitest";
import { hardenCookie } from "./cookie-options";

const DAYS_30 = 30 * 24 * 3600;

describe("cookie de sessão", () => {
  it("sempre httpOnly, SameSite=Lax e path /", () => {
    const c = hardenCookie(
      { httpOnly: false, sameSite: "none", path: "/x" },
      "https://app.exemplo",
    );
    expect(c).toMatchObject({ httpOnly: true, sameSite: "lax", path: "/", secure: true });
  });
  it("Secure só em https (no local http o navegador recusaria)", () => {
    expect(hardenCookie({}, "http://localhost:3000").secure).toBe(false);
  });
  it("limita a validade a 30 dias (a biblioteca usa 400)", () => {
    expect(hardenCookie({ maxAge: 400 * 24 * 3600 }, "https://a").maxAge).toBe(DAYS_30);
    expect(hardenCookie(undefined, "https://a").maxAge).toBe(DAYS_30);
  });
  it("apagar cookie continua apagando", () => {
    expect(hardenCookie({ maxAge: 0 }, "https://a").maxAge).toBe(0);
  });
});
