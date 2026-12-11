import { describe, expect, it } from "vitest";
import { maskEmail } from "./mask";

describe("maskEmail", () => {
  it.each([
    ["maria@exemplo.com", "ma***@exemplo.com"],
    ["jo@gmail.com", "j***@gmail.com"],
    ["a@b.co", "a***@b.co"],
    ["sem-arroba", "***"],
  ])("%s → %s", (input, expected) => expect(maskEmail(input)).toBe(expected));
});
