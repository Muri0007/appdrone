import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import type * as React from "react";
import { EquipmentTabs } from "@/components/cadastros/equipment-tabs";
import { PageHeader } from "@/components/page-header";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("cadastros.equipment");
  return { title: t("title") };
}

/** Equipamentos (T4.3): abas que são rotas; cada aba tem o seu endereço. */
export default async function EquipmentLayout({ children }: { children: React.ReactNode }) {
  const t = await getTranslations("cadastros.equipment");
  return (
    <>
      <PageHeader title={t("title")} />
      <p className="-mt-3 mb-4 max-w-prose text-ink">{t("intro")}</p>
      <EquipmentTabs />
      <div className="pt-6">{children}</div>
    </>
  );
}
