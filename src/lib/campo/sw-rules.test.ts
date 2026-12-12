import { describe, expect, it } from "vitest";
import { canCacheShell, isFieldShellRequest } from "./sw-rules";

const origin = "http://app.local";
const nav = (path: string) => ({ url: new URL(path, origin), mode: "navigate", origin });

describe("o que o service worker guarda como casca do campo", () => {
  it.each(["/campo", "/campo?s=abc"])("guarda a navegação para %s", (path) => {
    expect(isFieldShellRequest(nav(path))).toBe(true);
  });
  it.each(["/inicio", "/servicos/1", "/campox", "/mais/conta"])(
    "nunca guarda %s (tem dado da pessoa)",
    (path) => expect(isFieldShellRequest(nav(path))).toBe(false),
  );
  it("não confunde pedido de dados (não é navegação) com a casca", () => {
    expect(isFieldShellRequest({ ...nav("/campo"), mode: "cors" })).toBe(false);
  });
  it("não guarda outra origem", () => {
    expect(
      isFieldShellRequest({ url: new URL("http://outro.local/campo"), mode: "navigate", origin }),
    ).toBe(false);
  });
  it("só guarda resposta 200 que não veio de redirecionamento (tela de entrar não vira o campo)", () => {
    expect(canCacheShell({ status: 200, redirected: false })).toBe(true);
    expect(canCacheShell({ status: 200, redirected: true })).toBe(false);
    expect(canCacheShell({ status: 0, redirected: false })).toBe(false);
    expect(canCacheShell({ status: 500, redirected: false })).toBe(false);
  });
});
