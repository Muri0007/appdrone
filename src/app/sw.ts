/// <reference lib="esnext" />
/// <reference lib="webworker" />
import type { PrecacheEntry, SerwistGlobalConfig } from "serwist";
import { NetworkFirst, Serwist } from "serwist";
import {
  canCacheShell,
  FIELD_SHELL_CACHE,
  FIELD_SHELL_URL,
  isFieldShellRequest,
} from "../lib/campo/sw-rules";

declare global {
  interface WorkerGlobalScope extends SerwistGlobalConfig {
    __SW_MANIFEST: (PrecacheEntry | string)[] | undefined;
  }
}
declare const self: ServiceWorkerGlobalScope;

// Arquivos estáticos (scripts, estilos, fontes) entram pelo precache; a única página guardada é a casca do campo.
const serwist = new Serwist({
  precacheEntries: self.__SW_MANIFEST,
  skipWaiting: true,
  clientsClaim: true,
  runtimeCaching: [
    {
      matcher: ({ request, url }) =>
        isFieldShellRequest({ url, mode: request.mode, origin: self.location.origin }),
      handler: new NetworkFirst({
        cacheName: FIELD_SHELL_CACHE,
        networkTimeoutSeconds: 5,
        plugins: [
          {
            // /campo?s=… é a mesma página: o serviço é escolhido no aparelho.
            cacheKeyWillBeUsed: async () => FIELD_SHELL_URL,
            cacheWillUpdate: async ({ response }) => (canCacheShell(response) ? response : null),
          },
        ],
      }),
    },
  ],
});

serwist.addEventListeners();
