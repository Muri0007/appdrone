import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { PageHeader } from "@/components/page-header";
import { Notice } from "@/components/ui/notice";
import { EmptyState } from "@/components/ui/states";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("pages.home");
  return { title: t("title") };
}

export default async function Page({ searchParams }: PageProps<"/inicio">) {
  const sp = await searchParams;
  const t = await getTranslations("pages.home");
  const tOnboarding = await getTranslations("onboarding");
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
      <EmptyState title={t("emptyTitle")} description={t("emptyText")} />
    </>
  );
}
