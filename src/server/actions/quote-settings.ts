"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { LOGO_TYPES, logoProblem, sniffLogoType, type LogoProblem } from "@/domain/logo";
import { QUOTE_SETTINGS_VERSION, quoteSettingsSchema } from "@/domain/quotes/settings";
import { roleAtLeast } from "@/domain/roles";
import { requireMember } from "@/server/auth/organization";
import { createClient } from "@/server/supabase/server";

export type QuoteSettingsErrorCode = "generic" | "notAllowed" | "conflict" | "invalid";

export type SaveQuoteSettingsResult =
  | { status: "success"; updatedAt: string }
  | {
      status: "error";
      error: QuoteSettingsErrorCode;
      /** Campo → código do schema ("required", "tooLong", "min", "max", "email", "tooMany"). */
      fieldErrors?: Record<string, string>;
      currentUpdatedAt?: string | null;
    };

const fail = (
  error: QuoteSettingsErrorCode,
  extra: { fieldErrors?: Record<string, string>; currentUpdatedAt?: string | null } = {},
): SaveQuoteSettingsResult => ({ status: "error", error, ...extra });

const inputSchema = z.object({
  settings: z.unknown(),
  /** `updated_at` que a tela carregou; `null` = ainda não existia linha. */
  expectedUpdatedAt: z.string().max(60).nullable(),
});

/**
 * Salva o modelo da proposta (T6.3). Só titular e admin (a RLS também barra). Confere a versão que a tela carregou: se
 * outro aparelho salvou antes, responde "conflict" em vez de apagar a mudança do outro. Propostas já emitidas não mudam
 * (cada uma guarda a cópia do que valia na emissão).
 */
export async function saveQuoteSettingsAction(input: unknown): Promise<SaveQuoteSettingsResult> {
  const { membership } = await requireMember();
  if (!roleAtLeast(membership.role, "admin")) return fail("notAllowed");

  const request = inputSchema.safeParse(input);
  if (!request.success) return fail("generic");
  const parsed = quoteSettingsSchema.safeParse(request.data.settings);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) fieldErrors[issue.path.join(".")] ??= issue.message;
    return fail("invalid", { fieldErrors });
  }

  const supabase = await createClient();
  const { data: row, error: readError } = await supabase
    .from("quote_settings")
    .select("updated_at")
    .eq("organization_id", membership.orgId)
    .maybeSingle();
  if (readError) return fail("generic");
  const current = row?.updated_at ?? null;
  if (current !== request.data.expectedUpdatedAt) {
    return fail("conflict", { currentUpdatedAt: current });
  }

  const payload = { data: parsed.data, schema_version: QUOTE_SETTINGS_VERSION };
  if (row) {
    const { data, error } = await supabase
      .from("quote_settings")
      .update(payload)
      .eq("organization_id", membership.orgId)
      .eq("updated_at", row.updated_at)
      .select("updated_at");
    if (error) return fail("generic");
    // Nenhuma linha: outro aparelho salvou entre a leitura e a gravação.
    if (!data?.length) return fail("conflict", { currentUpdatedAt: current });
    revalidate();
    return { status: "success", updatedAt: data[0].updated_at };
  }
  const { data, error } = await supabase
    .from("quote_settings")
    .insert({ organization_id: membership.orgId, ...payload })
    .select("updated_at")
    .single();
  if (error) return fail(error.code === "23505" ? "conflict" : "generic");
  revalidate();
  return { status: "success", updatedAt: data.updated_at };
}

export type LogoResult =
  | { status: "success"; logoUrl: string | null }
  | { status: "error"; error: LogoProblem | "generic" | "notAllowed" };

const LOGO_BUCKET = "org-logos";
const LOGO_EXTENSIONS = Object.values(LOGO_TYPES);

/**
 * Troca o logotipo da empresa (o mesmo do cadastro: `<empresa>/logo.<ext>`). O tipo vem dos primeiros bytes do arquivo,
 * não do nome. Só titular e admin (a RLS do Storage também exige).
 */
export async function uploadQuoteLogoAction(formData: FormData): Promise<LogoResult> {
  const { membership } = await requireMember();
  if (!roleAtLeast(membership.role, "admin")) return { status: "error", error: "notAllowed" };

  const file = formData.get("logo");
  if (!(file instanceof File) || file.size === 0) return { status: "error", error: "logoType" };
  const bytes = new Uint8Array(await file.arrayBuffer());
  const problem = logoProblem(bytes);
  const mime = sniffLogoType(bytes);
  if (problem || !mime) return { status: "error", error: problem ?? "logoType" };

  const supabase = await createClient();
  const path = `${membership.orgId}/logo.${LOGO_TYPES[mime]}`;
  const upload = await supabase.storage
    .from(LOGO_BUCKET)
    .upload(path, bytes, { contentType: mime, upsert: true });
  if (upload.error) return { status: "error", error: "generic" };
  const saved = await supabase
    .from("organizations")
    .update({ logo_path: path })
    .eq("id", membership.orgId);
  if (saved.error) return { status: "error", error: "generic" };

  // Logotipo antigo com outra extensão (logo.png → logo.jpg): não deixa arquivo sobrando.
  const others = LOGO_EXTENSIONS.map((ext) => `${membership.orgId}/logo.${ext}`).filter(
    (p) => p !== path,
  );
  await supabase.storage.from(LOGO_BUCKET).remove(others);

  revalidate();
  const signed = await supabase.storage.from(LOGO_BUCKET).createSignedUrl(path, 3600);
  return { status: "success", logoUrl: signed.data?.signedUrl ?? null };
}

/** Tira o logotipo da empresa. Propostas já emitidas mantêm a cópia delas. */
export async function removeQuoteLogoAction(): Promise<LogoResult> {
  const { membership } = await requireMember();
  if (!roleAtLeast(membership.role, "admin")) return { status: "error", error: "notAllowed" };

  const supabase = await createClient();
  const saved = await supabase
    .from("organizations")
    .update({ logo_path: null })
    .eq("id", membership.orgId);
  if (saved.error) return { status: "error", error: "generic" };
  await supabase.storage
    .from(LOGO_BUCKET)
    .remove(LOGO_EXTENSIONS.map((ext) => `${membership.orgId}/logo.${ext}`));
  revalidate();
  return { status: "success", logoUrl: null };
}

function revalidate() {
  revalidatePath("/mais/proposta");
  revalidatePath("/mais");
}
