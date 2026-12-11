"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { defaultSettings } from "@/domain/cadastros/defaults";
import { CADASTRO_ERROR_CODES, type CadastroErrorCode } from "@/domain/cadastros/errors";
import { reconcileExampleFlags, SETTINGS_EXAMPLE_KEYS } from "@/domain/cadastros/example-flags";
import { settingsFormSchema } from "@/domain/cadastros/settings";
import { roleAtLeast } from "@/domain/roles";
import { requireMember } from "@/server/auth/organization";
import { createClient } from "@/server/supabase/server";

export type SaveSettingsResult =
  | { status: "success"; updatedAt: string; flags: string[] }
  | {
      status: "error";
      error: CadastroErrorCode;
      fieldErrors?: Record<string, CadastroErrorCode>;
      /** Versão que está no banco agora (só no conflito): permite "salvar as minhas por cima". */
      currentUpdatedAt?: string | null;
    };

const fail = (
  error: CadastroErrorCode,
  extra: { fieldErrors?: Record<string, CadastroErrorCode>; currentUpdatedAt?: string | null } = {},
): SaveSettingsResult => ({ status: "error", error, ...extra });

const inputSchema = z.object({
  settings: z.unknown(),
  /** Campos que a tela ainda mostra como exemplo. Só serve para tirar o aviso, nunca para pôr. */
  flags: z.array(z.string().max(80)).max(50),
  /** `updated_at` que a tela carregou; `null` = ainda não existia linha. */
  expectedUpdatedAt: z.string().max(60).nullable(),
});

/**
 * Salva os Parâmetros da empresa (T4.2). Só titular e admin (a RLS também barra). Confere a versão que a tela carregou:
 * se outro aparelho salvou antes, responde "conflict" em vez de apagar a mudança do outro.
 */
export async function saveSettingsAction(input: unknown): Promise<SaveSettingsResult> {
  const { membership } = await requireMember();
  if (!roleAtLeast(membership.role, "admin")) return fail("notAllowed");

  const request = inputSchema.safeParse(input);
  if (!request.success) return fail("generic");
  const parsed = settingsFormSchema.safeParse(request.data.settings);
  if (!parsed.success) {
    const fieldErrors: Record<string, CadastroErrorCode> = {};
    for (const issue of parsed.error.issues) {
      const code = (CADASTRO_ERROR_CODES as readonly string[]).includes(issue.message)
        ? (issue.message as CadastroErrorCode)
        : "generic";
      fieldErrors[issue.path.join(".")] ??= code;
    }
    return fail("generic", { fieldErrors });
  }

  const supabase = await createClient();
  const { data: row, error: readError } = await supabase
    .from("org_settings")
    .select("data, example_flags, updated_at")
    .eq("organization_id", membership.orgId)
    .maybeSingle();
  if (readError) return fail("generic");
  const current = row?.updated_at ?? null;
  if (current !== request.data.expectedUpdatedAt) {
    return fail("conflict", { currentUpdatedAt: current });
  }

  // Linha criada só pelo "Não tenho" (sem parâmetros salvos): os campos que faltam valem o exemplo e seguem marcados.
  const rowData = row ? (row.data as Record<string, unknown>) : {};
  const storedData = { ...defaultSettings, ...rowData } as Record<string, unknown>;
  const storedFlags = new Set(
    row && Array.isArray(row.example_flags) ? (row.example_flags as string[]) : [],
  );
  for (const key of SETTINGS_EXAMPLE_KEYS) if (!row || !(key in rowData)) storedFlags.add(key);
  const flags = reconcileExampleFlags(
    [...storedFlags],
    request.data.flags,
    storedData,
    parsed.data as Record<string, unknown>,
  );
  const payload = { data: parsed.data, example_flags: flags, schema_version: 1 };

  if (row) {
    const { data, error } = await supabase
      .from("org_settings")
      .update(payload)
      .eq("organization_id", membership.orgId)
      .eq("updated_at", row.updated_at)
      .select("updated_at");
    if (error) return fail("generic");
    // Nenhuma linha: outro aparelho salvou entre a leitura e a gravação.
    if (!data?.length) return fail("conflict", { currentUpdatedAt: current });
    revalidate();
    return { status: "success", updatedAt: data[0].updated_at, flags };
  }
  const { data, error } = await supabase
    .from("org_settings")
    .insert({ organization_id: membership.orgId, ...payload })
    .select("updated_at")
    .single();
  if (error) return fail(error.code === "23505" ? "conflict" : "generic");
  revalidate();
  return { status: "success", updatedAt: data.updated_at, flags };
}

function revalidate() {
  revalidatePath("/mais/parametros");
  revalidatePath("/mais");
  revalidatePath("/inicio");
}
