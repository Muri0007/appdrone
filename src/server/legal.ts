import "server-only";
import { LEGAL_VERSION } from "@/domain/legal";
import { createAdminClient } from "@/server/supabase/admin";
import { createClient } from "@/server/supabase/server";

/** A pessoa já aceitou Termos e Privacidade (qualquer versão)? Quem entrou pelo Google ainda não. */
export async function hasAcceptedLegal(userId: string): Promise<boolean> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("legal_acceptances")
    .select("document")
    .eq("user_id", userId);
  if (error) throw new Error(`Falha ao ler aceites: ${error.message}`);
  const docs = new Set((data ?? []).map((r) => r.document));
  return docs.has("terms") && docs.has("privacy");
}

/** Grava o aceite dos dois documentos na versão atual. Só o servidor escreve (RLS sem insert para usuários). */
export async function recordLegalAcceptance(userId: string, ip: string | null): Promise<boolean> {
  const { error } = await createAdminClient()
    .from("legal_acceptances")
    .insert([
      { user_id: userId, document: "terms", version: LEGAL_VERSION, ip },
      { user_id: userId, document: "privacy", version: LEGAL_VERSION, ip },
    ]);
  if (error) {
    console.error(
      JSON.stringify({ level: "error", msg: "legal_acceptance_failed", error: error.message }),
    );
    return false;
  }
  return true;
}
