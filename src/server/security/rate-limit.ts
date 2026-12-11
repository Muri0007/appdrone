import "server-only";
import { createAdminClient } from "@/server/supabase/admin";
import { rateLimitChecks, type RateLimitAction, type RateLimitIds } from "./rate-limit-rules";

/**
 * Conta a tentativa e diz se ainda está dentro do limite. Se o banco não responder, nega (falha fechada):
 * sem banco o login também não funcionaria.
 */
export async function checkRateLimit(action: RateLimitAction, ids: RateLimitIds): Promise<boolean> {
  const checks = rateLimitChecks(action, ids);
  if (checks.length === 0) return true;
  const admin = createAdminClient();
  const results = await Promise.all(
    checks.map((c) =>
      admin.rpc("rate_limit_hit", {
        p_key: c.key,
        p_limit: c.limit,
        p_window_seconds: c.windowSeconds,
      }),
    ),
  );
  return results.every((r) => !r.error && r.data === true);
}
