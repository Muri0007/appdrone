import { describe, expect, it } from "vitest";
import messages from "../../messages/pt-BR.json";
import {
  ACCEPT_ERROR_CODES,
  INVITE_ERROR_CODES,
  INVITE_TOKEN_RE,
  invitationStatus,
  inviteSchema,
} from "./invitation";

describe("convites", () => {
  it("e-mail normalizado; papel só membro ou admin", () => {
    expect(inviteSchema.parse({ email: " Joao@Gmail.com ", role: "member" })).toEqual({
      email: "joao@gmail.com",
      role: "member",
    });
    expect(inviteSchema.safeParse({ email: "joao@gmail.com", role: "owner" }).success).toBe(false);
    expect(inviteSchema.safeParse({ email: "joao@", role: "admin" }).success).toBe(false);
  });
  it("situação pelo que aconteceu primeiro: usado > cancelado > vencido > pendente", () => {
    const now = new Date("2026-12-11T12:00:00Z");
    const base = { accepted_at: null, revoked_at: null, expires_at: "2026-12-18T12:00:00Z" };
    expect(invitationStatus(base, now)).toBe("pending");
    expect(invitationStatus({ ...base, expires_at: "2026-12-11T12:00:00Z" }, now)).toBe("expired");
    expect(invitationStatus({ ...base, revoked_at: "2026-12-10T00:00:00Z" }, now)).toBe("revoked");
    expect(invitationStatus({ ...base, accepted_at: "2026-12-10T00:00:00Z" }, now)).toBe("used");
  });
  it("token do link: 43 caracteres base64url", () => {
    expect(INVITE_TOKEN_RE.test("a".repeat(43))).toBe(true);
    expect(INVITE_TOKEN_RE.test("a".repeat(42))).toBe(false);
    expect(INVITE_TOKEN_RE.test(`${"a".repeat(42)}/`)).toBe(false);
  });
  it("todo código de erro tem texto", () => {
    for (const c of INVITE_ERROR_CODES) expect(messages.team.errors[c], c).toBeTruthy();
    for (const c of ACCEPT_ERROR_CODES) expect(messages.invite.errors[c], c).toBeTruthy();
  });
});
