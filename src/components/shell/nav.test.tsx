import { screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { renderWithIntl } from "@/test/render";
import { BottomNav } from "./nav";

vi.mock("next/navigation", () => ({ usePathname: () => "/campo" }));
const online = (value: boolean) => vi.spyOn(navigator, "onLine", "get").mockReturnValue(value);
afterEach(() => vi.restoreAllMocks());

describe("menu sem internet", () => {
  it("só o Campo continua abrindo, e a tela diz por quê", () => {
    online(false);
    renderWithIntl(<BottomNav />);
    expect(screen.getByText("Sem internet, só o Campo abre.")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Clientes/ })).toHaveAttribute("aria-disabled", "true");
    expect(screen.getByRole("link", { name: /Campo/ })).not.toHaveAttribute("aria-disabled");
  });
  it("com internet, nada muda", () => {
    online(true);
    renderWithIntl(<BottomNav />);
    expect(screen.queryByText("Sem internet, só o Campo abre.")).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Clientes/ })).not.toHaveAttribute("aria-disabled");
  });
});
