"use client";

import { cn } from "cn";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTranslations } from "next-intl";
import * as React from "react";
import { formatMoney } from "@/lib/format";
import { STEP_IDS, STEP_SLUGS } from "./step-config";
import { useJobWorkspace } from "./job-workspace";

/**
 * Faixa das etapas, sempre à vista: ① Antes ② Durante ③ Após ④ Compras | Resumo.
 * Cada etapa mostra o subtotal por hectare, ou quantos campos faltam. A numeração existe porque é uma sequência.
 */
export function StepStrip() {
  const ws = useJobWorkspace();
  const t = useTranslations("jobs.steps");
  const pathname = usePathname();
  const nav = React.useRef<HTMLElement>(null);
  const list = React.useRef<HTMLOListElement>(null);
  // No celular nem todas as etapas cabem: enquanto houver mais à direita, a borda some aos poucos para avisar.
  const [more, setMore] = React.useState(false);
  const base = `/servicos/${ws.job.id}`;

  const items = [
    ...STEP_IDS.map((id, i) => ({
      id: id as string,
      n: i + 1,
      href: `${base}/editar/${STEP_SLUGS[id]}`,
      sub: ws.summary
        ? t("perHaShort", {
            value: formatMoney(ws.summary.stages.find((s) => s.key === id)?.perHa ?? 0),
          })
        : ws.stageMissing[id] > 0
          ? t("missing", { count: ws.stageMissing[id] })
          : null,
      warn: !ws.summary && ws.stageMissing[id] > 0,
    })),
    { id: "purchases", n: 4, href: `${base}/compras`, sub: null, warn: false },
    { id: "summary", n: 0, href: `${base}/resultado`, sub: null, warn: false },
  ];

  // No celular a faixa rola: leva a etapa atual para a vista.
  React.useEffect(() => {
    nav.current
      ?.querySelector<HTMLElement>('[aria-current="page"]')
      ?.scrollIntoView({ inline: "center", block: "nearest" });
  }, [pathname]);

  React.useEffect(() => {
    const el = list.current;
    if (!el) return;
    const check = () => setMore(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
    const observer = new ResizeObserver(check);
    observer.observe(el);
    el.addEventListener("scroll", check, { passive: true });
    return () => {
      observer.disconnect();
      el.removeEventListener("scroll", check);
    };
  }, []);

  return (
    <nav
      ref={nav}
      aria-label={t("nav")}
      className="sticky top-[var(--topbar-h,4.25rem)] z-20 -mx-4 mt-3 border-b border-line bg-paper md:-mx-8 lg:mx-0"
    >
      <ol
        ref={list}
        className={cn(
          "flex overflow-x-auto px-4 md:px-8 lg:px-0",
          more && "[mask-image:linear-gradient(to_right,#000_calc(100%-3rem),transparent)]",
        )}
      >
        {items.map((it) => {
          const active = pathname === it.href || pathname.startsWith(`${it.href}/`);
          return (
            <li key={it.id} className={cn("shrink-0", it.id === "summary" && "ml-auto pl-3")}>
              <Link
                href={it.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "-mb-px flex min-h-touch flex-col justify-center border-b-[3px] px-3 py-1.5 text-ink outline-none hover:bg-brand-50 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand-700",
                  active ? "border-brand-700 text-brand-900" : "border-transparent",
                )}
              >
                <span className={cn("flex items-center gap-1.5", active && "font-bold")}>
                  {it.n > 0 ? (
                    <span
                      aria-hidden
                      className={cn(
                        "text-xs inline-flex size-5 items-center justify-center rounded-full border-2 font-bold",
                        active ? "border-brand-700 bg-brand-700 text-paper" : "border-ink",
                      )}
                    >
                      {it.n}
                    </span>
                  ) : null}
                  {t(it.id as "before")}
                </span>
                {it.sub ? (
                  <span className={cn("text-xs tabular", it.warn && "font-bold")}>{it.sub}</span>
                ) : null}
              </Link>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
