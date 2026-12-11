"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { clientToRow, propertyToRow } from "@/domain/cadastros/client-rows";
import { clientFormSchema, propertyFormSchema } from "@/domain/cadastros/clients";
import { fieldErrorsOf, type CadastroErrorCode } from "@/domain/cadastros/errors";
import { requireMember } from "@/server/auth/organization";
import {
  insertRow,
  restoreRow,
  softDelete,
  updateVersioned,
  type SaveOutcome,
} from "@/server/cadastros/rows";
import { createClient } from "@/server/supabase/server";

export type SaveClientResult =
  | { status: "success"; id: string; updatedAt: string }
  | {
      status: "error";
      error: CadastroErrorCode;
      fieldErrors?: Record<string, CadastroErrorCode>;
      /** Versão que está no banco agora (só no conflito). */
      currentUpdatedAt?: string | null;
    };
export type SimpleClientResult =
  { status: "success" } | { status: "error"; error: CadastroErrorCode };

const fail = (
  error: CadastroErrorCode,
  extra: { fieldErrors?: Record<string, CadastroErrorCode>; currentUpdatedAt?: string | null } = {},
): SaveClientResult => ({ status: "error", error, ...extra });

const saveInput = z.object({
  /** `null` = cliente novo. */
  id: z.uuid().nullable(),
  values: z.unknown(),
  /** `updated_at` que a tela carregou (obrigatório para mudar um cliente que já existe). */
  expectedUpdatedAt: z.string().max(60).nullable(),
});
const savePropertyInput = saveInput.extend({ clientId: z.uuid() });
/** `clientId` (opcional) só serve para atualizar a página do cliente depois de mexer numa propriedade. */
const idInput = z.object({ id: z.uuid(), clientId: z.uuid().optional() });

function revalidate(clientId?: string) {
  revalidatePath("/clientes");
  if (clientId) revalidatePath(`/clientes/${clientId}`);
  revalidatePath("/inicio");
}

function done(outcome: SaveOutcome, clientId?: string): SaveClientResult {
  if (!outcome.ok) return fail(outcome.error, { currentUpdatedAt: outcome.currentUpdatedAt });
  revalidate(clientId);
  return { status: "success", id: outcome.id, updatedAt: outcome.updatedAt };
}

/** Qualquer membro cadastra e edita clientes e propriedades (decisão 9 do plano da F4); a RLS também garante. */
export async function saveClientAction(input: unknown): Promise<SaveClientResult> {
  const { membership } = await requireMember();
  const request = saveInput.safeParse(input);
  if (!request.success) return fail("generic");
  const parsed = clientFormSchema.safeParse(request.data.values);
  if (!parsed.success) return fail("generic", { fieldErrors: fieldErrorsOf(parsed.error.issues) });

  const db = await createClient();
  const row = clientToRow(parsed.data);
  if (request.data.id === null) {
    return done(await insertRow(db, "clients", { organization_id: membership.orgId, ...row }));
  }
  if (!request.data.expectedUpdatedAt) return fail("generic");
  return done(
    await updateVersioned(
      db,
      "clients",
      membership.orgId,
      request.data.id,
      row,
      request.data.expectedUpdatedAt,
    ),
    request.data.id,
  );
}

export async function saveClientPropertyAction(input: unknown): Promise<SaveClientResult> {
  const { membership } = await requireMember();
  const request = savePropertyInput.safeParse(input);
  if (!request.success) return fail("generic");
  const parsed = propertyFormSchema.safeParse(request.data.values);
  if (!parsed.success) return fail("generic", { fieldErrors: fieldErrorsOf(parsed.error.issues) });

  const db = await createClient();
  const row = propertyToRow(parsed.data);
  if (request.data.id === null) {
    return done(
      await insertRow(db, "properties", {
        organization_id: membership.orgId,
        client_id: request.data.clientId,
        ...row,
      }),
      request.data.clientId,
    );
  }
  if (!request.data.expectedUpdatedAt) return fail("generic");
  return done(
    await updateVersioned(
      db,
      "properties",
      membership.orgId,
      request.data.id,
      row,
      request.data.expectedUpdatedAt,
    ),
    request.data.clientId,
  );
}

async function setRemoved(
  orgId: string,
  table: "clients" | "properties",
  input: unknown,
  removed: boolean,
): Promise<SimpleClientResult> {
  const request = idInput.safeParse(input);
  if (!request.success) return { status: "error", error: "generic" };
  const db = await createClient();
  const error = removed
    ? await softDelete(db, table, orgId, request.data.id)
    : await restoreRow(db, table, orgId, request.data.id);
  if (error) return { status: "error", error };
  revalidate(request.data.clientId);
  return { status: "success" };
}

export async function removeClientAction(input: unknown): Promise<SimpleClientResult> {
  const { membership } = await requireMember();
  return setRemoved(membership.orgId, "clients", input, true);
}
export async function restoreClientAction(input: unknown): Promise<SimpleClientResult> {
  const { membership } = await requireMember();
  return setRemoved(membership.orgId, "clients", input, false);
}
export async function removePropertyAction(input: unknown): Promise<SimpleClientResult> {
  const { membership } = await requireMember();
  return setRemoved(membership.orgId, "properties", input, true);
}
export async function restorePropertyAction(input: unknown): Promise<SimpleClientResult> {
  const { membership } = await requireMember();
  return setRemoved(membership.orgId, "properties", input, false);
}
