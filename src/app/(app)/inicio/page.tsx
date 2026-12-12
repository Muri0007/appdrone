import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { SetupChecklist } from "@/components/cadastros/setup-checklist";
import { PageHeader } from "@/components/page-header";
import { QuoteNotices } from "@/components/quotes/quote-notices";
import { Notice } from "@/components/ui/notice";
import { roleAtLeast } from "@/domain/roles";
import { requireMember } from "@/server/auth/organization";
import { loadChecklist } from "@/server/cadastros/checklist";
import { listUnseenNotices } from "@/server/quotes/quotes";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("pages.home");
  return { title: t("title") };
}

export default async function Page({ searchParams }: PageProps<"/inicio">) {
  const sp = await searchParams;
  const t = await getTranslations("pages.home");
  const tOnboarding = await getTranslations("onboarding");
  const { membership } = await requireMember();
  const [steps, notices] = await Promise.all([
    loadChecklist(membership.orgId),
    listUnseenNotices(membership.orgId),
  ]);
  return (
    <>
      <PageHeader title={t("title")} />
      {sp.aviso === "senha" ? (
        <Notice tone="ok" className="mb-6">
          {t("passwordChanged")}
        </Notice>
      ) : null}
      {sp.aviso === "logo" ? (
        <Notice tone="confirm" className="mb-6">
          {tOnboarding("logoFailed")}
        </Notice>
      ) : null}
      <QuoteNotices notices={notices} />
      <SetupChecklist steps={steps} canEdit={roleAtLeast(membership.role, "admin")} />
    </>
  );
}
