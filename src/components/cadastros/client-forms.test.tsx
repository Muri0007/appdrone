import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { clientFormSchema, propertyFormSchema } from "@/domain/cadastros/clients";
import { renderWithIntl } from "@/test/render";
import { ClientFormDialog, PropertyFormDialog } from "./client-forms";

const push = vi.fn();
const refresh = vi.fn();
vi.mock("next/navigation", () => ({ useRouter: () => ({ push, refresh }) }));
const saveClient = vi.fn();
const saveProperty = vi.fn();
const removeProperty = vi.fn();
vi.mock("@/server/actions/clients", () => ({
  saveClientAction: (input: unknown) => saveClient(input),
  saveClientPropertyAction: (input: unknown) => saveProperty(input),
  removeClientAction: vi.fn(),
  restoreClientAction: vi.fn(),
  removePropertyAction: (input: unknown) => removeProperty(input),
  restorePropertyAction: vi.fn(),
}));

beforeEach(() => {
  for (const fn of [push, refresh, saveClient, saveProperty, removeProperty]) fn.mockReset();
  saveClient.mockResolvedValue({ status: "success", id: "c-new", updatedAt: "x" });
  saveProperty.mockResolvedValue({ status: "success", id: "p-new", updatedAt: "x" });
  removeProperty.mockResolvedValue({ status: "success" });
});
afterEach(() => vi.unstubAllGlobals());

const existing = {
  id: "c1",
  updatedAt: "2026-12-11T10:00:00Z",
  values: {
    name: "João Pereira",
    taxId: "",
    phone: "",
    email: "",
    city: "Sorriso",
    state: "MT",
    notes: "",
  },
};

async function openClient(user: ReturnType<typeof userEvent.setup>, props = {}) {
  renderWithIntl(
    <ClientFormDialog {...props}>
      <button type="button">abrir</button>
    </ClientFormDialog>,
  );
  await user.click(screen.getByRole("button", { name: "abrir" }));
  return screen.findByRole("dialog");
}

describe("ClientFormDialog", () => {
  it("só o nome é obrigatório: sem nome mostra o erro e não grava", async () => {
    const user = userEvent.setup();
    const dialog = await openClient(user);
    await user.click(within(dialog).getByRole("button", { name: "Cadastrar cliente" }));
    expect(await within(dialog).findByText("Informe o nome.")).toBeInTheDocument();
    expect(saveClient).not.toHaveBeenCalled();
  });

  it("cadastra com só o nome e abre a página do cliente novo", async () => {
    const user = userEvent.setup();
    const dialog = await openClient(user);
    await user.type(within(dialog).getByLabelText(/^Nome/), "Maria Souza");
    await user.click(within(dialog).getByRole("button", { name: "Cadastrar cliente" }));
    await waitFor(() => expect(saveClient).toHaveBeenCalledTimes(1));
    const sent = saveClient.mock.calls[0][0] as {
      id: null;
      expectedUpdatedAt: null;
      values: unknown;
    };
    expect(sent.id).toBeNull();
    expect(sent.expectedUpdatedAt).toBeNull();
    // O servidor valida de novo: o que sai da tela tem de passar no mesmo esquema (campo vazio é texto vazio, não null).
    expect(clientFormSchema.safeParse(sent.values).success).toBe(true);
    await waitFor(() => expect(push).toHaveBeenCalledWith("/clientes/c-new"));
  });

  it("vem com o nome da busca preenchido ('Cadastrar “joao”')", async () => {
    const user = userEvent.setup();
    const dialog = await openClient(user, { initialName: "joao" });
    expect(within(dialog).getByLabelText(/^Nome/)).toHaveValue("joao");
  });

  it("avisa CPF/CNPJ e e-mail inválidos antes de gravar", async () => {
    const user = userEvent.setup();
    const dialog = await openClient(user);
    await user.type(within(dialog).getByLabelText(/^Nome/), "Maria");
    await user.type(within(dialog).getByLabelText("CPF ou CNPJ"), "123");
    await user.type(within(dialog).getByLabelText("E-mail"), "maria@");
    await user.click(within(dialog).getByRole("button", { name: "Cadastrar cliente" }));
    expect(await within(dialog).findByText(/CPF ou CNPJ inválido/)).toBeInTheDocument();
    expect(within(dialog).getByText(/E-mail inválido/)).toBeInTheDocument();
    expect(saveClient).not.toHaveBeenCalled();
  });

  it("edita mandando a versão que a tela carregou e atualiza a página", async () => {
    const user = userEvent.setup();
    const dialog = await openClient(user, { client: existing });
    expect(within(dialog).getByLabelText(/^Nome/)).toHaveValue("João Pereira");
    await user.clear(within(dialog).getByLabelText("Cidade"));
    await user.type(within(dialog).getByLabelText("Cidade"), "Lucas do Rio Verde");
    await user.click(within(dialog).getByRole("button", { name: "Salvar cliente" }));
    await waitFor(() => expect(saveClient).toHaveBeenCalledTimes(1));
    const sent = saveClient.mock.calls[0][0] as { id: string; expectedUpdatedAt: string };
    expect(sent.id).toBe("c1");
    expect(sent.expectedUpdatedAt).toBe("2026-12-11T10:00:00Z");
    await waitFor(() => expect(refresh).toHaveBeenCalled());
    expect(push).not.toHaveBeenCalled();
  });

  it("mostra o aviso quando outro aparelho mudou o cliente", async () => {
    saveClient.mockResolvedValue({ status: "error", error: "conflict", currentUpdatedAt: "y" });
    const user = userEvent.setup();
    const dialog = await openClient(user, { client: existing });
    await user.click(within(dialog).getByRole("button", { name: "Salvar cliente" }));
    expect(await within(dialog).findByText(/mudado em outro aparelho/)).toBeInTheDocument();
    expect(refresh).toHaveBeenCalled();
  });
});

