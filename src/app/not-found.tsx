import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { Logo } from "@/components/shell/logo";
import { buttonVariants } from "@/components/ui/button";

export default async function NotFound() {
  const t = await getTranslations();
  return (
    <main className="mx-auto flex min-h-dvh max-w-[640px] flex-col items-start justify-center gap-5 px-4 py-10">
      <Logo name={t("app.name")} />
      <p className="font-display text-4xl font-bold text-brand-700 tabular">404</p>
      <h1 className="text-2xl md:text-3xl">{t("errors.notFoundTitle")}</h1>
      <p className="max-w-prose">{t("errors.notFoundText")}</p>
      <Link href="/inicio" className={buttonVariants({ variant: "primary" })}>
        {t("errors.backHome")}
      </Link>
    </main>
  );
}
