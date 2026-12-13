import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { FieldToday } from "@/components/campo/field-today";
import { PageHeader } from "@/components/page-header";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("pages.field");
  return { title: t("title") };
}

/** A casca não sabe quem está logado: os dados vêm do aparelho (F7, decisão 4). */
export default async function Page() {
  const t = await getTranslations("pages.field");
  return (
    <>
      <PageHeader title={t("title")} />
      <FieldToday />
    </>
  );
}
