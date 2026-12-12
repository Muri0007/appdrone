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

import type { QuoteEventKind } from "./status";

/** Uma linha do histórico da proposta (emitida, aberta, pediu ajuste, aceita…). */
export type QuoteEventRecord = {
  id: string;
  kind: QuoteEventKind;
  at: string;
  actorName: string | null;
  message: string | null;
  /** Ainda não vista por ninguém da empresa (só importa para aceite e pedido de ajuste). */
  unseen: boolean;
};

/** Novidade de proposta que o dono ainda não viu (Início e lista de propostas). */
export type QuoteNotice = {
  eventId: string;
  kind: "accepted" | "adjust_requested";
  at: string;
  actorName: string | null;
  message: string | null;
  quoteId: string;
  jobId: string;
  number: number;
  version: number;
};

/** Contato do cliente do serviço, para preencher o WhatsApp e o e-mail. */
export type ClientContact = { name: string; phone: string | null; email: string | null };