async function openProperty(user: ReturnType<typeof userEvent.setup>, props = {}) {
  renderWithIntl(
    <PropertyFormDialog clientId="c1" {...props}>
      <button type="button">abrir</button>
    </PropertyFormDialog>,
  );
  await user.click(screen.getByRole("button", { name: "abrir" }));
  return screen.findByRole("dialog");
}

describe("PropertyFormDialog", () => {
  it("a propriedade nova vem com o município e a UF do cliente", async () => {
    const user = userEvent.setup();
    const dialog = await openProperty(user, { defaultPlace: { city: "Sorriso", state: "MT" } });
    expect(within(dialog).getByLabelText("Município")).toHaveValue("Sorriso");
    expect(within(dialog).getByLabelText("Estado (UF)")).toHaveValue("MT");
  });

  it("exige latitude e longitude juntas", async () => {
    const user = userEvent.setup();
    const dialog = await openProperty(user);
    await user.type(within(dialog).getByLabelText(/^Nome da propriedade/), "Fazenda Boa Vista");
    await user.type(within(dialog).getByLabelText("Latitude"), "-12,5");
    await user.click(within(dialog).getByRole("button", { name: "Salvar propriedade" }));
    expect(await within(dialog).findByText(/latitude e longitude juntas/i)).toBeInTheDocument();
    expect(saveProperty).not.toHaveBeenCalled();
  });

  it("'Usar minha localização' preenche latitude e longitude com 6 casas", async () => {
    vi.stubGlobal("navigator", {
      ...navigator,
      geolocation: {
        getCurrentPosition: (ok: (p: unknown) => void) =>
          ok({ coords: { latitude: -12.5432109876, longitude: -55.7211198765 } }),
      },
    });
    const user = userEvent.setup();
    const dialog = await openProperty(user);
    await user.type(within(dialog).getByLabelText(/^Nome da propriedade/), "Sede");
    await user.click(within(dialog).getByRole("button", { name: "Usar minha localização" }));
    expect(await within(dialog).findByText("Localização preenchida.")).toBeInTheDocument();
    await user.click(within(dialog).getByRole("button", { name: "Salvar propriedade" }));
    await waitFor(() => expect(saveProperty).toHaveBeenCalledTimes(1));
    const sent = saveProperty.mock.calls[0][0] as {
      clientId: string;
      values: { latitude: number; longitude: number };
    };
    expect(sent.clientId).toBe("c1");
    expect(propertyFormSchema.safeParse(sent.values).success).toBe(true);
    expect(sent.values.latitude).toBe(-12.543211);
    expect(sent.values.longitude).toBe(-55.72112);
  });

  it("explica quando a localização é negada, sem travar o formulário", async () => {
    vi.stubGlobal("navigator", {
      ...navigator,
      geolocation: { getCurrentPosition: (_ok: unknown, fail: () => void) => fail() },
    });
    const user = userEvent.setup();
    const dialog = await openProperty(user);
    await user.click(within(dialog).getByRole("button", { name: "Usar minha localização" }));
    expect(await within(dialog).findByText(/Não deu para pegar a localização/)).toBeInTheDocument();
    expect(within(dialog).getByLabelText("Latitude")).toBeEnabled();
  });

  it("propriedade existente: dá para remover", async () => {
    const user = userEvent.setup();
    const dialog = await openProperty(user, {
      property: {
        id: "p1",
        updatedAt: "2026-12-11T10:00:00Z",
        values: {
          name: "Fazenda Boa Vista",
          city: "Sorriso",
          state: "MT",
          areaHa: 1200,
          latitude: null,
          longitude: null,
          notes: "",
        },
      },
    });
    expect(within(dialog).getByLabelText(/^Nome da propriedade/)).toHaveValue("Fazenda Boa Vista");
    await user.click(within(dialog).getByRole("button", { name: "Remover propriedade" }));
    await waitFor(() => expect(removeProperty).toHaveBeenCalledWith({ id: "p1", clientId: "c1" }));
    await waitFor(() => expect(refresh).toHaveBeenCalled());
  });
});
