import "server-only";
import type { Json } from "@/server/db/types";
import { serverEnv } from "@/server/env";
import { checkRateLimit } from "@/server/security/rate-limit";
import { createClient } from "@/server/supabase/server";
import { fieldUserId } from "./session";
import type { SyncDeps } from "./sync";

export async function syncDeps(): Promise<SyncDeps> {
  const supabase = await createClient();
  return {
    siteUrl: serverEnv().NEXT_PUBLIC_SITE_URL,
    userId: fieldUserId,
    withinLimit: (user) => checkRateLimit("field-sync", { user }),
    async apply(op) {
      // Roda como a pessoa logada: a RLS decide o que entra.
      const { data, error } = await supabase.rpc("apply_field_op", { op: op as unknown as Json });
      if (error) throw new Error(`apply_field_op: ${error.message}`);
      return data as { status: "applied" | "conflict" | "rejected" };
    },
  };
}
