import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ShellStatusProvider } from "@/components/shell/shell-status";
import { defaultSettings } from "@/domain/cadastros/defaults";
import {
  BATTERY_EXAMPLE_KEYS,
  DRONE_EXAMPLE_KEYS,
  exampleBattery,
  exampleDrone,
} from "@/domain/cadastros/equipment-rows";
import { renderWithIntl } from "@/test/render";
import { BatteryEditor, DroneEditor } from "./equipment-forms";

vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }) }));
const saveDrone = vi.fn();
const saveBattery = vi.fn();
vi.mock("@/server/actions/equipment", () => ({
  saveDroneAction: (input: unknown) => saveDrone(input),
  saveBatteryAction: (input: unknown) => saveBattery(input),
  saveSingleAction: vi.fn(),
  setOptOutAction: vi.fn(),
  removeItemAction: vi.fn(),
  restoreItemAction: vi.fn(),
}));

const drone = {
  id: "d1",
  values: exampleDrone(),
  flags: [...DRONE_EXAMPLE_KEYS],
  updatedAt: "2026-12-11T10:00:00Z",
  sourceNote: null,
};

function renderDrone(props: { canEdit?: boolean; presetKey?: string | null } = {}) {
  return renderWithIntl(
    <ShellStatusProvider>
      <DroneEditor
        drone={drone}
        presetKey={props.presetKey ?? null}
        kit={exampleBattery()}
        settings={defaultSettings}
        canEdit={props.canEdit ?? true}
      />
    </ShellStatusProvider>,
  );
}
async function changePrice(user: ReturnType<typeof userEvent.setup>, value: string) {
  const price = screen.getByLabelText(/Valor de compra/);
  await user.clear(price);
  await user.type(price, value);
}
const conta = () => screen.getByRole("complementary");
const norm = (el: HTMLElement) => (el.textContent ?? "").replace(/\s/g, " ");

beforeEach(() => {
  saveDrone.mockReset();
  saveBattery.mockReset();
  saveDrone.mockResolvedValue({
    status: "success",
    id: "d1",
    updatedAt: "2026-12-11T12:00:00Z",
    flags: [],
  });
});

describe("DroneEditor", () => {
  it("mostra o custo por hora do exemplo da planilha: R$ 320,00", () => {
    renderDrone();
    expect(norm(conta())).toContain("R$ 320,00");
    expect(norm(conta())).toContain("R$ 11,67"); // bateria por ciclo
  });

  it("recalcula a conta enquanto a pessoa digita o preço", async () => {
    const user = userEvent.setup();
    renderDrone();
    const price = screen.getByLabelText(/Valor de compra/);
    await user.clear(price);
    await user.type(price, "100000");
    await waitFor(() => expect(norm(conta())).not.toContain("R$ 320,00"));
    expect(screen.getByText("1 mudança não salva")).toBeInTheDocument();
  });

  it("marca os campos de exemplo e tira a marca com 'Manter este valor'", async () => {
    const user = userEvent.setup();
    renderDrone();
    const field = document.querySelector('[data-field="purchasePrice"]') as HTMLElement;
    await user.click(within(field).getByRole("button", { name: "Manter este valor" }));
    expect(within(field).queryByRole("button", { name: "Manter este valor" })).toBeNull();
  });

  it("salva com a versão carregada e tira da lista o campo que a pessoa mudou", async () => {
    const user = userEvent.setup();
    renderDrone();
    await changePrice(user, "100000");
    await user.click(screen.getByRole("button", { name: "Salvar drone" }));
    await waitFor(() => expect(saveDrone).toHaveBeenCalledTimes(1));
    const sent = saveDrone.mock.calls[0][0] as {
      id: string;
      flags: string[];
      expectedUpdatedAt: string;
    };
    expect(sent.id).toBe("d1");
    expect(sent.expectedUpdatedAt).toBe("2026-12-11T10:00:00Z");
    expect(sent.flags).toEqual(DRONE_EXAMPLE_KEYS.filter((k) => k !== "purchasePrice"));
  });

  it("só lê quando a pessoa é membro comum: sem botão de salvar", () => {
    renderDrone({ canEdit: false });
    expect(screen.queryByRole("button", { name: "Salvar drone" })).toBeNull();
    expect(screen.getByLabelText(/Valor de compra/)).toBeDisabled();
    expect(screen.queryByRole("button", { name: /Remover drone/ })).toBeNull();
  });

  it("mostra 'A confirmar' no tanque que veio do modelo do fabricante", () => {
    renderWithIntl(
      <ShellStatusProvider>
        <DroneEditor
          drone={{ ...drone, flags: [...DRONE_EXAMPLE_KEYS, "tankL"] }}
          presetKey="dji-agras-t50"
          kit={exampleBattery()}
          settings={defaultSettings}
          canEdit
        />
      </ShellStatusProvider>,
    );
    const tank = document.querySelector('[data-field="tankL"]') as HTMLElement;
    expect(within(tank).getByText("A confirmar")).toBeInTheDocument();
  });

  it("avisa quando outra pessoa mudou o mesmo drone", async () => {
    const user = userEvent.setup();
    saveDrone.mockResolvedValue({
      status: "error",
      error: "conflict",
      currentUpdatedAt: "2026-12-11T11:00:00Z",
    });
    renderDrone();
    await changePrice(user, "100000");
    await user.click(screen.getByRole("button", { name: "Salvar drone" }));
    expect(await screen.findByRole("alert")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Ver a versão nova" })).toBeInTheDocument();
  });
});

describe("BatteryEditor", () => {
  it("mostra R$ 11,67 por ciclo para o kit de exemplo", () => {
    renderWithIntl(
      <ShellStatusProvider>
        <BatteryEditor
          droneId="d1"
          drone={exampleDrone()}
          kit={null}
          initial={exampleBattery()}
          flags={[...BATTERY_EXAMPLE_KEYS]}
          settings={defaultSettings}
          canEdit
        />
      </ShellStatusProvider>,
    );
    expect(norm(conta())).toContain("R$ 11,67");
  });
});
