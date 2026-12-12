import { describe, expect, it } from "vitest";
import { decideRoute, isAuthPage, isPublicPath } from "./routes";

describe("rotas públicas e protegidas", () => {
  it.each([
    "/",
    "/entrar",
    "/entrar/codigo",
    "/criar-conta",
    "/auth/confirmar",
    "/convite/abc",
    "/p/abc",
    "/p/abc/pdf",
    "/serwist/sw.js",
    "/manifest.webmanifest",
    "/termos",
  ])("%s é pública", (p) => expect(isPublicPath(p)).toBe(true));
  it.each([
    "/inicio",
    "/servicos",
    "/mais/conta",
    "/boas-vindas",
    "/nova-senha",
    "/entrarx",
    "/convites",
    "/pagina",
    "/proposta/abc",
  ])("%s exige login", (p) => expect(isPublicPath(p)).toBe(false));
  it("telas de entrada", () => {
    expect(isAuthPage("/entrar")).toBe(true);
    expect(isAuthPage("/convite/abc")).toBe(false);
  });
});

describe("decideRoute", () => {
  const base = { search: "", hasSession: false, sessionExpired: false };
  it("sem sessão em rota protegida: vai para /entrar guardando o destino", () => {
    expect(decideRoute({ ...base, pathname: "/servicos", search: "?a=1" })).toEqual({
      type: "redirect",
      to: "/entrar?next=%2Fservicos%3Fa%3D1",
    });
  });
  it("sem sessão em rota pública: segue", () => {
    expect(decideRoute({ ...base, pathname: "/entrar" })).toEqual({ type: "next" });
  });
  it("com sessão na tela de entrar: vai para o início", () => {
    expect(decideRoute({ ...base, pathname: "/entrar", hasSession: true })).toEqual({
      type: "redirect",
      to: "/inicio",
    });
  });
  it("com sessão no convite: segue (precisa aceitar logado)", () => {
    expect(decideRoute({ ...base, pathname: "/convite/x", hasSession: true })).toEqual({
      type: "next",
    });
  });
  it("sessão vencida (30 dias): pede login de novo, em qualquer rota", () => {
    expect(
      decideRoute({ ...base, pathname: "/inicio", hasSession: true, sessionExpired: true }),
    ).toEqual({ type: "redirect", to: "/entrar?motivo=sessao-expirada" });
  });
});
