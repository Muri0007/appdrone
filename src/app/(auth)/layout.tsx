import { getTranslations } from "next-intl/server";
import Link from "next/link";
import { Logo } from "@/components/shell/logo";

/**
 * Moldura das telas de entrada (docs/F2-PLANO.md §5.3 e §5.9): no desktop, a mesma faixa lateral de 240 px da casca,
 * só com o logotipo; o formulário fica centralizado, como o conteúdo do app. Sem cartão, sem imagem.
 */
export default async function AuthLayout({ children }: LayoutProps<"/">) {
  const t = await getTranslations("app");
  return (
    <div className="min-h-dvh bg-paper lg:grid lg:grid-cols-[240px_1fr]">
      <aside className="hidden border-r border-line bg-paper-2 lg:block">
        <div className="sticky top-0 px-5 pt-5">
          <Link href="/entrar" className="inline-flex min-h-touch items-center">
            <Logo name={t("name")} />
          </Link>
        </div>
      </aside>
      <main id="conteudo" className="px-4 pt-5 pb-16 md:px-8 lg:pt-16">
        <div className="mx-auto mb-8 w-full max-w-[440px] lg:hidden">
          <Logo name={t("name")} />
        </div>
        <div className="mx-auto flex w-full max-w-[440px] flex-col gap-6">{children}</div>
      </main>
    </div>
  );
}
