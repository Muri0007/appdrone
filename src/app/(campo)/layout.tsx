import { getTranslations } from "next-intl/server";
import { FieldSync } from "@/components/campo/field-sync";
import { OfflineShell } from "@/components/campo/offline-shell";
import { BottomNav, SideNav } from "@/components/shell/nav";
import { Logo } from "@/components/shell/logo";

/**
 * Casca própria do modo campo (F7, decisão 4): sem nome, e-mail, empresa nem valores, porque este HTML fica guardado no
 * aparelho. O login é cobrado pelo proxy quando há internet; o que aparece na tela vem do próprio aparelho.
 */
export default async function FieldLayout({ children }: LayoutProps<"/">) {
  const t = await getTranslations();
  return (
    <OfflineShell>
      <a
        href="#conteudo"
        className="sr-only z-50 rounded-app bg-brand-700 px-4 py-3 font-bold text-paper focus:not-sr-only focus:fixed focus:top-2 focus:left-2"
      >
        {t("nav.skip")}
      </a>
      <div className="min-h-dvh lg:grid lg:grid-cols-[240px_1fr]">
        <div className="hidden border-r border-line bg-paper-2 lg:block">
          <aside className="sticky top-0 flex h-dvh flex-col">
            <div className="px-5 pt-5 pb-3">
              <Logo name={t("app.name")} />
            </div>
            <SideNav />
          </aside>
        </div>
        <main
          id="conteudo"
          tabIndex={-1}
          className="min-w-0 px-4 pt-5 pb-28 outline-none md:px-8 lg:pb-12"
        >
          <div className="mx-auto max-w-[640px] lg:mx-0 lg:max-w-[880px]">
            <FieldSync>{children}</FieldSync>
          </div>
        </main>
      </div>
      <BottomNav />
    </OfflineShell>
  );
}
