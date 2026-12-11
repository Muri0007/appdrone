// @vitest-environment node
import { describe, expect, it } from "vitest";
import messages from "../../../messages/pt-BR.json";
import { CADASTRO_OWN_ERROR_CODES, isOwnErrorCode } from "./errors";

describe("Catálogo dos cadastros", () => {
  it("todo código de erro próprio tem texto, e frase completa (termina em ponto)", () => {
    const texts = messages.cadastros.errors as Record<string, string>;
    for (const code of CADASTRO_OWN_ERROR_CODES) {
      expect(texts[code], code).toBeTruthy();
      expect(texts[code], code).toMatch(/\.$/);
    }
    expect(Object.keys(texts).sort()).toEqual([...CADASTRO_OWN_ERROR_CODES].sort());
  });

  it("os avisos recebem os números que o texto cita", () => {
    expect(messages.cadastros.warnings.fewHours).toContain("{hours}");
    expect(messages.cadastros.warnings.fewHours).toContain("{perHour}");
    expect(messages.cadastros.warnings.dividerTwoPilots).toContain("{leftover}");
    expect(messages.calcErrors.tooLarge).toContain("{max}");
  });

  it("distingue erro do motor de erro do cadastro", () => {
    expect(isOwnErrorCode("hoursRequired")).toBe(true);
    expect(isOwnErrorCode("positive")).toBe(false);
  });
});
