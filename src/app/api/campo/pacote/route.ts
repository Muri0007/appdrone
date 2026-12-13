import { getActiveMembership } from "@/server/auth/organization";
import { loadFieldPackage } from "@/server/campo/package";
import { fieldUserId } from "@/server/campo/session";
import { json } from "@/server/campo/sync";
import { checkRateLimit } from "@/server/security/rate-limit";

export async function GET() {
  const userId = await fieldUserId();
  if (!userId) return json({ error: "signed_out" }, 401);
  if (!(await checkRateLimit("field-sync", { user: userId }))) {
    return json({ error: "rate_limited" }, 429);
  }
  const membership = await getActiveMembership(userId);
  if (!membership) return json({ error: "no_organization" }, 403);
  return json({ userId, ...(await loadFieldPackage(membership.orgId, new Date())) });
}
