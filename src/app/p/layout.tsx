import type { Metadata } from "next";

/**
 * Páginas públicas da proposta (F6): fora do app logado, sem casca nem navegação. Nunca entram em buscador e não passam o
 * endereço (que carrega o token) para outros sites.
 */
export const metadata: Metadata = {
  robots: { index: false, follow: false, nocache: true },
  referrer: "no-referrer",
};

export default function PublicLayout({ children }: LayoutProps<"/p">) {
  return <main className="min-h-dvh bg-paper text-ink">{children}</main>;
}
