import { createHash, randomUUID } from "node:crypto";
import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
const { hashLinkToken, QUOTE_TOKEN_RE, signLinkToken } = await import("./token");

const SECRET = "a".repeat(64);

describe("token do link da proposta", () => {
  it("tem 43 caracteres seguros para URL e é sempre o mesmo para o mesmo link", () => {
    const id = randomUUID();
    const token = signLinkToken(id, SECRET);
    expect(token).toMatch(QUOTE_TOKEN_RE);
    expect(signLinkToken(id, SECRET)).toBe(token);
  });
  it("links diferentes e chaves diferentes dão tokens diferentes", () => {
    const a = randomUUID();
    const b = randomUUID();
    expect(signLinkToken(a, SECRET)).not.toBe(signLinkToken(b, SECRET));
    expect(signLinkToken(a, SECRET)).not.toBe(signLinkToken(a, "b".repeat(64)));
  });
  it("o banco recebe só o sha256 em hexadecimal (mesmo que as funções public_quote_* calculam)", () => {
    const token = signLinkToken(randomUUID(), SECRET);
    const hash = hashLinkToken(token);
    expect(hash).toBe(createHash("sha256").update(token).digest("hex"));
    expect(hash).toMatch(/^[0-9a-f]{64}$/);
    expect(hash).not.toContain(token);
  });
  it("o formato recusa token curto, longo ou com caracteres de fora", () => {
    for (const bad of [
      "",
      "abc",
      "a".repeat(42),
      "a".repeat(44),
      `${"a".repeat(42)}!`,
      `${"a".repeat(42)}/`,
    ]) {
      expect(QUOTE_TOKEN_RE.test(bad), bad).toBe(false);
    }
  });
});
