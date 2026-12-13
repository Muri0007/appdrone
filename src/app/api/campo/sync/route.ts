import { handleSync } from "@/server/campo/sync";
import { syncDeps } from "@/server/campo/sync-deps";

export async function POST(request: Request) {
  return handleSync(request, await syncDeps());
}
