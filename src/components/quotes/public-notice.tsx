import { Link2Off } from "lucide-react";
import type * as React from "react";

/** Tela simples da página pública quando não há proposta para mostrar (link errado, desativado, muitas tentativas). */
export function PublicNotice({
  title,
  children,
  icon,
}: {
  title: string;
  children: React.ReactNode;
  icon?: React.ReactNode;
}) {
  return (
    <section className="mx-auto flex w-full max-w-md flex-col items-start gap-3 px-4 py-16">
      <span className="text-brand-700 [&_svg]:size-9">{icon ?? <Link2Off aria-hidden />}</span>
      <h1 className="text-2xl">{title}</h1>
      <p className="max-w-prose text-lg">{children}</p>
    </section>
  );
}
