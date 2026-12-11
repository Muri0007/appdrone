import { createHash } from "node:crypto";
import { describe, expect, it, vi } from "vitest";
import { INVITE_TOKEN_RE } from "@/domain/invitation";

vi.mock("server-only", () => ({}));
const { hashInviteToken, newInviteToken } = await import("./invitations");

describe("token do convite", () => {
  it("é aleatório, no formato do link, e o banco recebe só o sha256", () => {
    const a = newInviteToken();
    const b = newInviteToken();
    expect(a.token).toMatch(INVITE_TOKEN_RE);
    expect(a.token).not.toBe(b.token);
    expect(a.hash).toBe(createHash("sha256").update(a.token).digest("hex"));
    expect(a.hash).toMatch(/^[0-9a-f]{64}$/);
    expect(hashInviteToken(a.token)).toBe(a.hash);
  });
});
