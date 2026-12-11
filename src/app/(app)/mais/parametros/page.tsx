import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { SettingsForm } from "@/components/cadastros/settings-form";
import { PageHeader } from "@/components/page-header";
import { roleAtLeast } from "@/domain/roles";
import { requireMember } from "@/server/auth/organization";
import { loadSettings } from "@/server/cadastros/settings";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("cadastros.settings");
  return { title: t("title") };
}

/**
 * Parâmetros da empresa (T4.2, docs/F4-PLANO.md §5.4): seis seções da planilha, com a conta ao lado mudando enquanto a
 * pessoa digita. Todos da empresa veem; só titular e admin salvam (a RLS também barra).
 */
export default async function ParametersPage() {
  const t = await getTranslations("cadastros.settings");
  const { membership } = await requireMember();
  const record = await loadSettings(membership.orgId);
  return (
    <>
      <PageHeader title={t("title")} />
      <SettingsForm
        settings={record.settings}
        flags={record.flags}
        updatedAt={record.updatedAt}
        canEdit={roleAtLeast(membership.role, "admin")}
      />
    </>
  );
}
