import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.mock("next-intl/server", () => ({ getTranslations: vi.fn() }));

const { textToHtml } = await import("./mail");

describe("textToHtml", () => {
  it("escapa o que veio do cliente (nome e mensagem) e mantém as quebras de linha", () => {
    expect(textToHtml('Oi <b>"João"</b> & cia\nsegunda linha')).toBe(
      "<p>Oi &lt;b&gt;&quot;João&quot;&lt;/b&gt; &amp; cia<br>segunda linha</p>",
    );
  });
  it("linha em branco separa parágrafos", () => {
    expect(textToHtml("um\n\ndois")).toBe("<p>um</p><p>dois</p>");
  });
  it("não deixa passar script nem atributo", () => {
    expect(textToHtml('<img src=x onerror="alert(1)">')).not.toContain("<img");
  });
});
