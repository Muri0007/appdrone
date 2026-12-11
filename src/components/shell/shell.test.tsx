import { act, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { renderWithIntl } from "@/test/render";
import { isActive } from "./nav-items";
import { ShellStatusProvider, useShellStatus } from "./shell-status";
import { TopBar } from "./top-bar";

vi.mock("next/navigation", () => ({ usePathname: () => "/servicos/123" }));

function Opener() {
  const { setJob, setSave } = useShellStatus();
  return (
    <>
      <button onClick={() => setJob({ name: "Talhão 3 – Soja", pricePerHa: 120 })}>abrir</button>
      <button onClick={() => setSave("saving")}>salvando</button>
    </>
  );
}

describe("casca do app", () => {
  it("marca o item ativo também em subrotas", () => {
    expect(isActive("/servicos/123", "/servicos")).toBe(true);
    expect(isActive("/servicosx", "/servicos")).toBe(false);
    expect(isActive("/inicio", "/inicio")).toBe(true);
  });

  it("mostra a empresa sem serviço e o preço por hectare com serviço aberto", async () => {
    renderWithIntl(
      <ShellStatusProvider>
        <TopBar orgName="Sua empresa" />
        <Opener />
      </ShellStatusProvider>,
    );
    expect(screen.getByText("Sua empresa")).toBeInTheDocument();
    expect(screen.getByText("Abra um serviço para ver o preço por hectare")).toBeInTheDocument();
    await userEvent.click(screen.getByText("abrir"));
    expect(screen.getByText("Talhão 3 – Soja")).toBeInTheDocument();
    expect(screen.getByText(/R\$\s120,00/)).toBeInTheDocument();
    expect(screen.getByText("Salvo")).toBeInTheDocument();
    await userEvent.click(screen.getByText("salvando"));
    expect(screen.getByText("Salvando…")).toBeInTheDocument();
  });

  it("mostra 'Sem internet' quando o navegador fica offline, com texto (não só ícone)", () => {
    renderWithIntl(
      <ShellStatusProvider>
        <TopBar orgName="Sua empresa" />
      </ShellStatusProvider>,
    );
    act(() => {
      vi.spyOn(navigator, "onLine", "get").mockReturnValue(false);
      window.dispatchEvent(new Event("offline"));
    });
    expect(screen.getByText("Sem internet")).toBeInTheDocument();
    expect(screen.getByText("Sem internet – salvo no aparelho")).toBeInTheDocument();
  });
});
