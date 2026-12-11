import type * as React from "react";

/** Título da tela de entrada (Bricolage 28 px) + frase de apoio opcional. */
export function AuthHeading({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <header className="flex flex-col gap-2">
      <h1 className="text-2xl">{title}</h1>
      {children ? <div className="text-ink">{children}</div> : null}
    </header>
  );
}
