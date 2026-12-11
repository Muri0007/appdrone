import { describe, expect, it } from "vitest";
import { formatTaxId, normalizeTaxId, taxIdKind } from "./tax-id";

describe("CPF e CNPJ", () => {
  it("CPF válido (com e sem pontuação)", () => {
    expect(taxIdKind("529.982.247-25")).toBe("cpf");
    expect(taxIdKind("52998224725")).toBe("cpf");
  });
  it("CPF com dígito errado ou repetido é inválido", () => {
    expect(taxIdKind("529.982.247-24")).toBeNull();
    expect(taxIdKind("111.111.111-11")).toBeNull();
  });
  it("CNPJ numérico válido", () => {
    expect(taxIdKind("11.222.333/0001-81")).toBe("cnpj");
    expect(taxIdKind("11.222.333/0001-80")).toBeNull();
  });
  it("CNPJ alfanumérico (exemplo publicado pela Receita Federal)", () => {
    expect(taxIdKind("12.ABC.345/01DE-35")).toBe("cnpj");
    expect(taxIdKind("12abc34501de35")).toBe("cnpj");
    expect(taxIdKind("12.ABC.345/01DE-36")).toBeNull();
  });
  it("tamanho errado é inválido", () => {
    expect(taxIdKind("123")).toBeNull();
    expect(taxIdKind("")).toBeNull();
  });
  it("normaliza e formata", () => {
    expect(normalizeTaxId(" 12.abc.345/01de-35 ")).toBe("12ABC34501DE35");
    expect(formatTaxId("12ABC34501DE35")).toBe("12.ABC.345/01DE-35");
    expect(formatTaxId("52998224725")).toBe("529.982.247-25");
  });
});
