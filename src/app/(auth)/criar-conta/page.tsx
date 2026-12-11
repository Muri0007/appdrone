import type { Metadata } from "next";
import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { AuthHeading } from "@/components/auth/auth-heading";
import { OrDivider } from "@/components/auth/form-parts";
import { GoogleButton } from "@/components/auth/google-button";
import { SignUpForm } from "@/components/auth/sign-up-form";
import { safeNext } from "@/lib/safe-redirect";
import { authPageContext } from "@/server/page-context";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("auth.signUp");
  return { title: t("title") };
}

export default async function SignUpPage({ searchParams }: PageProps<"/criar-conta">) {
  const sp = await searchParams;
  const next = typeof sp.next === "string" ? safeNext(sp.next, "") || undefined : undefined;
  const { nonce, siteKey, googleEnabled } = await authPageContext();
  const t = await getTranslations("auth.signUp");
  return (
    <>
      <AuthHeading title={t("title")} />
      <SignUpForm siteKey={siteKey} nonce={nonce} next={next} />
      {googleEnabled ? (
        <>
          <OrDivider />
          <GoogleButton label={t("withGoogle")} next={next ?? "/boas-vindas"} />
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
