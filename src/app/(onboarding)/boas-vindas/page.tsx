import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { OnboardingWizard } from "@/components/onboarding/onboarding-wizard";
import { getMemberships } from "@/server/auth/organization";
import { requireUser } from "@/server/auth/session";
import { hasAcceptedLegal } from "@/server/legal";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("onboarding");
  return { title: t("title") };
}

/** Primeira empresa da conta. Quem já tem empresa (criou ou foi convidado) vai direto para o Início. */
export default async function WelcomePage() {
  const user = await requireUser();
  if ((await getMemberships(user.id)).length > 0) redirect("/inicio");
  const needsTerms = !(await hasAcceptedLegal(user.id));
  return <OnboardingWizard needsTerms={needsTerms} />;
}
