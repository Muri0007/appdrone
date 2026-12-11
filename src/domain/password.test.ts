import { describe, expect, it } from "vitest";
import { isCommonPassword, passwordIssues } from "./password";

describe("política de senha", () => {
  it("aceita senha longa e incomum, sem exigir símbolo ou maiúscula", () => {
    expect(passwordIssues("pulverizo talhao de soja")).toEqual([]);
    expect(passwordIssues("chuva-boa-em-marco")).toEqual([]);
  });
  it("recusa menos de 10 caracteres", () => {
    expect(passwordIssues("curta123")).toContain("too-short");
  });
  it("conta caracteres acentuados como um só", () => {
    expect(passwordIssues("ãéíõúçàêôü")).not.toContain("too-short");
  });
  it("recusa mais de 72 bytes (limite do bcrypt)", () => {
    expect(passwordIssues("a".repeat(30) + "b".repeat(43))).toContain("too-long");
  });
  it.each([
    "1234567890",
    "0987654321",
    "qwertyuiop",
    "Senha12345",
    "senha2026!!",
    "agrocusto2026",
    "aaaaaaaaaaaa",
    "abababababab",
    "abcdefghijk",
    "98765432109",
    "1q2w3e4r5t",
    "BRASIL12345",
    "55555556666",
    "65999887766",
    "01/01/1990!!",
  ])("recusa senha óbvia %s", (p) => {
    expect(isCommonPassword(p)).toBe(true);
  });
  it("recusa senha que contém o próprio e-mail", () => {
    expect(isCommonPassword("mariasouza2026", "maria.souza@exemplo.com")).toBe(true);
    expect(isCommonPassword("plantio de feijao", "maria.souza@exemplo.com")).toBe(false);
  });
});
