import type { Metadata } from "next";
import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { AuthHeading } from "@/components/auth/auth-heading";
import { ExpiredLinkForm } from "@/components/auth/simple-forms";
import { authPageContext } from "@/server/page-context";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("auth.expired");
  return { title: t("title") };
}

export default async function ExpiredLinkPage({ searchParams }: PageProps<"/auth/link-vencido">) {
  const sp = await searchParams;
  const tipo = ["cadastro", "entrar", "senha"].includes(String(sp.tipo))
    ? String(sp.tipo)
    : "entrar";
  const { nonce, siteKey } = await authPageContext();
  const t = await getTranslations("auth.expired");
  return (
    <>
      <AuthHeading title={t("title")}>
        <p>{t("intro")}</p>
      </AuthHeading>
      <ExpiredLinkForm tipo={tipo} siteKey={siteKey} nonce={nonce} />
      <Link
        href="/entrar"
        className="inline-flex min-h-touch items-center self-start font-bold text-brand-700 underline underline-offset-4"
      >
        {t("signIn")}
      </Link>
    </>
  );
}
