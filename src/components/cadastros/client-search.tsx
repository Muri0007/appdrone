"use client";

import { Search, X } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import * as React from "react";

/**
 * Busca da lista de clientes. O servidor filtra (sem diferença de acento e de maiúscula); aqui só se atualiza o
 * endereço (`?q=`), com uma pequena espera para não consultar a cada tecla. Sem JavaScript, o Enter envia o formulário.
 */
export function ClientSearch({ initial }: { initial: string }) {
  const t = useTranslations("cadastros.clients");
  const router = useRouter();
  const pathname = usePathname();
  const [value, setValue] = React.useState(initial);
  const [, startTransition] = React.useTransition();
  const timer = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const last = React.useRef(initial);

  const go = React.useCallback(
    (next: string) => {
      const q = next.trim();
      if (q === last.current) return;
      last.current = q;
      startTransition(() => {
        router.replace(q ? `${pathname}?q=${encodeURIComponent(q)}` : pathname, { scroll: false });
      });
    },
    [pathname, router],
  );

  React.useEffect(() => () => void (timer.current && clearTimeout(timer.current)), []);

  function change(next: string) {
    setValue(next);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => go(next), 250);
  }

  return (
    <form
      role="search"
      method="get"
      action={pathname}
      onSubmit={(e) => {
        e.preventDefault();
        if (timer.current) clearTimeout(timer.current);
        go(value);
      }}
    >
      <label htmlFor="client-search" className="sr-only">
        {t("searchLabel")}
      </label>
      <div className="relative flex min-h-touch items-center rounded-app border-2 border-ink bg-paper has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-brand-700">
        <Search className="pointer-events-none ml-3 size-5 shrink-0 text-ink" aria-hidden />
        <input
          id="client-search"
          name="q"
          type="search"
          value={value}
          onChange={(e) => change(e.currentTarget.value)}
          placeholder={t("searchPlaceholder")}
          autoComplete="off"
          spellCheck={false}
          enterKeyHint="search"
          className="w-full min-w-0 bg-transparent px-3 py-2 text-lg text-ink outline-none placeholder:text-ink/60 md:text-base [&::-webkit-search-cancel-button]:hidden"
        />
        {value ? (
          <button
            type="button"
            onClick={() => {
              setValue("");
              if (timer.current) clearTimeout(timer.current);
              go("");
            }}
            aria-label={t("searchClear")}
            className="mr-1 inline-flex size-touch shrink-0 cursor-pointer items-center justify-center rounded-app text-ink hover:bg-brand-50"
          >
            <X className="size-5" aria-hidden />
          </button>
        ) : null}
      </div>
    </form>
  );
}
