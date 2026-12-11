import type { Metadata } from "next";
import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { AuthHeading } from "@/components/auth/auth-heading";
import { ForgotPasswordForm } from "@/components/auth/simple-forms";
import { authPageContext } from "@/server/page-context";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("auth.forgot");
  return { title: t("title") };
}

export default async function ForgotPasswordPage() {
  const { nonce, siteKey } = await authPageContext();
  const t = await getTranslations("auth.forgot");
  return (
    <>
      <AuthHeading title={t("title")}>
        <p>{t("intro")}</p>
      </AuthHeading>
      <ForgotPasswordForm siteKey={siteKey} nonce={nonce} />
      <Link
        href="/entrar"
        className="inline-flex min-h-touch items-center self-start font-bold text-brand-700 underline underline-offset-4"
      >
        {t("back")}
      </Link>
    </>
  );
}
