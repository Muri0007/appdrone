import { formatDateTime } from "@/lib/format";
import { formatIsoDate } from "./dates";
import type { StampState } from "./stamp-state";

/** Tradutor dos textos do carimbo (`quotes.view.stamp.*`). */
type StampT = (key: string, values?: Record<string, string | number>) => string;

/**
 * O texto do carimbo de situação: o mesmo na tela, no PDF e na página pública. Sempre com a data (nunca só cor).
 * `validUntil`: "AAAA-MM-DD". `acceptance.at` e `closedAt`: instantes ISO.
 */
export function stampText(
  i: {
    state: StampState;
    validUntil: string;
    acceptance?: { name: string; at: string } | null;
    closedAt?: string | null;
  },
  t: StampT,
): string {
  const until = formatIsoDate(i.validUntil);
  switch (i.state) {
    case "issued":
      return t("issued", { date: until });
    case "expired":
      return t("expired", { date: until });
    case "accepted":
      return i.acceptance
        ? t("accepted", { date: formatDateTime(i.acceptance.at), name: i.acceptance.name })
        : t("acceptedPlain");
    case "rejected":
      return i.closedAt ? t("rejectedOn", { date: formatDateTime(i.closedAt) }) : t("rejected");
    case "superseded":
      return t("superseded");
    case "revoked":
      return t("revoked");
    default:
      return t("preview");
  }
}
