import { UserRound } from "lucide-react";
import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { BottomNav, SideNav } from "@/components/shell/nav";
import { Logo } from "@/components/shell/logo";
import { OrgSwitcher } from "@/components/shell/org-switcher";
import { ShellStatusProvider } from "@/components/shell/shell-status";
import { TopBar } from "@/components/shell/top-bar";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { getMemberships, requireMember } from "@/server/auth/organization";

/**
 * Casca do app (T1.6), ligada aos dados reais na T2.5: exige login e empresa (sem empresa, leva ao onboarding).
 * O layout não roda de novo a cada navegação: páginas com dados e ações do servidor conferem de novo; a RLS é a última barreira.
 */
export default async function AppLayout({ children }: LayoutProps<"/">) {
  const t = await getTranslations();
  const { user, membership } = await requireMember();
  const orgs = (await getMemberships(user.id)).map((m) => ({ id: m.orgId, name: m.orgName }));

  return (
    <ShellStatusProvider>
      <TooltipProvider>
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
              <div className="border-y border-line px-3 py-2">
                <OrgSwitcher orgs={orgs} currentId={membership.orgId} />
              </div>
              <SideNav />
              <Link
                href="/mais/conta"
                className="mt-auto flex min-h-14 items-center gap-3 border-t border-line px-5 py-2 text-ink hover:bg-brand-50 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand-700"
              >
                <UserRound className="size-5 shrink-0" aria-hidden />
                <span className="flex min-w-0 flex-col">
                  <span>{t("nav.account")}</span>
                  <span className="truncate text-sm">{user.email}</span>
                </span>
              </Link>
            </aside>
          </div>
          <div className="flex min-w-0 flex-col">
            <TopBar orgName={membership.orgName} />
            <main
              id="conteudo"
              tabIndex={-1}
              className="flex-1 px-4 pt-5 pb-28 outline-none md:px-8 lg:pb-12"
            >
              <div className="mx-auto max-w-[640px] lg:mx-0 lg:max-w-[880px]">{children}</div>
            </main>
          </div>
        </div>
        <BottomNav />
        <Toaster />
      </TooltipProvider>
    </ShellStatusProvider>
  );
}
