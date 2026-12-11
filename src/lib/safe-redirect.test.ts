import { describe, expect, it } from "vitest";
import { safeNext } from "./safe-redirect";

describe("safeNext (sem redirecionamento aberto)", () => {
  it.each([
    ["/servicos", "/servicos"],
    ["/servicos?aba=2#topo", "/servicos?aba=2#topo"],
    ["/mais/conta", "/mais/conta"],
  ])("aceita caminho interno %s", (input, expected) => {
    expect(safeNext(input)).toBe(expected);
  });

  it.each([
    null,
    undefined,
    "",
    "https://site-falso.com",
    "//site-falso.com",
    "/\\site-falso.com",
    "\\\\site-falso.com",
    "javascript:alert(1)",
    "servicos",
    "/\tservicos",
    "/servicos\n",
    `/${"a".repeat(600)}`,
  ])("recusa %s e volta para o início", (input) => {
    expect(safeNext(input)).toBe("/inicio");
  });

  it("usa o destino padrão informado", () => {
    expect(safeNext("https://x.com", "/boas-vindas")).toBe("/boas-vindas");
  });
});
