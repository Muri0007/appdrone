import { describe, expect, it } from "vitest";
import { buildCsp } from "./csp";

describe("CSP (ADR-0014)", () => {
  it("produção: scripts só com nonce, sem unsafe-inline nem unsafe-eval em scripts", () => {
    const csp = buildCsp({ nonce: "abc", isDev: false, supabaseUrl: "https://x.supabase.co" });
    const script = csp.split("; ").find((d) => d.startsWith("script-src"));
    expect(script).toBe("script-src 'self' 'nonce-abc' 'strict-dynamic'");
    expect(csp).toContain("frame-ancestors 'none'");
    expect(csp).toContain("object-src 'none'");
    // O navegador não fala com o Supabase (ADR-0016): só imagens (logotipos) vêm de lá.
    expect(csp).toContain("connect-src 'self'; ");
    expect(csp).toContain("img-src 'self' blob: data: https://x.supabase.co");
    expect(csp).toContain("upgrade-insecure-requests");
  });
  it("libera só o iframe do Turnstile", () => {
    const csp = buildCsp({ nonce: "abc", isDev: false });
    expect(csp).toContain("frame-src https://challenges.cloudflare.com");
    expect(csp).toContain("default-src 'self'");
  });
  it("desenvolvimento: libera unsafe-eval (exigido pelo React) e websocket do recarregamento", () => {
    const csp = buildCsp({ nonce: "abc", isDev: true });
    expect(csp).toContain("'unsafe-eval'");
    expect(csp).toContain("ws:");
    expect(csp).not.toContain("upgrade-insecure-requests");
  });
});
