import { cn } from "cn";
import type * as React from "react";

/**
 * Carimbo de status para documentos (DESIGN §3 "Nota de serviço"): contorno duplo, cantos de 2 px, leve inclinação.
 * Só `alert` (expirada, recusada) ou `ok` (aceita, paga).
 */
export function StatusStamp({
  tone,
  children,
  className,
}: {
  tone: "ok" | "alert";
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-block -rotate-3 rounded-doc border-[3px] border-double px-3 py-1 font-display text-lg font-bold tracking-wide",
        tone === "ok" ? "border-ok text-ok" : "border-alert text-alert",
        className,
      )}
    >
      {children}
    </span>
  );
}
