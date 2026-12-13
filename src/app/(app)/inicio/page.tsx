import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { SetupChecklist } from "@/components/cadastros/setup-checklist";
import { FieldMap } from "@/components/field-map";
import { QuoteNotices } from "@/components/quotes/quote-notices";
import { Notice } from "@/components/ui/notice";
import { pendingSteps } from "@/domain/cadastros/checklist";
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
  const done = steps.length - pendingSteps(steps);
  const progress = t("hero", { done, total: steps.length });
  return (
    <>
      <div className="mb-6 rounded-site bg-field px-5 pt-5 pb-3 text-paper md:flex md:items-center md:gap-8">
        <div className="md:flex-1">
          <h1 className="text-2xl text-paper md:text-3xl">{t("title")}</h1>
          <p className="mt-2 font-display text-xl font-bold text-sprout">{progress}</p>
        </div>
        <FieldMap fraction={done / steps.length} label={progress} className="md:max-w-sm" />
      </div>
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
