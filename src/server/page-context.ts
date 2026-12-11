import "server-only";
import { headers } from "next/headers";

/** Nonce da CSP desta requisição (gerado em src/proxy.ts) e chave pública do anti-robô. */
export async function authPageContext() {
  const nonce = (await headers()).get("x-nonce") ?? undefined;
  const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY || undefined;
  const googleEnabled = process.env.NEXT_PUBLIC_GOOGLE_AUTH === "on";
  return { nonce, siteKey, googleEnabled };
}
