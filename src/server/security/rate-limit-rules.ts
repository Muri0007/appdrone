import { createHash } from "node:crypto";

/** Limites de tentativas por ação (ADR-0016 §4). Janela fixa, contada no Postgres. */
export const RATE_LIMITS = {
  login: [
    { scope: "ip", limit: 20, windowSeconds: 5 * 60 },
    { scope: "email", limit: 8, windowSeconds: 15 * 60 },
  ],
  signup: [{ scope: "ip", limit: 10, windowSeconds: 60 * 60 }],
  "otp-request": [
    { scope: "ip", limit: 20, windowSeconds: 60 * 60 },
    { scope: "email", limit: 5, windowSeconds: 60 * 60 },
  ],
  "otp-verify": [
    { scope: "ip", limit: 30, windowSeconds: 15 * 60 },
    { scope: "email", limit: 10, windowSeconds: 15 * 60 },
  ],
  "password-reset": [
    { scope: "ip", limit: 20, windowSeconds: 60 * 60 },
    { scope: "email", limit: 5, windowSeconds: 60 * 60 },
  ],
  invite: [
    { scope: "user", limit: 20, windowSeconds: 60 * 60 },
    { scope: "org", limit: 50, windowSeconds: 24 * 60 * 60 },
  ],
  "data-export": [{ scope: "user", limit: 5, windowSeconds: 24 * 60 * 60 }],
  reauth: [{ scope: "user", limit: 10, windowSeconds: 15 * 60 }],
  "org-create": [{ scope: "user", limit: 10, windowSeconds: 24 * 60 * 60 }],
  "email-change": [{ scope: "user", limit: 5, windowSeconds: 60 * 60 }],
  "account-delete": [{ scope: "user", limit: 5, windowSeconds: 60 * 60 }],
  // Página pública da proposta (F6): quem erra o endereço muitas vezes, quem tenta aceitar/pedir ajuste em excesso.
  // Modo campo (F7): envio da fila e pacote do aparelho.
  "field-sync": [{ scope: "user", limit: 60, windowSeconds: 60 }],
  "quote-miss": [{ scope: "ip", limit: 60, windowSeconds: 10 * 60 }],
  "quote-email": [{ scope: "user", limit: 20, windowSeconds: 60 * 60 }],
  "quote-file": [{ scope: "ip", limit: 40, windowSeconds: 10 * 60 }],
  "quote-accept": [
    { scope: "ip", limit: 15, windowSeconds: 60 * 60 },
    { scope: "link", limit: 15, windowSeconds: 60 * 60 },
  ],
  "quote-adjust": [
    { scope: "ip", limit: 10, windowSeconds: 60 * 60 },
    { scope: "link", limit: 10, windowSeconds: 60 * 60 },
  ],
} as const satisfies Record<
  string,
  readonly {
    scope: "ip" | "email" | "user" | "org" | "link";
    limit: number;
    windowSeconds: number;
  }[]
>;

export type RateLimitAction = keyof typeof RATE_LIMITS;
export type RateLimitIds = Partial<Record<"ip" | "email" | "user" | "org" | "link", string | null>>;
export type RateLimitCheck = { key: string; limit: number; windowSeconds: number };

/** Chaves a contar. E-mail e IP entram só como hash (o banco não guarda o dado pessoal). */
export function rateLimitChecks(action: RateLimitAction, ids: RateLimitIds): RateLimitCheck[] {
  return RATE_LIMITS[action].flatMap((rule) => {
    const raw = ids[rule.scope];
    if (!raw) return [];
    const value = rule.scope === "email" ? raw.trim().toLowerCase() : raw;
    const hash = createHash("sha256").update(value).digest("hex").slice(0, 32);
    return [
      {
        key: `${action}:${rule.scope}:${hash}`,
        limit: rule.limit,
        windowSeconds: rule.windowSeconds,
      },
    ];
  });
}
