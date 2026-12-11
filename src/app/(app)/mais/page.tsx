import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { PageHeader } from "@/components/page-header";
import { List, ListRow } from "@/components/ui/list";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("pages.more");
  return { title: t("title") };
}

export default async function Page() {
  const t = await getTranslations("pages.more");
  const items = ["parameters", "equipment", "account", "team", "plans"] as const;
  return (
    <>
      <PageHeader title={t("title")} />
      <List>
        {items.map((k) => (
          <ListRow key={k} title={t(k)} detail={t("soon")} />
        ))}
      </List>
    </>
  );
}
