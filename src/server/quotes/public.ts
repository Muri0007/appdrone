import "server-only";
import { parsePublicLookup, QUOTE_TOKEN_RE, type PublicQuoteLookup } from "@/domain/quotes/public";
import { sniffLogoType, type LogoMime } from "@/domain/logo";
import { createAdminClient } from "@/server/supabase/admin";
import { hashLinkToken } from "./token";

/**
 * Lê a proposta pelo token do link, com a função `public_quote_view` do banco (só a chave secreta executa; nenhuma
 * tabela fica aberta ao visitante). Token com formato errado nem chega ao banco. `track` falso = não conta como visita
 * (robô de pré-visualização do WhatsApp, baixar PDF e logotipo).
 */
export async function lookupPublicQuote(
  token: string,
  { track }: { track: boolean },
): Promise<PublicQuoteLookup> {
  if (!QUOTE_TOKEN_RE.test(token)) return { kind: "notFound" };
  const { data, error } = await createAdminClient().rpc("public_quote_view", {
    p_hash: hashLinkToken(token),
    p_track: track,
  });
  if (error) {
    console.error(
      JSON.stringify({ level: "error", msg: "public_quote_view_failed", code: error.code }),
    );
    throw new Error("public_quote_view");
  }
  return parsePublicLookup(data);
}

/** Bytes do logotipo da proposta (cópia feita na emissão), para a página pública e para o PDF. */
export async function loadPublicLogo(
  logoPath: string | null,
): Promise<{ bytes: Uint8Array; contentType: LogoMime } | null> {
  if (!logoPath) return null;
  const { data, error } = await createAdminClient().storage.from("org-logos").download(logoPath);
  if (error || !data) return null;
  const bytes = new Uint8Array(await data.arrayBuffer());
  const contentType = sniffLogoType(bytes);
  return contentType ? { bytes, contentType } : null;
}
