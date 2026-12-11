import "server-only";
import { createServerClient } from "@supabase/ssr";
import { cookies, headers } from "next/headers";
import type { Database } from "@/server/db/types";
import { serverEnv } from "@/server/env";
import { clientIp } from "@/server/request";
import { hardenCookie } from "./cookie-options";

/**
 * Cliente Supabase do servidor, com a sessão da pessoa (RLS vale).
 * Cookies sempre httpOnly (ADR-0016 §2): o navegador nunca recebe o token.
 */
export async function createClient() {
  const env = serverEnv();
  const store = await cookies();
  const h = await headers();
  const forwarded: Record<string, string> = {};
  const ua = h.get("user-agent");
  if (ua) forwarded["User-Agent"] = ua.slice(0, 512);
  const ip = clientIp(h);
  if (ip) forwarded["X-Forwarded-For"] = ip;

  return createServerClient<Database>(
    env.NEXT_PUBLIC_SUPABASE_URL,
    env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
    {
      cookieOptions: hardenCookie(undefined, env.NEXT_PUBLIC_SITE_URL),
      global: { headers: forwarded },
      cookies: {
        getAll: () => store.getAll(),
        setAll(list) {
          try {
            for (const { name, value, options } of list) {
              store.set(name, value, hardenCookie(options, env.NEXT_PUBLIC_SITE_URL));
            }
          } catch {
            // Server Components não gravam cookie; o proxy (src/proxy.ts) renova a sessão.
          }
        },
      },
    },
  );
}
