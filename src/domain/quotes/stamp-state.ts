import type { QuoteDisplayStatus } from "./status";

/** Situação como o documento mostra no carimbo. `revoked`: o dono desativou o link (só na página pública). */
export type StampState = QuoteDisplayStatus | "revoked" | "preview";
