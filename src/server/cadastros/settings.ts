import "server-only";
import { companySettingsSchema } from "@/domain/calc/schemas";
import { defaultSettings } from "@/domain/cadastros/defaults";
import { SETTINGS_EXAMPLE_KEYS } from "@/domain/cadastros/example-flags";
import type { CompanySettings } from "@/engine";
import { createClient } from "@/server/supabase/server";

export type SettingsRecord = {
  settings: CompanySettings;
  /** Campos que ainda têm o valor de exemplo. */
  flags: string[];
  /** Versão que a tela carregou (confere no salvamento). `null` = a empresa ainda não salvou parâmetros. */
  updatedAt: string | null;
  noGenerator: boolean;
  noMappingDrone: boolean;
};

/** Parâmetros da empresa. Sem linha no banco: mostra os exemplos da planilha, todos marcados como exemplo. */
export async function loadSettings(orgId: string): Promise<SettingsRecord> {
  const supabase = await createClient();
  const { data: row, error } = await supabase
    .from("org_settings")
    .select("data, example_flags, updated_at, no_generator, no_mapping_drone")
    .eq("organization_id", orgId)
    .maybeSingle();
  if (error) throw new Error(`Falha ao ler os parâmetros: ${error.message}`);
  if (!row) {
    return {
      settings: defaultSettings,
      flags: [...SETTINGS_EXAMPLE_KEYS],
      updatedAt: null,
      noGenerator: false,
      noMappingDrone: false,
    };
  }
  // Campo novo no schema (versão mais nova do app): o que falta vem do exemplo e fica marcado como exemplo.
  const parsed = companySettingsSchema.safeParse({
    ...defaultSettings,
    ...(row.data as Record<string, unknown>),
  });
  if (!parsed.success) throw new Error("Os parâmetros gravados não passam no schema atual.");
  const stored = new Set(Array.isArray(row.example_flags) ? (row.example_flags as string[]) : []);
  const missing = Object.keys(defaultSettings).filter(
    (k) => !(k in (row.data as Record<string, unknown>)),
  );
  for (const k of missing) if (SETTINGS_EXAMPLE_KEYS.includes(k)) stored.add(k);
  return {
    settings: parsed.data,
    flags: [...stored],
    updatedAt: row.updated_at,
    noGenerator: row.no_generator,
    noMappingDrone: row.no_mapping_drone,
  };
}
