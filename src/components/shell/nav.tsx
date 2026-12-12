"use client";

import { cn } from "cn";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTranslations } from "next-intl";
import { useOnline } from "@/lib/use-online";
import { NAV_ITEMS, type NavKey, isActive } from "./nav-items";

/** Sem internet, as páginas fora do campo não carregam: o item avisa e não navega. */
function useBlocked() {
  const online = useOnline();
  return (key: NavKey) =>
    online || key === "field"
      ? {}
      : { "aria-disabled": true, onClick: (e: React.MouseEvent) => e.preventDefault() };
}

/** Celular e tablet: barra inferior com 5 itens. Item ativo = barra de 3 px no topo + rótulo em negrito. */
export function BottomNav() {
  const t = useTranslations("nav");
  const pathname = usePathname();
  const blocked = useBlocked();
  const online = useOnline();
  return (
    <nav
      aria-label={t("main")}
      className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-paper pb-[env(safe-area-inset-bottom)] lg:hidden"
    >
      {online ? null : <p className="pt-2 text-center text-base">{t("offlineOnlyField")}</p>}
      <ul className="mx-auto grid max-w-xl grid-cols-5">
        {NAV_ITEMS.map(({ key, href, Icon }) => {
          const active = isActive(pathname, href);
          return (
            <li key={key}>
              <Link
                href={href}
                {...blocked(key)}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "relative flex h-16 flex-col items-center justify-center gap-1 text-sm text-ink outline-none focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-brand-700 aria-disabled:opacity-50",
                  active && "font-bold text-brand-900",
                )}
              >
                <span
                  aria-hidden
                  className={cn(
                    "absolute inset-x-3 top-0 h-[3px] rounded-b-[2px]",
                    active ? "bg-brand-700" : "bg-transparent",
                  )}
                />
                <Icon
                  className={cn("size-6", active ? "text-brand-700" : "text-ink")}
                  strokeWidth={active ? 2.25 : 1.75}
                  aria-hidden
                />
                {t(key)}
                {!online && key !== "field" ? (
                  <span className="sr-only">, {t("needsInternet")}</span>
                ) : null}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

/** Desktop (≥ 1024 px): lateral fixa. Item ativo = barra de 4 px à esquerda + rótulo em negrito. */
export function SideNav() {
  const t = useTranslations("nav");
  const pathname = usePathname();
  const blocked = useBlocked();
  const online = useOnline();
  return (
    <nav aria-label={t("main")} className="mt-2">
      <ul className="flex flex-col">
        {NAV_ITEMS.map(({ key, href, Icon }) => {
          const active = isActive(pathname, href);
          return (
            <li key={key}>
              <Link
                href={href}
                {...blocked(key)}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "relative flex min-h-12 items-center gap-3 px-5 text-base text-ink outline-none hover:bg-brand-50 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand-700 aria-disabled:opacity-50",
                  active && "bg-paper font-bold text-brand-900",
                )}
              >
                <span
                  aria-hidden
                  className={cn(
                    "absolute inset-y-1.5 left-0 w-1 rounded-r-[2px]",
                    active ? "bg-brand-700" : "bg-transparent",
                  )}
                />
                <Icon
                  className={cn("size-5", active ? "text-brand-700" : "text-ink")}
                  strokeWidth={active ? 2.25 : 1.75}
                  aria-hidden
                />
                <span className="flex flex-col">
                  {t(key)}
                  {!online && key !== "field" ? (
                    <span className="text-sm font-normal">{t("needsInternet")}</span>
                  ) : null}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
