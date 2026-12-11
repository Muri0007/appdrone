import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { AuthHeading } from "@/components/auth/auth-heading";
import { CodeResendForm, CodeVerifyForm } from "@/components/auth/code-forms";
import { maskEmail } from "@/lib/mask";
import { safeNext } from "@/lib/safe-redirect";
import { getPendingEmail } from "@/server/auth/pending-email";
import { authPageContext } from "@/server/page-context";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("auth.code");
  return { title: t("title") };
}

export default async function CodeVerifyPage({
  searchParams,
}: PageProps<"/entrar/codigo/digitar">) {
  const email = await getPendingEmail();
  if (!email) redirect("/entrar/codigo");
  const sp = await searchParams;
  const next = typeof sp.next === "string" ? safeNext(sp.next) : undefined;
  const { nonce, siteKey } = await authPageContext();
  const t = await getTranslations("auth.code");
  return (
    <>
      <AuthHeading title={t("title")}>
        <p>{t("sentTo", { email: maskEmail(email) })}</p>
      </AuthHeading>
      <CodeVerifyForm next={next} />
      <CodeResendForm siteKey={siteKey} nonce={nonce} />
      <Link
        href="/entrar/codigo"
        className="inline-flex min-h-touch items-center self-start font-bold text-brand-700 underline underline-offset-4"
      >
        {t("otherEmail")}
      </Link>
    </>
  );
}
