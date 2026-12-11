import { SESSION_MAX_DAYS } from "@/server/auth/claims";

/** Opções mínimas dos cookies de sessão (CLAUDE.md §6, ADR-0016 §2). */
export type CookieOptions = {
  httpOnly?: boolean;
  secure?: boolean;
  sameSite?: "lax" | "strict" | "none" | boolean;
  path?: string;
  maxAge?: number;
  domain?: string;
  expires?: Date;
};

const MAX_AGE = SESSION_MAX_DAYS * 24 * 3600;

/** Força `httpOnly`, `SameSite=Lax`, `Secure` (em https) e no máximo 30 dias. Apagar cookie (maxAge 0) continua apagando. */
export function hardenCookie(options: CookieOptions | undefined, siteUrl: string): CookieOptions {
  const maxAge =
    options?.maxAge === undefined ? MAX_AGE : Math.min(Math.max(options.maxAge, 0), MAX_AGE);
  const { expires, ...rest } = options ?? {};
  return {
    ...rest,
    ...(maxAge === 0 && expires ? { expires } : {}),
    httpOnly: true,
    secure: siteUrl.startsWith("https://"),
    sameSite: "lax",
    path: "/",
    maxAge,
  };
}
