import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ShellStatusProvider } from "@/components/shell/shell-status";
import { defaultQuoteSettings } from "@/domain/quotes/settings";
import { renderWithIntl } from "@/test/render";
import { QuoteSettingsForm } from "./quote-settings-form";

vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }) }));
const save = vi.fn();
const upload = vi.fn();
const removeLogo = vi.fn();
vi.mock("@/server/actions/quote-settings", () => ({
  saveQuoteSettingsAction: (input: unknown) => save(input),
  uploadQuoteLogoAction: (data: FormData) => upload(data),
  removeQuoteLogoAction: () => removeLogo(),
}));

function renderForm(props: { canEdit?: boolean; logoPath?: string | null } = {}) {
  return renderWithIntl(
    <ShellStatusProvider>
      <QuoteSettingsForm
        settings={defaultQuoteSettings()}
        updatedAt={null}
        companyName="Empresa Exemplo Agro Drone Ltda"
        logoUrl={props.logoPath ? "https://exemplo.test/logo" : null}
        logoPath={props.logoPath ?? null}
        canEdit={props.canEdit ?? true}
      />
    </ShellStatusProvider>,
  );
}

beforeEach(() => {
  save.mockReset();
  upload.mockReset();
  removeLogo.mockReset();
  save.mockResolvedValue({ status: "success", updatedAt: "2026-12-12T12:00:00Z" });
});

