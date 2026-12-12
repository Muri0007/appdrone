import type { QuoteDocument } from "./document";
import type { QuoteStatus } from "./status";

export type QuoteRecord = {
  id: string;
  jobId: string;
  /** `null` no rascunho: o número nasce na primeira emissão do serviço. */
  number: number | null;
  version: number | null;
  status: QuoteStatus;
  /** As escolhas do rascunho, como gravadas (leia com `parseQuoteOptions`). */
  options: unknown;
  /** O documento do cliente, só depois de emitida. */
  document: QuoteDocument | null;
  validUntil: string | null;
  issuedAt: string | null;
  acceptedAt: string | null;
  rejectedAt: string | null;
  rejectReason: string | null;
  supersededAt: string | null;
  firstViewedAt: string | null;
  logoPath: string | null;
  createdAt: string;
  /** Quem aceitou, quando o cliente aceitou pelo link. */
  acceptance: { name: string; at: string } | null;
};
