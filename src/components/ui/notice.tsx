import { cn } from "cn";
import { CircleCheck, Info } from "lucide-react";
import type * as React from "react";

/** Aviso curto: `confirm` (âmbar, atenção leve) ou `ok` (verde). Texto sempre `ink`, com ícone (ADR-0012). */
export function Notice({
  tone,
  children,
  className,
  ...rest
}: {
  tone: "confirm" | "ok";
  children: React.ReactNode;
  className?: string;
} & Omit<React.ComponentProps<"div">, "className" | "children" | "role">) {
  const Icon = tone === "ok" ? CircleCheck : Info;
  return (
    <div
      {...rest}
      role="status"
      className={cn(
        "flex gap-3 rounded-app border-2 p-3 text-ink",
        tone === "ok" ? "border-ok bg-ok-soft" : "border-confirm bg-confirm-soft",
        className,
      )}
    >
      <Icon
        className={cn("mt-0.5 size-5 shrink-0", tone === "ok" ? "text-ok" : "text-ink")}
        aria-hidden
      />
      <div className="flex flex-col gap-1">{children}</div>
    </div>
  );
}
