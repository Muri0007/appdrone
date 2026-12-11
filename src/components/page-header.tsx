import type * as React from "react";

/** Título da tela. Sem rótulo pequeno acima do título (DESIGN §5). */
export function PageHeader({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end gap-4">
      <h1 className="text-2xl md:text-3xl">{title}</h1>
      {children ? <div className="ml-auto">{children}</div> : null}
    </div>
  );
}
