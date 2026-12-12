/** Nome automático do serviço (docs/F5-PLANO.md decisão 4): "Fazenda Boa Vista · soja · dez/2026". */
const MONTHS = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];
export const MAX_TITLE = 160;

/** "dez/2026" a partir de "2026-12-12" (ou de uma data). */
export function monthLabel(date: string | Date): string {
  const [y, m] =
    typeof date === "string"
      ? date.split("-").map(Number)
      : [date.getFullYear(), date.getMonth() + 1];
  return `${MONTHS[(m ?? 1) - 1] ?? "jan"}/${y}`;
}

export function autoTitle(parts: {
  propertyName?: string | null;
  clientName?: string | null;
  crop?: string | null;
  date: string | Date;
}): string {
  const who = parts.propertyName?.trim() || parts.clientName?.trim() || "Serviço";
  const title = [who, parts.crop?.trim(), monthLabel(parts.date)].filter(Boolean).join(" · ");
  return title.length <= MAX_TITLE ? title : `${title.slice(0, MAX_TITLE - 1).trimEnd()}…`;
}

/** O nome para mostrar: o ponto do meio fica grudado na palavra de antes, para nunca começar uma linha. */
export const displayTitle = (title: string) => title.replaceAll(" · ", "\u00a0· ");
