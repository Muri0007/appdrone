"use client";

import Script from "next/script";
import { useEffect, useRef, useState } from "react";

type TurnstileApi = {
  render(el: HTMLElement, options: Record<string, unknown>): string;
  reset(id: string): void;
  remove(id: string): void;
};

declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

/**
 * Anti-robô Cloudflare Turnstile (ADR-0016 §3). Fica invisível e só aparece se a Cloudflare pedir uma interação.
 * Grava o token num campo oculto `captchaToken` do formulário. `resetKey` muda → pede um token novo
 * (cada token vale uma vez e por 5 minutos).
 */
export function Turnstile({
  siteKey,
  nonce,
  resetKey = 0,
}: {
  siteKey: string | undefined;
  nonce?: string;
  resetKey?: number;
}) {
  const box = useRef<HTMLDivElement>(null);
  const widget = useRef<string | null>(null);
  const [ready, setReady] = useState(false);
  const [token, setToken] = useState("");
  // Só ocupa lugar na tela quando a Cloudflare mostra um desafio; invisível, fica fora do fluxo
  // (senão a caixa vazia vira um item a mais na pilha do formulário e abre um vão antes do botão).
  const [interactive, setInteractive] = useState(false);

  useEffect(() => {
    if (!siteKey || !ready || !box.current || !window.turnstile) return;
    widget.current = window.turnstile.render(box.current, {
      sitekey: siteKey,
      appearance: "interaction-only",
      language: "pt-br",
      theme: "light",
      size: "flexible",
      callback: (t: string) => setToken(t),
      "expired-callback": () => setToken(""),
      "error-callback": () => setToken(""),
      "before-interactive-callback": () => setInteractive(true),
      "after-interactive-callback": () => setInteractive(false),
    });
    return () => {
      if (widget.current) window.turnstile?.remove(widget.current);
      widget.current = null;
    };
  }, [siteKey, ready]);

  useEffect(() => {
    if (resetKey > 0 && widget.current) {
      setToken("");
      window.turnstile?.reset(widget.current);
    }
  }, [resetKey]);

  if (!siteKey) return null;
  return (
    <>
      <Script
        src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"
        nonce={nonce}
        strategy="afterInteractive"
        onReady={() => setReady(true)}
      />
      <div
        ref={box}
        className={interactive ? undefined : "pointer-events-none absolute size-0 overflow-hidden"}
      />
      <input type="hidden" name="captchaToken" value={token} />
    </>
  );
}
