import { describe, expect, it, vi } from "vitest";
import { renderWithIntl as render } from "@/test/render";
import { Turnstile } from "./turnstile";

// O script da Cloudflare não é baixado nos testes.
vi.mock("next/script", () => ({ default: () => null }));

describe("Turnstile", () => {
  it("sem chave de site não renderiza nada", () => {
    const { container } = render(<Turnstile siteKey={undefined} />);
    expect(container.innerHTML).toBe("");
  });
  it("com chave, envia o token num campo oculto do formulário", () => {
    const { container } = render(<Turnstile siteKey="1x00000000000000000000AA" />);
    const input = container.querySelector('input[name="captchaToken"]');
    expect(input).not.toBeNull();
    expect(input?.getAttribute("type")).toBe("hidden");
  });
});