describe("QuoteSettingsForm (modelo da proposta)", () => {
  it("começa com validade de 7 dias, os 4 termos da planilha e o aviso de texto-modelo", () => {
    renderForm();
    expect(screen.getByLabelText(/Validade/)).toHaveValue("7");
    expect(
      screen.getAllByLabelText("Título do termo").map((e) => (e as HTMLInputElement).value),
    ).toEqual(["Clima", "Contratante fornece", "Responsabilidade técnica", "Relatório"]);
    expect(screen.getByText(/Texto-modelo, revise\./)).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Salvar modelo" })).not.toBeInTheDocument();
  });

  it("mudar um campo mostra o botão Salvar; salvar manda o modelo inteiro e a versão carregada", async () => {
    const user = userEvent.setup();
    renderForm();
    await user.type(screen.getByLabelText(/Telefone ou WhatsApp/), "(66) 99999-0000");
    await user.click(screen.getByRole("radio", { name: "Azul" }));
    await user.click(screen.getByRole("checkbox", { name: /Já revisei estes termos/ }));
    expect(screen.queryByText(/Texto-modelo, revise\./)).not.toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Salvar modelo" }));
    await waitFor(() => expect(save).toHaveBeenCalledTimes(1));
    expect(save.mock.calls[0][0]).toMatchObject({
      expectedUpdatedAt: null,
      settings: {
        contactPhone: "(66) 99999-0000",
        brandColor: "#1B4F8A",
        validityDays: 7,
        termsReviewed: true,
      },
    });
    // Depois de salvar, o botão some (nada pendente) e o próximo salvamento usa a versão nova.
    await waitFor(() =>
      expect(screen.queryByRole("button", { name: "Salvar modelo" })).not.toBeInTheDocument(),
    );
  });

  it("validade fora de 1 a 90 não vai ao servidor", async () => {
    const user = userEvent.setup();
    renderForm();
    const validity = screen.getByLabelText(/Validade/);
    await user.clear(validity);
    await user.type(validity, "120");
    await user.click(screen.getByRole("button", { name: "Salvar modelo" }));
    expect(save).not.toHaveBeenCalled();
    expect(await screen.findByText("Use até 90 dias.")).toBeInTheDocument();
  });

  it("e-mail inválido e termo sem título mostram o erro no campo", async () => {
    const user = userEvent.setup();
    renderForm();
    await user.type(screen.getByLabelText("E-mail de contato"), "sem-arroba");
    await user.clear(screen.getAllByLabelText("Título do termo")[0]);
    await user.click(screen.getByRole("button", { name: "Salvar modelo" }));
    expect(save).not.toHaveBeenCalled();
    expect(await screen.findByText(/E-mail inválido/)).toBeInTheDocument();
    expect(screen.getAllByText("Preencha este campo.").length).toBeGreaterThan(0);
  });

  it("adiciona e remove termos (até 8)", async () => {
    const user = userEvent.setup();
    renderForm();
    for (let i = 0; i < 4; i++)
      await user.click(screen.getByRole("button", { name: "Adicionar termo" }));
    expect(screen.queryByRole("button", { name: "Adicionar termo" })).not.toBeInTheDocument();
    expect(screen.getAllByLabelText("Título do termo")).toHaveLength(8);
    await user.click(screen.getByRole("button", { name: "Remover o termo Clima" }));
    expect(screen.getAllByLabelText("Título do termo")).toHaveLength(7);
    expect(screen.getByRole("button", { name: "Adicionar termo" })).toBeInTheDocument();
  });

  it("conflito: mostra o aviso e deixa salvar por cima", async () => {
    const user = userEvent.setup();
    save.mockResolvedValueOnce({
      status: "error",
      error: "conflict",
      currentUpdatedAt: "2026-12-12T11:00:00Z",
    });
    renderForm();
    await user.type(screen.getByLabelText("Rodapé"), "Sorriso, MT");
    await user.click(screen.getByRole("button", { name: "Salvar modelo" }));
    expect(
      await screen.findByText("Este cadastro foi mudado em outro aparelho"),
    ).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Salvar as minhas por cima" }));
    await waitFor(() => expect(save).toHaveBeenCalledTimes(2));
    expect(save.mock.calls[1][0]).toMatchObject({ expectedUpdatedAt: "2026-12-12T11:00:00Z" });
  });

  it("quem não é admin só vê: campos travados e sem botão Salvar", () => {
    renderForm({ canEdit: false });
    expect(screen.getByLabelText(/Telefone ou WhatsApp/)).toBeDisabled();
    expect(screen.getByRole("radio", { name: "Azul" })).toBeDisabled();
    expect(screen.queryByRole("button", { name: "Adicionar termo" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Salvar modelo" })).not.toBeInTheDocument();
    expect(
      screen.getByText(/Só o titular e os administradores mudam estes valores/),
    ).toBeInTheDocument();
  });

  it("logotipo WebP avisa que não sai no PDF; sem logotipo explica o que acontece", () => {
    const { unmount } = renderForm();
    expect(
      screen.getByText(/Sem logotipo\. A proposta sai só com o nome da empresa\./),
    ).toBeInTheDocument();
    unmount();
    renderForm({ logoPath: "org/logo.webp" });
    expect(screen.getByText(/não no PDF/)).toBeInTheDocument();
  });

  it("troca de logotipo: recusa tipo errado sem chamar o servidor", async () => {
    const user = userEvent.setup({ applyAccept: false });
    renderForm();
    const input = screen.getByLabelText("Escolher logotipo");
    await user.upload(input, new File(["x"], "logo.gif", { type: "image/gif" }));
    expect(await screen.findByText("Use uma imagem PNG, JPG ou WebP.")).toBeInTheDocument();
    expect(upload).not.toHaveBeenCalled();
  });

  it("troca de logotipo: envia o arquivo e mostra a prévia nova", async () => {
    const user = userEvent.setup();
    upload.mockResolvedValue({ status: "success", logoUrl: "https://exemplo.test/novo" });
    renderForm();
    await user.upload(
      screen.getByLabelText("Escolher logotipo"),
      new File([new Uint8Array([0x89, 0x50, 0x4e, 0x47])], "logo.png", { type: "image/png" }),
    );
    await waitFor(() => expect(upload).toHaveBeenCalledTimes(1));
    expect((upload.mock.calls[0][0] as FormData).get("logo")).toBeInstanceOf(File);
    expect(await screen.findByRole("button", { name: "Remover logotipo" })).toBeInTheDocument();
    expect(
      document.querySelectorAll('img[src="https://exemplo.test/novo"]').length,
    ).toBeGreaterThan(0);
  });
});
