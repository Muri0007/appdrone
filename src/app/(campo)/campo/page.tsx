import { Sprout } from "lucide-react";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { PageHeader } from "@/components/page-header";
import { EmptyState } from "@/components/ui/states";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("pages.field");
  return { title: t("title") };
}

export default async function Page() {
  const t = await getTranslations("pages.field");
  return (
    <>
      <PageHeader title={t("title")} />
      <EmptyState icon={<Sprout />} title={t("emptyTitle")} description={t("emptyText")} />
    </>
  );
}
