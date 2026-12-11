import "server-only";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/server/db/types";
import { serverEnv } from "@/server/env";

/**
 * Cliente com a chave secreta: IGNORA a RLS. Só para o que a pessoa não pode fazer com a própria sessão
 * (auditoria, aceite legal, limite de tentativas, prévia de convite, excluir conta). Nunca importar fora de src/server.
 */
export function createAdminClient() {
  const env = serverEnv();
  return createClient<Database>(env.NEXT_PUBLIC_SUPABASE_URL, env.SUPABASE_SECRET_KEY, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
}
