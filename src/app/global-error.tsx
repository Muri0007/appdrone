"use client";

import "./globals.css";
import { atkinson, bricolage } from "@/styles/fonts";

/*
 * Erro no layout raiz: aqui o catálogo de textos (next-intl) pode não estar disponível,
 * então os textos ficam neste arquivo (exceção documentada à regra de mensagens).
 */
const text = {
  title: "O aplicativo não abriu",
  body: "Recarregue a página. Se continuar, verifique a internet e tente mais tarde.",
  reload: "Recarregar",
};

export default function GlobalError({ retry }: { error: unknown; retry: () => void }) {
  return (
    <html lang="pt-BR" className={`${bricolage.variable} ${atkinson.variable}`}>
      <body>
        <title>{text.title}</title>
        <main className="mx-auto flex min-h-dvh max-w-[640px] flex-col items-start justify-center gap-5 px-4">
          <h1 className="text-2xl text-alert">{text.title}</h1>
          <p>{text.body}</p>
          <button
            type="button"
            onClick={() => retry()}
            className="min-h-touch rounded-app border-2 border-brand-700 bg-brand-700 px-4 font-bold text-paper"
          >
            {text.reload}
          </button>
        </main>
      </body>
    </html>
  );
}
