import { cn } from "cn";
import type * as React from "react";

/** Cartão SÓ para um objeto fechado (um serviço, uma proposta). Sem sombra: contorno e fundo (DESIGN §6). */
export function Card({ className, ...props }: React.ComponentProps<"article">) {
  return (
    <article
      className={cn("rounded-app border-2 border-line bg-paper p-4", className)}
      {...props}
    />
  );
}
