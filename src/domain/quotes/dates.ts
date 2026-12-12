/** Datas da proposta: "AAAA-MM-DD" no horário de Brasília. Só calendário (nada de regra de negócio). */
import { TIME_ZONE } from "@/lib/format";

const dayFmt = new Intl.DateTimeFormat("en-CA", {
  timeZone: TIME_ZONE,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

/** Hoje no Brasil, como "AAAA-MM-DD". */
export const todayBR = (now: Date = new Date()): string => dayFmt.format(now);

/** Soma dias a uma data "AAAA-MM-DD" (calendário, sem fuso). */
export function addDays(isoDate: string, days: number): string {
  const d = new Date(`${isoDate}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

/** "AAAA-MM-DD" → "dd/mm/aaaa". */
export function formatIsoDate(isoDate: string): string {
  const [y, m, d] = isoDate.split("-");
  return `${d}/${m}/${y}`;
}
