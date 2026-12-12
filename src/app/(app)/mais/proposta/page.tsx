import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { PageHeader } from "@/components/page-header";
import { QuoteSettingsForm } from "@/components/quotes/quote-settings-form";
import { roleAtLeast } from "@/domain/roles";
import { requireMember } from "@/server/auth/organization";
import { loadQuoteSettings } from "@/server/quotes/settings";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("quotes.settings");
  return { title: t("title") };
}

/**
 * Modelo da proposta (T6.3, docs/F6-PLANO.md decisão 15). Todos da empresa veem; só titular e admin salvam (a RLS
 * também barra). O `key` refaz o formulário quando outro aparelho salva uma versão nova.
 */
export default async function QuoteSettingsPage() {
  const t = await getTranslations("quotes.settings");
  const { membership } = await requireMember();
  const record = await loadQuoteSettings(membership.orgId);
  return (
    <>
      <PageHeader title={t("title")} />
      <QuoteSettingsForm
        key={record.updatedAt ?? "novo"}
        settings={record.settings}
        updatedAt={record.updatedAt}
        companyName={record.company.name}
        logoUrl={record.logoUrl}
        logoPath={record.logoPath}
        canEdit={roleAtLeast(membership.role, "admin")}
      />
    </>
  );
}
