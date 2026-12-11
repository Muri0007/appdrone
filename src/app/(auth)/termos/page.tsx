import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { AuthHeading } from "@/components/auth/auth-heading";
import { Notice } from "@/components/auth/notice";
import { LEGAL_VERSION } from "@/domain/legal";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("legal");
  return { title: t("termsTitle") };
}

/** Texto provisório (o final é da F12). A versão aceita fica gravada em legal_acceptances. */
export default async function LegalPage() {
  const t = await getTranslations("legal");
  const body = t.raw("termsBody") as string[];
  return (
    <>
      <AuthHeading title={t("termsTitle")} />
      <Notice tone="confirm">
        <strong>{t("draft")}</strong>
        <span>{t("draftNote", { version: LEGAL_VERSION })}</span>
      </Notice>
      <div className="flex flex-col gap-4 text-ink">
        {body.map((p) => (
          <p key={p}>{p}</p>
        ))}
      </div>
    </>
  );
}
