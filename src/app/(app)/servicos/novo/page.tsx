import type { Metadata } from "next";
import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { NewJobForm } from "@/components/servicos/new-job-form";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/states";
import { requireMember } from "@/server/auth/organization";
import { loadEquipment } from "@/server/cadastros/equipment";
import { loadLastJobData, readinessOf } from "@/server/jobs/jobs";
import { loadClientsWithProperties } from "@/server/jobs/registry";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("jobs.new");
  return { title: t("title") };
}

export default async function Page() {
  const t = await getTranslations("jobs.new");
  const tl = await getTranslations("jobs.list");
  const tg = await getTranslations("jobs.gaps");
  const { membership } = await requireMember();
  const state = await loadEquipment(membership.orgId);
  const gaps = readinessOf(state);

  if (gaps.length > 0) {
    return (
      <>
        <PageHeader title={t("title")} />
        <EmptyState
          title={t("equipmentTitle")}
          description={t("equipmentBody", { items: gaps.map((g) => tg(g)).join(", ") })}
          action={
            <Button asChild variant="primary">
              <Link href="/mais/equipamentos">{tl("goEquipment")}</Link>
            </Button>
          }
        />
      </>
    );
  }

  const [registry, last] = await Promise.all([
    loadClientsWithProperties(membership.orgId, { clientId: null, propertyId: null }),
    loadLastJobData(membership.orgId),
  ]);
  return (
    <div className="mx-auto w-full max-w-lg">
      <PageHeader title={t("title")} />
      <NewJobForm registry={registry} fromLast={last !== null} />
    </div>
  );
}
