import { describe, expect, it } from "vitest";
import {
  formatDate,
  formatDateTime,
  formatMoney,
  formatNumber,
  formatPercent,
  parseNumberBR,
} from "./format";

const nbsp = " ";

describe("formatMoney", () => {
  it("formata em reais", () => {
    expect(formatMoney(1234.56)).toBe(`R$${nbsp}1.234,56`);
    expect(formatMoney(0)).toBe(`R$${nbsp}0,00`);
    expect(formatMoney(-0)).toBe(`R$${nbsp}0,00`);
    expect(formatMoney(119.31606)).toBe(`R$${nbsp}119,32`);
    expect(formatMoney(-50)).toBe(`-R$${nbsp}50,00`);
  });
  it("não mostra NaN nem Infinity", () => {
    expect(formatMoney(Number.NaN)).toBe("—");
    expect(formatMoney(Number.POSITIVE_INFINITY)).toBe("—");
  });
});

describe("formatNumber e formatPercent", () => {
  it("usa vírgula decimal e ponto de milhar", () => {
    expect(formatNumber(1234.5)).toBe("1.234,5");
    expect(formatNumber(1234.5, { min: 2 })).toBe("1.234,50");
    expect(formatNumber(Number.NaN)).toBe("—");
  });
  it("mostra porcentagem a partir da fração", () => {
    expect(formatPercent(0.125)).toBe("12,5%");
    expect(formatPercent(0.25)).toBe("25%");
    expect(formatPercent(Number.NaN)).toBe("—");
  });
});

describe("formatDate", () => {
  it("usa dd/mm/aaaa no fuso de São Paulo", () => {
    expect(formatDate("2026-12-10T12:00:00Z")).toBe("10/12/2026");
    // 01:00 UTC de 11/12 ainda é 10/12 em São Paulo (UTC−3)
    expect(formatDate("2026-12-11T01:00:00Z")).toBe("10/12/2026");
    expect(formatDate("não é data")).toBe("—");
  });
});

describe("formatDateTime", () => {
  it("usa dd/mm/aaaa às hh:mm (24 h) no fuso de São Paulo", () => {
    expect(formatDateTime("2026-12-10T15:05:00Z")).toBe("10/12/2026 às 12:05");
    expect(formatDateTime("2026-12-11T01:00:00Z")).toBe("10/12/2026 às 22:00");
    expect(formatDateTime("não é data")).toBe("—");
  });
});

describe("parseNumberBR (critério de aceite da F1)", () => {
  it.each(["1.234,56", "1234,56", "1234.56", "R$ 1.234,56", " 1234,56 "])("%s → 1234,56", (s) => {
    expect(parseNumberBR(s)).toEqual({ value: 1234.56, valid: true });
  });
  it.each([
    ["", null],
    ["0", 0],
    ["6,4", 6.4],
    ["6.4", 6.4],
    ["0.125", 0.125],
    ["2.500", 2500],
    ["1.234.567", 1234567],
    ["1.234.567,8", 1234567.8],
    ["25%", 25],
    ["-3,5", -3.5],
    [",5", 0.5],
  ])("%s → %s", (s, v) => {
    expect(parseNumberBR(s)).toEqual({ value: v, valid: true });
  });
  it.each(["abc", "1,2,3", "12.34.5", "1.2,3", "--1", ".", "1,2.3"])("%s é inválido", (s) => {
    expect(parseNumberBR(s).valid).toBe(false);
  });
});
