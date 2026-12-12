"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { jobPurchaseSchema } from "@/domain/calc/schemas";
import { jobErrorOf, type JobErrorCode } from "@/domain/jobs/errors";
import { requireMember } from "@/server/auth/organization";
import type { Json } from "@/server/db/types";
import { createClient } from "@/server/supabase/server";

type Result = { status: "success"; id?: string } | { status: "error"; error: JobErrorCode };
const fail = (error: JobErrorCode): Result => ({ status: "error", error });

const saveInput = z.object({
  name: z.string().trim().min(1).max(80),
  items: z.array(jobPurchaseSchema.omit({ actualAmount: true })).max(100),
});

/** Guarda a lista de compras de agora como modelo (até 10 por empresa, nomes sem repetir). */
export async function saveTemplateAction(input: unknown): Promise<Result> {
  const { membership } = await requireMember();
  const request = saveInput.safeParse(input);
  if (!request.success) return fail("nameRequired");
  const db = await createClient();
  const { data, error } = await db
    .from("purchase_templates")
    .insert({
      organization_id: membership.orgId,
      name: request.data.name,
      items: request.data.items as unknown as NonNullable<Json>,
    })
    .select("id")
    .single();
  if (error) return fail(jobErrorOf(error));
  revalidatePath("/servicos");
  return { status: "success", id: data.id };
}

/** Tira um modelo da lista (os serviços que já usaram a lista não mudam). */
export async function removeTemplateAction(input: unknown): Promise<Result> {
  const { membership } = await requireMember();
  const request = z.object({ id: z.uuid() }).safeParse(input);
  if (!request.success) return fail("generic");
  const db = await createClient();
  const { error } = await db
    .from("purchase_templates")
    .update({ deleted_at: new Date().toISOString() })
    .eq("id", request.data.id)
    .eq("organization_id", membership.orgId);
  if (error) return fail(jobErrorOf(error));
  revalidatePath("/servicos");
  return { status: "success" };
}
