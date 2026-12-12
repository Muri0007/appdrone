import "server-only";
import { parseQuoteSettings, type QuoteSettingsData } from "@/domain/quotes/settings";
import { createClient } from "@/server/supabase/server";

export type QuoteSettingsRecord = {
  settings: QuoteSettingsData;
  /** Versão que a tela carregou (confere no salvamento). `null` = a empresa ainda não salvou o modelo. */
  updatedAt: string | null;
  company: { name: string; taxId: string | null; state: string };
  logoPath: string | null;
  /** Endereço temporário para mostrar o logotipo na tela (o arquivo é privado). */
  logoUrl: string | null;
};

/** Modelo da proposta da empresa. Sem linha no banco: mostra o padrão (validade de 7 dias e os termos-modelo). */
export async function loadQuoteSettings(orgId: string): Promise<QuoteSettingsRecord> {
  const supabase = await createClient();
  const [{ data: row, error }, { data: org, error: orgError }] = await Promise.all([
    supabase
      .from("quote_settings")
      .select("data, updated_at")
      .eq("organization_id", orgId)
      .maybeSingle(),
    supabase
      .from("organizations")
      .select("name, tax_id, state, logo_path")
      .eq("id", orgId)
      .maybeSingle(),
  ]);
  if (error) throw new Error(`Falha ao ler o modelo da proposta: ${error.message}`);
  if (orgError || !org) throw new Error("Falha ao ler os dados da empresa.");
  let logoUrl: string | null = null;
  if (org.logo_path) {
    const signed = await supabase.storage.from("org-logos").createSignedUrl(org.logo_path, 3600);
    logoUrl = signed.data?.signedUrl ?? null;
  }
  return {
    settings: parseQuoteSettings(row?.data),
    updatedAt: row?.updated_at ?? null,
    company: { name: org.name, taxId: org.tax_id, state: org.state },
    logoPath: org.logo_path,
    logoUrl,
  };
}
