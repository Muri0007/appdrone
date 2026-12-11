"use client";

import { cn } from "cn";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTranslations } from "next-intl";
import * as React from "react";

const TABS = [
  { id: "drones", href: "/mais/equipamentos/drones" },
  { id: "batteries", href: "/mais/equipamentos/baterias" },
  { id: "generator", href: "/mais/equipamentos/gerador" },
  { id: "vehicle", href: "/mais/equipamentos/veiculo" },
  { id: "mapping", href: "/mais/equipamentos/mapeamento" },
  { id: "ppe", href: "/mais/equipamentos/epis" },
  { id: "support", href: "/mais/equipamentos/apoio" },
] as const;

/** Abas dos Equipamentos: cada uma é uma rota (o endereço abre direto na aba). */
export function EquipmentTabs() {
  const t = useTranslations("cadastros.equipment");
  const pathname = usePathname();
  const nav = React.useRef<HTMLElement>(null);
  // No celular a faixa rola: leva a aba atual para a vista (EPIs e Apoio ficam do lado de fora).
  React.useEffect(() => {
    nav.current
      ?.querySelector<HTMLElement>('[aria-current="page"]')
      ?.scrollIntoView({ inline: "center", block: "nearest" });
  }, [pathname]);
  return (
    <nav ref={nav} aria-label={t("tabsLabel")} className="-mx-4 md:mx-0">
      <ul className="flex overflow-x-auto border-b border-line px-4 md:px-0">
        {TABS.map((tab) => {
          const active = pathname === tab.href || pathname.startsWith(`${tab.href}/`);
          return (
            <li key={tab.id} className="shrink-0">
              <Link
                href={tab.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "-mb-px flex min-h-touch items-center border-b-[3px] px-4 text-base text-ink outline-none hover:bg-brand-50 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand-700",
                  active ? "border-brand-700 font-bold text-brand-900" : "border-transparent",
                )}
              >
                {t(`tabs.${tab.id}`)}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
