import { describe, expect, it } from "vitest";
import { localPathFrom, safeNext } from "./safe-redirect";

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

describe("localPathFrom (destino que volta dos e-mails)", () => {
  const site = "http://localhost:3000";
  it("endereço completo do próprio site vira caminho", () => {
    expect(localPathFrom("http://localhost:3000/convite/abc", site)).toBe("/convite/abc");
    expect(localPathFrom("/convite/abc", site)).toBe("/convite/abc");
  });
  it("a raiz do site (sem destino pedido) conta como nenhum destino", () => {
    expect(localPathFrom("http://localhost:3000", site)).toBeUndefined();
    expect(localPathFrom("http://localhost:3000/", site)).toBeUndefined();
  });
  it("outro site ou lixo: nenhum destino", () => {
    expect(localPathFrom("https://site-falso.com/convite/abc", site)).toBeUndefined();
    expect(localPathFrom("http://localhost:3000.evil.com/x", site)).toBeUndefined();
    expect(localPathFrom("//evil.com", site)).toBeUndefined();
    expect(localPathFrom("javascript:alert(1)", site)).toBeUndefined();
    expect(localPathFrom("", site)).toBeUndefined();
    expect(localPathFrom(undefined, site)).toBeUndefined();
  });
});
