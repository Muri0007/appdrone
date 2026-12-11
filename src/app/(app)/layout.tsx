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

/** Casca do app (T1.6). Empresa fixa até a F2 (login e multiempresa). */
export default async function AppLayout({ children }: LayoutProps<"/">) {
  const t = await getTranslations();
  const orgs = [{ id: "demo", name: t("shell.demoOrg") }];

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
                <OrgSwitcher orgs={orgs} currentId="demo" />
              </div>
              <SideNav />
              <Link
                href="/mais"
                className="mt-auto flex min-h-12 items-center gap-3 border-t border-line px-5 text-ink hover:bg-brand-50"
              >
                <UserRound className="size-5" aria-hidden />
                {t("nav.account")}
              </Link>
            </aside>
          </div>
          <div className="flex min-w-0 flex-col">
            <TopBar orgName={orgs[0].name} />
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
