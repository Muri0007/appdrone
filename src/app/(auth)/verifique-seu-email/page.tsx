import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { AuthHeading } from "@/components/auth/auth-heading";
import { ResendSignupForm } from "@/components/auth/simple-forms";
import { maskEmail } from "@/lib/mask";
import { getPendingEmail } from "@/server/auth/pending-email";
import { authPageContext } from "@/server/page-context";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("auth.checkEmail");
  return { title: t("title") };
}

export default async function CheckEmailPage() {
  const email = await getPendingEmail();
  if (!email) redirect("/criar-conta");
  const { nonce, siteKey } = await authPageContext();
  const t = await getTranslations("auth");
  return (
    <>
      <AuthHeading title={t("checkEmail.title")}>
        <p>{t("checkEmail.sentTo", { email: maskEmail(email) })}</p>
      </AuthHeading>
      <p className="text-ink">{t("checkEmail.existing")}</p>
      <p className="text-ink">{t("checkEmail.notArrived")}</p>
      <ResendSignupForm siteKey={siteKey} nonce={nonce} />
      <div className="flex flex-col">
        <Link
          href="/criar-conta"
          className="inline-flex min-h-touch items-center self-start font-bold text-brand-700 underline underline-offset-4"
        >
          {t("checkEmail.otherEmail")}
        </Link>
        <Link
          href="/entrar"
          className="inline-flex min-h-touch items-center self-start font-bold text-brand-700 underline underline-offset-4"
        >
          {t("signIn.title")}
        </Link>
      </div>
    </>
  );
}
