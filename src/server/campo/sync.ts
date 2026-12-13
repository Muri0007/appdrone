/*
 * Envio da fila do campo (F7, decisão 5). A regra fica aqui, separada da rota, para ser testada sem o Next.
 * A permissão de verdade é a RLS: `apply` roda no banco como a pessoa logada.
 */
import { opSchema, syncRequestSchema, type FieldOp, type OpResult } from "@/domain/campo/ops";

const MAX_BYTES = 256 * 1024;

export type SyncDeps = {
  siteUrl: string;
  userId: () => Promise<string | null>;
  withinLimit: (userId: string) => Promise<boolean>;
  apply: (op: FieldOp) => Promise<Omit<OpResult, "opId">>;
};

export const json = (body: unknown, status = 200) =>
  Response.json(body, { status, headers: { "Cache-Control": "private, no-store" } });

export async function handleSync(request: Request, deps: SyncDeps): Promise<Response> {
  // Só o próprio app: um site de fora não consegue enviar com o cookie da pessoa.
  if (request.headers.get("origin") !== new URL(deps.siteUrl).origin) {
    return json({ error: "forbidden" }, 403);
  }
  const userId = await deps.userId();
  if (!userId) return json({ error: "signed_out" }, 401);
  if (!(await deps.withinLimit(userId))) return json({ error: "rate_limited" }, 429);

  const text = await request.text();
  if (text.length > MAX_BYTES) return json({ error: "too_large" }, 413);
  let body: unknown;
  try {
    body = JSON.parse(text);
  } catch {
    return json({ error: "invalid" }, 400);
  }
  const batch = syncRequestSchema.safeParse(body);
  if (!batch.success) return json({ error: "invalid" }, 400);

  const results: OpResult[] = [];
  for (const raw of batch.data.ops) {
    const op = opSchema.safeParse(raw);
    if (!op.success) {
      const opId = (raw as { opId?: unknown } | null)?.opId;
      if (typeof opId === "string") {
        results.push({ opId, status: "rejected", reason: "invalid" });
      }
      continue;
    }
    try {
      results.push({ opId: op.data.opId, ...(await deps.apply(op.data)) });
    } catch {
      break; // Em ordem: depois de uma falha nada passa na frente.
    }
  }
  return json({ results });
}
