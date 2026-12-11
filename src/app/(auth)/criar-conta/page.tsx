import type { Metadata } from "next";
import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { AuthHeading } from "@/components/auth/auth-heading";
import { OrDivider } from "@/components/auth/form-parts";
import { GoogleButton } from "@/components/auth/google-button";
import { SignUpForm } from "@/components/auth/sign-up-form";
import { authPageContext } from "@/server/page-context";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("auth.signUp");
  return { title: t("title") };
}

export default async function SignUpPage() {
  const { nonce, siteKey, googleEnabled } = await authPageContext();
  const t = await getTranslations("auth.signUp");
  return (
    <>
      <AuthHeading title={t("title")} />
      <SignUpForm siteKey={siteKey} nonce={nonce} />
      {googleEnabled ? (
        <>
          <OrDivider />
          <GoogleButton label={t("withGoogle")} next="/boas-vindas" />
        </>
      ) : null}
      <p className="text-ink">
        {t("haveAccount")}{" "}
        <Link
          href="/entrar"
          className="inline-flex min-h-touch items-center font-bold text-brand-700 underline underline-offset-4"
        >
          {t("signIn")}
        </Link>
      </p>
    </>
  );
}
