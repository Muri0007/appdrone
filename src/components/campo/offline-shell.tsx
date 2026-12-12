"use client";

import { SerwistProvider } from "@serwist/turbopack/react";
import * as React from "react";
import { canCacheShell, FIELD_SHELL_CACHE, FIELD_SHELL_URL } from "@/lib/campo/sw-rules";

/**
 * Registra o service worker (só no build de produção e só dentro do campo, que exige login) e guarda a casca ao abrir o
 * campo pelo menu, quando o navegador não pede a página inteira.
 */
export function OfflineShell({ children }: { children: React.ReactNode }) {
  React.useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;
    void (async () => {
      await navigator.serviceWorker.ready;
      if (!navigator.onLine) return;
      const response = await fetch(FIELD_SHELL_URL);
      if (!canCacheShell(response)) return;
      const cache = await caches.open(FIELD_SHELL_CACHE);
      await cache.put(FIELD_SHELL_URL, response);
    })().catch(() => {
      // Sem rede no meio do caminho: a casca antiga continua guardada.
    });
  }, []);

  return (
    <SerwistProvider
      swUrl="/serwist/sw.js"
      disable={process.env.NODE_ENV !== "production"}
      // Nenhuma outra página vai para o cache, e voltar a internet não recarrega (apagaria o que está sendo digitado).
      cacheOnNavigation={false}
      reloadOnOnline={false}
    >
      {children}
    </SerwistProvider>
  );
}
