import { fireEvent, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ShellStatusProvider } from "@/components/shell/shell-status";
import { defaultSettings } from "@/domain/cadastros/defaults";
import { renderWithIntl } from "@/test/render";
import { SettingsForm } from "./settings-form";

vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn() }) }));
const save = vi.fn();
vi.mock("@/server/actions/settings", () => ({
  saveSettingsAction: (input: unknown) => save(input),
}));

const ALL_EXAMPLES = [
  "vehicleFuelPrice",
  "generatorFuelPrice",
  "gridEnergyPrice",
  "helperFieldDailyRate",
  "helperTravelDailyRate",
  "pilotSharePct",
  "officeHourlyRate",
  "mappingAnalystHourlyRate",
  "capitalCostPct",
  "fieldDaysPerYear",
  "monthlyFixedCosts",
  "billableFieldHoursPerMonth",
  "taxPct",
  "badDebtPct",
  "contingencyPct",
  "targetMarginPct",
];

function renderForm(props: { canEdit?: boolean; flags?: string[] } = {}) {
  return renderWithIntl(
    <ShellStatusProvider>
      <SettingsForm
        settings={defaultSettings}
        flags={props.flags ?? ALL_EXAMPLES}
        updatedAt={null}
        canEdit={props.canEdit ?? true}
      />
    </ShellStatusProvider>,
  );
}
const conta = () => screen.getByRole("complementary");

beforeEach(() => {
  save.mockReset();
  save.mockResolvedValue({ status: "success", updatedAt: "2026-12-11T12:00:00Z", flags: [] });
});

describe("SettingsForm", () => {
  it("começa com a conta dos exemplos da planilha", () => {
    renderForm();
    expect(screen.getByText(/16 valores ainda são exemplo\./)).toBeInTheDocument();
    expect(within(conta()).getByText(/R\$\s47,00/)).toBeInTheDocument(); // custo fixo por hora de campo
    expect(within(conta()).getByText(/R\$\s45,18/)).toBeInTheDocument(); // sobra para pagar os custos
  });

  it("muda a conta e tira o aviso de exemplo enquanto a pessoa digita", async () => {
    const user = userEvent.setup();
    renderForm();
    const tax = screen.getByLabelText(/Impostos sobre o faturamento/);
    await user.clear(tax);
    await user.type(tax, "8");
    expect(within(conta()).getByText(/R\$\s43,18/)).toBeInTheDocument();
    expect(screen.getByText(/15 valores ainda são exemplo\./)).toBeInTheDocument();
    expect(screen.getByText("1 mudança não salva")).toBeInTheDocument();
  });

  it('"Manter este valor" tira o exemplo sem mudar o número', async () => {
    const user = userEvent.setup();
    renderForm();
    const field = document.querySelector('[data-field="vehicleFuelPrice"]') as HTMLElement;
    await user.click(within(field).getByRole("button", { name: "Manter este valor" }));
    expect(screen.getByText(/15 valores ainda são exemplo\./)).toBeInTheDocument();
    expect(within(field).queryByRole("button", { name: "Manter este valor" })).toBeNull();
    expect(within(conta()).getByText(/R\$\s47,00/)).toBeInTheDocument();
  });

  it("salva os valores e só os exemplos que continuam sem confirmação", async () => {
    const user = userEvent.setup();
    renderForm();
    const tax = screen.getByLabelText(/Impostos sobre o faturamento/);
    await user.clear(tax);
    await user.type(tax, "8");
    await user.click(screen.getByRole("button", { name: "Salvar parâmetros" }));
    await waitFor(() => expect(save).toHaveBeenCalledTimes(1));
    const sent = save.mock.calls[0][0] as {
      settings: { taxPct: number };
      flags: string[];
      expectedUpdatedAt: string | null;
    };
    expect(sent.settings.taxPct).toBeCloseTo(0.08);
    expect(sent.flags).not.toContain("taxPct");
    expect(sent.flags).toHaveLength(15);
    expect(sent.expectedUpdatedAt).toBeNull();
    expect(
      await screen.findByText(/mudança não salva/, {}, { timeout: 50 }).catch(() => null),
    ).toBeNull();
  });

  it("não envia nada quando uma hora faturada é 0 e mostra o resumo dos erros", async () => {
    const user = userEvent.setup();
    renderForm();
    const hours = screen.getByLabelText(/Horas de campo \(relógio\)/);
    await user.clear(hours);
    await user.type(hours, "0");
    await user.click(screen.getByRole("button", { name: "Salvar parâmetros" }));
    // aparece no resumo do topo e junto do campo
    expect(
      (await screen.findAllByText(/informe pelo menos 1 hora faturada por mês/i)).length,
    ).toBeGreaterThanOrEqual(2);
    expect(screen.getByText(/campo precisa de ajuste/)).toBeInTheDocument();
    expect(save).not.toHaveBeenCalled();
  });

  it("mostra um aviso (e deixa salvar) quando são poucas horas por mês", async () => {
    const user = userEvent.setup();
    renderForm();
    const hours = screen.getByLabelText(/Horas de campo \(relógio\)/);
    await user.clear(hours);
    await user.type(hours, "8");
    expect(
      screen.getByText(/Com 8 h por mês, cada hora de campo carrega R\$\s293,75 de custo fixo\./),
    ).toBeInTheDocument();
  });

  it("para quem só lê, os campos ficam travados e não há botão de salvar", () => {
    renderForm({ canEdit: false });
    expect(screen.getByLabelText(/Impostos sobre o faturamento/)).toBeDisabled();
    expect(screen.queryByRole("button", { name: "Salvar parâmetros" })).toBeNull();
    expect(
      screen.getByText(/Só o titular e os administradores mudam estes valores\./),
    ).toBeInTheDocument();
  });

  it("conflito: oferece ver a versão nova ou salvar as minhas por cima", async () => {
    const user = userEvent.setup();
    save.mockResolvedValueOnce({
      status: "error",
      error: "conflict",
      currentUpdatedAt: "2026-12-11T13:00:00Z",
    });
    renderForm();
    fireEvent.change(screen.getByLabelText(/Impostos sobre o faturamento/), {
      target: { value: "9" },
    });
    await user.click(screen.getByRole("button", { name: "Salvar parâmetros" }));
    expect(
      await screen.findByText("Este cadastro foi mudado em outro aparelho"),
    ).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Salvar as minhas por cima" }));
    await waitFor(() => expect(save).toHaveBeenCalledTimes(2));
    expect((save.mock.calls[1][0] as { expectedUpdatedAt: string }).expectedUpdatedAt).toBe(
      "2026-12-11T13:00:00Z",
    );
  });
});
