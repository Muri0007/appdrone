import { act, fireEvent, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import * as React from "react";
import { describe, expect, it, vi } from "vitest";
import { renderWithIntl } from "@/test/render";
import { FieldWithHelp, NumberField } from "./field";

function Harness({
  initial = null,
  percent = false,
  onChange = () => {},
}: {
  initial?: number | null;
  percent?: boolean;
  onChange?: (v: number | null) => void;
}) {
  const [v, setV] = React.useState<number | null>(initial);
  return (
    <FieldWithHelp
      id="diesel"
      label="Diesel do veículo"
      unit="R$/L"
      help="Preço pago no posto."
      example
    >
      {(a11y) => (
        <NumberField
          {...a11y}
          value={v}
          percent={percent}
          prefix={percent ? undefined : "R$"}
          suffix={percent ? "%" : undefined}
          onValueChange={(n) => {
            setV(n);
            onChange(n);
          }}
        />
      )}
    </FieldWithHelp>
  );
}

describe("NumberField (critério de aceite da F1)", () => {
  it.each(["1.234,56", "1234,56", "1234.56"])("digitar %s guarda 1234,56", async (typed) => {
    const onChange = vi.fn();
    renderWithIntl(<Harness onChange={onChange} />);
    const input = screen.getByLabelText(/Diesel do veículo/);
    await userEvent.type(input, typed);
    expect(onChange).toHaveBeenLastCalledWith(1234.56);
  });

  it("aceita colar um valor", async () => {
    const onChange = vi.fn();
    renderWithIntl(<Harness onChange={onChange} />);
    const input = screen.getByLabelText(/Diesel do veículo/);
    await userEvent.click(input);
    await userEvent.paste("R$ 6,40");
    expect(onChange).toHaveBeenLastCalledWith(6.4);
  });

  it("não reformata enquanto digita (cursor não salta) e formata ao sair", async () => {
    renderWithIntl(<Harness />);
    const input = screen.getByLabelText(/Diesel do veículo/) as HTMLInputElement;
    await userEvent.type(input, "1234,5");
    expect(input.value).toBe("1234,5");
    act(() => input.blur());
    expect(input.value).toBe("1.234,5");
  });

  it("porcentagem: digita 6 e guarda 0,06", async () => {
    const onChange = vi.fn();
    renderWithIntl(<Harness percent onChange={onChange} />);
    await userEvent.type(screen.getByLabelText(/Diesel do veículo/), "6");
    expect(onChange).toHaveBeenLastCalledWith(0.06);
  });

  it("mostra erro em texto inválido e não altera o valor", async () => {
    const onChange = vi.fn();
    renderWithIntl(<Harness initial={6.4} onChange={onChange} />);
    const input = screen.getByLabelText(/Diesel do veículo/);
    await userEvent.clear(input);
    onChange.mockClear();
    await userEvent.type(input, "abc");
    expect(onChange).not.toHaveBeenCalled();
    expect(screen.getByRole("alert")).toHaveTextContent("Digite só números");
    expect(input).toHaveAttribute("aria-invalid", "true");
  });

  it("liga rótulo, ajuda e selo de exemplo para leitores de tela", () => {
    renderWithIntl(<Harness initial={6.4} />);
    const input = screen.getByLabelText(/Diesel do veículo/);
    expect(input).toHaveAttribute("aria-describedby", "diesel-help");
    expect(screen.getByText("Exemplo")).toBeInTheDocument();
    expect(input).toHaveValue("6,4");
    expect(input).toHaveAttribute("inputmode", "decimal");
    fireEvent.focus(input);
  });
});
