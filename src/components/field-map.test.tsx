import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { FieldMap } from "./field-map";

const painted = () => screen.getByTestId("field-map-done").style.getPropertyValue("--to");

describe("mapa do talhão (a régua do serviço)", () => {
  it("pinta a fração feita e diz em palavras para quem não vê", () => {
    render(<FieldMap fraction={0.43} label="86 de 200 ha no serviço" />);
    expect(screen.getByRole("img", { name: "86 de 200 ha no serviço" })).toBeInTheDocument();
    expect(Number(painted())).toBeCloseTo(0.57);
  });
  it("passou do previsto: pinta tudo, sem estourar", () => {
    render(<FieldMap fraction={1.4} label="x" />);
    expect(Number(painted())).toBe(0);
  });
  it("nada feito: nada pintado", () => {
    render(<FieldMap fraction={0} label="x" />);
    expect(Number(painted())).toBe(1);
  });
});
