import type { Metadata } from "next";
import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { AuthHeading } from "@/components/auth/auth-heading";
import { CodeRequestForm } from "@/components/auth/code-forms";
import { safeNext } from "@/lib/safe-redirect";
import { authPageContext } from "@/server/page-context";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("auth.code");
  return { title: t("requestTitle") };
}

export default async function CodeRequestPage({ searchParams }: PageProps<"/entrar/codigo">) {
  const sp = await searchParams;
  const next = typeof sp.next === "string" ? safeNext(sp.next) : undefined;
  const { nonce, siteKey } = await authPageContext();
  const t = await getTranslations("auth.code");
  return (
    <>
      <AuthHeading title={t("requestTitle")}>
        <p>{t("requestIntro")}</p>
      </AuthHeading>
      <CodeRequestForm next={next} siteKey={siteKey} nonce={nonce} />
      <Link
        href="/entrar"
        className="inline-flex min-h-touch items-center self-start font-bold text-brand-700 underline underline-offset-4"
      >
        {t("withPassword")}
      </Link>
    </>
  );
}
