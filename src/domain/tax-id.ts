/**
 * CPF e CNPJ (opcionais no onboarding). Guardamos sem pontuação, em maiúsculas.
 * CNPJ alfanumérico (IN RFB nº 2.229/2024, emitido desde julho de 2026): 12 posições com letras ou números
 * + 2 dígitos verificadores numéricos. O cálculo usa o código ASCII − 48 de cada caractere
 * (para números dá o próprio número), com os mesmos pesos do CNPJ numérico.
 */
export type TaxIdKind = "cpf" | "cnpj";

export function normalizeTaxId(input: string): string {
  return input.toUpperCase().replace(/[^0-9A-Z]/g, "");
}

function cpfValid(d: string): boolean {
  if (!/^\d{11}$/.test(d) || /^(\d)\1{10}$/.test(d)) return false;
  const digit = (len: number) => {
    let sum = 0;
    for (let i = 0; i < len; i++) sum += Number(d[i]) * (len + 1 - i);
    const r = (sum * 10) % 11;
    return r === 10 ? 0 : r;
  };
  return digit(9) === Number(d[9]) && digit(10) === Number(d[10]);
}

function cnpjValid(v: string): boolean {
  if (!/^[0-9A-Z]{12}\d{2}$/.test(v) || /^(\d)\1{13}$/.test(v)) return false;
  const value = (c: string) => c.charCodeAt(0) - 48;
  const digit = (len: number) => {
    const weights =
      len === 12 ? [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2] : [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];
    let sum = 0;
    for (let i = 0; i < len; i++) sum += value(v[i]) * weights[i];
    const r = sum % 11;
    return r < 2 ? 0 : 11 - r;
  };
  return digit(12) === Number(v[12]) && digit(13) === Number(v[13]);
}

/** Tipo do documento, se for válido; null se inválido. */
export function taxIdKind(input: string): TaxIdKind | null {
  const v = normalizeTaxId(input);
  if (v.length === 11 && cpfValid(v)) return "cpf";
  if (v.length === 14 && cnpjValid(v)) return "cnpj";
  return null;
}

/** Máscara para exibir: 000.000.000-00 ou 00.000.000/0000-00 (também alfanumérico). */
export function formatTaxId(input: string): string {
  const v = normalizeTaxId(input);
  if (v.length === 11) return `${v.slice(0, 3)}.${v.slice(3, 6)}.${v.slice(6, 9)}-${v.slice(9)}`;
  if (v.length === 14)
    return `${v.slice(0, 2)}.${v.slice(2, 5)}.${v.slice(5, 8)}/${v.slice(8, 12)}-${v.slice(12)}`;
  return input;
}
