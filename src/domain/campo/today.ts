/* O que a tela "Hoje no campo" mostra, a partir do que está no aparelho (F7, plano §4). */
import type { FieldKind } from "./ops";

type Record_ = {
  key: string;
  kind: FieldKind;
  id: string;
  jobId: string;
  data: Record<string, unknown>;
  deleted: boolean;
};
type Op = { key: string; state: "queued" | "conflict" | "rejected"; createdAt: number };

export type EntryStatus = "sent" | "pending" | "conflict" | "rejected";
export type Entry = Record_ & { day: string; status: EntryStatus };

const ORDER: FieldKind[] = ["field_log", "application", "extra"];

export const dayOf = (r: Pick<Record_, "kind" | "data">) =>
  String((r.kind === "extra" ? r.data.occurred_on : r.data.day) ?? "");

export function todayView(records: Record_[], ops: Op[], jobId: string, today: string) {
  const statusOf = (key: string): EntryStatus => {
    const mine = ops.filter((op) => op.key === key);
    if (mine.some((op) => op.state === "conflict")) return "conflict";
    if (mine.some((op) => op.state === "rejected")) return "rejected";
    return mine.length > 0 ? "pending" : "sent";
  };
  const all: Entry[] = records
    .filter((r) => r.jobId === jobId && !r.deleted)
    .map((r) => ({ ...r, day: dayOf(r), status: statusOf(r.key) }));
  const logs = all.filter((e) => e.kind === "field_log");
  const hectares = (e: Entry) => Number(e.data.hectares ?? 0);
  const todayLog = logs.find((e) => e.day === today) ?? null;
  const needsYou = (e: Entry) => e.status === "conflict" || e.status === "rejected";
  const byKind = (a: Entry, b: Entry) => ORDER.indexOf(a.kind) - ORDER.indexOf(b.kind);
  return {
    todayLog,
    dayHa: todayLog ? hectares(todayLog) : null,
    doneHa: logs.reduce((total, e) => total + hectares(e), 0),
    logs,
    // Hoje primeiro; depois, o que ficou de outros dias e ainda espera a pessoa ou o envio.
    entries: [
      ...all.filter((e) => e.day === today).sort(byKind),
      ...all
        .filter((e) => e.day !== today && e.status !== "sent")
        .sort((a, b) => Number(needsYou(b)) - Number(needsYou(a)) || a.day.localeCompare(b.day)),
    ],
  };
}
