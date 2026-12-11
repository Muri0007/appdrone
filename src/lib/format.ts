/**
 * Formatação pt-BR (CLAUDE.md §7.1). Arredondar só aqui, na apresentação; nunca no cálculo.
 * Fuso: America/Sao_Paulo.
 */
export const LOCALE = "pt-BR";
export const TIME_ZONE = "America/Sao_Paulo";

const brl = new Intl.NumberFormat(LOCALE, { style: "currency", currency: "BRL" });

/** R$ 1.234,56 (o espaço depois de R$ é inseparável, como o Intl gera). */
export function formatMoney(value: number): string {
  if (!Number.isFinite(value)) return "—";
  return brl.format(value === 0 ? 0 : value); // evita "-R$ 0,00"
}

/** 1.234,5 – casas decimais mínimas e máximas configuráveis. */
export function formatNumber(value: number, opts: { min?: number; max?: number } = {}): string {
  if (!Number.isFinite(value)) return "—";
  const { min = 0, max = 2 } = opts;
  return new Intl.NumberFormat(LOCALE, {
    minimumFractionDigits: min,
    maximumFractionDigits: max,
  }).format(value === 0 ? 0 : value);
}

/** Recebe fração (0,125) e mostra 12,5%. */
export function formatPercent(fraction: number, opts: { max?: number } = {}): string {
  if (!Number.isFinite(fraction)) return "—";
  return new Intl.NumberFormat(LOCALE, {
    style: "percent",
    maximumFractionDigits: opts.max ?? 2,
  }).format(fraction === 0 ? 0 : fraction);
}

const dateFmt = new Intl.DateTimeFormat(LOCALE, {
  timeZone: TIME_ZONE,
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
});

/** dd/mm/aaaa no fuso de São Paulo. */
export function formatDate(date: Date | string): string {
  const d = typeof date === "string" ? new Date(date) : date;
  if (Number.isNaN(d.getTime())) return "—";
  return dateFmt.format(d);
}

const timeFmt = new Intl.DateTimeFormat(LOCALE, {
  timeZone: TIME_ZONE,
  hour: "2-digit",
  minute: "2-digit",
});

/** dd/mm/aaaa às hh:mm no fuso de São Paulo (ex.: último uso de um aparelho). */
export function formatDateTime(date: Date | string): string {
  const d = typeof date === "string" ? new Date(date) : date;
  if (Number.isNaN(d.getTime())) return "—";
  return `${dateFmt.format(d)} às ${timeFmt.format(d)}`;
}

export type ParsedNumber = { value: number | null; valid: boolean };

/**
 * Lê números digitados por brasileiros. Aceita "1.234,56", "1234,56" e "1234.56" (mesmo valor),
 * prefixos/sufixos (R$, %, unidades) e espaços. Vazio → { value: null, valid: true }.
 * Regras para ponto sem vírgula: vários pontos = milhar; um ponto com exatamente 3 dígitos depois
 * e parte inteira sem zero à esquerda (ex.: "2.500") = milhar; senão é decimal ("1.5", "0.125").
 */
export function parseNumberBR(input: string): ParsedNumber {
  const raw = input.replace(/\s| /g, "").replace(/^R\$/i, "").replace(/%$/, "");
  if (raw === "") return { value: null, valid: true };
  if (!/^-?[\d.,]+$/.test(raw)) return { value: null, valid: false };

  const negative = raw.startsWith("-");
  const body = negative ? raw.slice(1) : raw;
  let normalized: string;

  const commas = (body.match(/,/g) ?? []).length;
  const dots = (body.match(/\./g) ?? []).length;

  if (commas > 1) return { value: null, valid: false };
  if (commas === 1) {
    const [int, dec] = body.split(",");
    if (dots > 0 && !/^\d{1,3}(\.\d{3})+$/.test(int)) return { value: null, valid: false };
    normalized = `${int.replace(/\./g, "")}.${dec}`;
  } else if (dots > 1) {
    if (!/^\d{1,3}(\.\d{3})+$/.test(body)) return { value: null, valid: false };
    normalized = body.replace(/\./g, "");
  } else if (dots === 1) {
    const [int, dec] = body.split(".");
    const thousands = dec.length === 3 && int.length > 0 && int.length <= 3 && !int.startsWith("0");
    normalized = thousands ? int + dec : body;
  } else {
    normalized = body;
  }

  if (normalized === ".") return { value: null, valid: false };
  const value = Number(normalized);
  if (!Number.isFinite(value)) return { value: null, valid: false };
  return { value: negative ? -value : value, valid: true };
}
