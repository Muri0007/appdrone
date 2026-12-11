import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { renderWithIntl } from "@/test/render";
import { ItemList, type ListItem } from "./item-list";

const refresh = vi.fn();
vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn(), refresh }) }));
const saveItem = vi.fn();
const seed = vi.fn();
vi.mock("@/server/actions/equipment", () => ({
  saveListItemAction: (input: unknown) => saveItem(input),
  seedListAction: (input: unknown) => seed(input),
  removeItemAction: vi.fn(),
  restoreItemAction: vi.fn(),
}));

const item: ListItem = {
  id: "p1",
  values: { name: "Macacão", price: 120, lifeDays: 120, buyForJob: false, quantityPerPerson: 1 },
  flags: ["price", "lifeDays"],
  updatedAt: "2026-12-11T10:00:00Z",
  cost: 1,
};
const norm = (el: HTMLElement) => (el.textContent ?? "").replace(/\s/g, " ");

beforeEach(() => {
  saveItem.mockReset();
  seed.mockReset();
  refresh.mockReset();
  saveItem.mockResolvedValue({ status: "success", id: "p1", updatedAt: "x", flags: [] });
  seed.mockResolvedValue({ status: "success" });
});

describe("ItemList (EPIs)", () => {
  it("sem itens mostra o estado vazio com a lista da planilha", async () => {
    const user = userEvent.setup();
    renderWithIntl(<ItemList kind="ppe" items={[]} total={0} canEdit max={40} />);
    expect(screen.getByText("Nenhum EPI cadastrado")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Começar pela lista da planilha" }));
    await waitFor(() => expect(seed).toHaveBeenCalledWith({ kind: "ppe" }));
    expect(refresh).toHaveBeenCalled();
  });

  it("mostra o custo de cada item, a marca de exemplo e o total", () => {
    renderWithIntl(<ItemList kind="ppe" items={[item]} total={1} canEdit max={40} />);
    const list = screen.getByRole("list");
    expect(norm(list)).toContain("Macacão");
    expect(norm(list)).toContain("R$ 1,00");
    expect(within(list).getByText("Exemplo")).toBeInTheDocument();
    expect(screen.getByText(/1 de 1 itens ainda tem valores de exemplo/)).toBeInTheDocument();
    expect(norm(document.body)).toContain("R$ 1,00 por pessoa por dia de campo");
  });

  it("abre o item, salva e atualiza a lista", async () => {
    const user = userEvent.setup();
    renderWithIntl(<ItemList kind="ppe" items={[item]} total={1} canEdit max={40} />);
    await user.click(screen.getByRole("button", { name: /Macacão/ }));
    const dialog = await screen.findByRole("dialog");
    const price = within(dialog).getByLabelText(/Valor de compra|Preço/);
    await user.clear(price);
    await user.type(price, "150");
    await user.click(within(dialog).getByRole("button", { name: "Salvar item" }));
    await waitFor(() => expect(saveItem).toHaveBeenCalledTimes(1));
    const sent = saveItem.mock.calls[0][0] as { kind: string; id: string; flags: string[] };
    expect(sent.kind).toBe("ppe");
    expect(sent.id).toBe("p1");
    expect(sent.flags).toEqual(["lifeDays"]);
    await waitFor(() => expect(refresh).toHaveBeenCalled());
  });

  it("no limite de itens não oferece adicionar mais", () => {
    renderWithIntl(<ItemList kind="ppe" items={[item]} total={1} canEdit max={1} />);
    expect(screen.queryByRole("button", { name: /Adicionar/ })).toBeNull();
    expect(screen.getByText(/Limite de 1 itens/)).toBeInTheDocument();
  });

  it("membro comum só lê: sem botão de adicionar e a linha não abre", () => {
    renderWithIntl(<ItemList kind="ppe" items={[item]} total={1} canEdit={false} max={40} />);
    expect(screen.queryByRole("button", { name: /Adicionar/ })).toBeNull();
    expect(screen.getByRole("button", { name: /Macacão/ })).toBeDisabled();
  });
});
