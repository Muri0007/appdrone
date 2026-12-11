import { cn } from "cn";
import type * as React from "react";

/** Bloco de carregamento com a forma do conteúdo. Sem brilho animado (DESIGN §6). */
export function Skeleton({ className, ...props }: React.ComponentProps<"div">) {
  return <div aria-hidden className={cn("rounded-app bg-brand-50", className)} {...props} />;
}
