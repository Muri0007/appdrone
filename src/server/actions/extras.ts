"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { EXTRA_CATEGORIES, JOB_STAGES } from "@/domain/calc/schemas";
import { jobErrorOf, type JobErrorCode } from "@/domain/jobs/errors";
import { requireMember } from "@/server/auth/organization";
import { createClient } from "@/server/supabase/server";

type Result = { status: "success"; id: string } | { status: "error"; error: JobErrorCode };
const fail = (error: JobErrorCode): Result => ({ status: "error", error });

const saveInput = z.object({
  jobId: z.uuid(),
  /** `null` = imprevisto novo. */
  id: z.uuid().nullable(),
  occurredOn: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  description: z.string().trim().min(1).max(200),
  category: z.enum(EXTRA_CATEGORIES).nullable(),
  stage: z.enum(JOB_STAGES),
  amount: z.number().min(0).max(9_999_999_999),
  note: z.string().max(500),
});

/** Registra ou corrige um imprevisto. O banco recusa se o serviço estiver fechado ou cancelado. */
export async function saveExtraAction(input: unknown): Promise<Result> {
  const { membership } = await requireMember();
  const request = saveInput.safeParse(input);
  if (!request.success) return fail("generic");
  const v = request.data;
  const db = await createClient();
  const row = {
    occurred_on: v.occurredOn,
    description: v.description,
    category: v.category,
    stage: v.stage,
    amount: v.amount,
    note: v.note.trim(),
  };
  if (v.id === null) {
    const { data, error } = await db
      .from("job_extras")
      .insert({ ...row, organization_id: membership.orgId, job_id: v.jobId })
      .select("id")
      .single();
    if (error) return fail(jobErrorOf(error));
    revalidatePath(`/servicos/${v.jobId}/imprevistos`);
    return { status: "success", id: data.id };
  }
  const { data, error } = await db
    .from("job_extras")
    .update(row)
    .eq("id", v.id)
    .eq("job_id", v.jobId)
    .eq("organization_id", membership.orgId)
    .is("deleted_at", null)
    .select("id");
  if (error) return fail(jobErrorOf(error));
  if (!data?.length) return fail("notFound");
  revalidatePath(`/servicos/${v.jobId}/imprevistos`);
  return { status: "success", id: v.id };
}

const removeInput = z.object({ jobId: z.uuid(), id: z.uuid() });

export async function removeExtraAction(input: unknown): Promise<Result> {
  const { membership } = await requireMember();
  const request = removeInput.safeParse(input);
  if (!request.success) return fail("generic");
  const { jobId, id } = request.data;
  const db = await createClient();
  const { data, error } = await db
    .from("job_extras")
    .update({ deleted_at: new Date().toISOString() })
    .eq("id", id)
    .eq("job_id", jobId)
    .eq("organization_id", membership.orgId)
    .is("deleted_at", null)
    .select("id");
  if (error) return fail(jobErrorOf(error));
  if (!data?.length) return fail("notFound");
  revalidatePath(`/servicos/${jobId}/imprevistos`);
  return { status: "success", id };
}
