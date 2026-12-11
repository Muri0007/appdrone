import type { Metadata } from "next";
import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { AuthHeading } from "@/components/auth/auth-heading";
import { OrDivider } from "@/components/auth/form-parts";
import { GoogleButton } from "@/components/auth/google-button";
import { Notice } from "@/components/ui/notice";
import { SignInForm } from "@/components/auth/sign-in-form";
import { Button } from "@/components/ui/button";
import { safeNext } from "@/lib/safe-redirect";
import { authPageContext } from "@/server/page-context";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("auth.signIn");
  return { title: t("title") };
}

export default async function SignInPage({ searchParams }: PageProps<"/entrar">) {
  const sp = await searchParams;
  const next = typeof sp.next === "string" ? safeNext(sp.next) : undefined;
  const motivo = typeof sp.motivo === "string" ? sp.motivo : undefined;
  const { nonce, siteKey, googleEnabled } = await authPageContext();
  const t = await getTranslations("auth");

  return (
    <>
      <AuthHeading title={t("signIn.title")} />
      {motivo === "sessao-expirada" ? (
        <Notice tone="confirm">{t("signIn.sessionExpired")}</Notice>
      ) : null}
      {motivo === "saiu" ? <Notice tone="ok">{t("signIn.signedOut")}</Notice> : null}
      <SignInForm next={next} siteKey={siteKey} nonce={nonce} />
      <OrDivider />
      <div className="flex flex-col gap-3">
        <Button asChild variant="secondary" className="w-full">
          <Link href={next ? `/entrar/codigo?next=${encodeURIComponent(next)}` : "/entrar/codigo"}>
            {t("signIn.withCode")}
          </Link>
        </Button>
        {googleEnabled ? <GoogleButton label={t("signIn.withGoogle")} next={next} /> : null}
      </div>
      <p className="text-ink">
        {t("signIn.noAccount")}{" "}
        <Link
          href={next ? `/criar-conta?next=${encodeURIComponent(next)}` : "/criar-conta"}
          className="inline-flex min-h-touch items-center font-bold text-brand-700 underline underline-offset-4"
        >
          {t("signIn.createAccount")}
        </Link>
      </p>
    </>
  );
}
