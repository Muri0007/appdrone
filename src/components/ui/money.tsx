import { cn } from "cn";
import { formatMoney, formatNumber, formatPercent } from "@/lib/format";

type Size = "base" | "lg" | "xl" | "display";
const sizes: Record<Size, string> = {
  base: "text-base",
  lg: "text-lg",
  xl: "font-display text-xl font-bold",
  display: "font-display text-2xl font-bold md:text-3xl",
};

/** Dinheiro com números tabulares. Arredonda só aqui (apresentação). */
export function MoneyText({
  value,
  size = "base",
  unit,
  className,
}: {
  value: number;
  size?: Size;
  unit?: string;
  className?: string;
}) {
  return (
    <span className={cn("whitespace-nowrap tabular", sizes[size], className)}>
      {formatMoney(value)}
      {unit ? <span className="ml-1 font-sans text-base font-normal">{unit}</span> : null}
    </span>
  );
}

export function PercentText({
  value,
  size = "base",
  className,
}: {
  value: number;
  size?: Size;
  className?: string;
}) {
  return (
    <span className={cn("whitespace-nowrap tabular", sizes[size], className)}>
      {formatPercent(value)}
    </span>
  );
}

export function NumberText({
  value,
  unit,
  max = 2,
  size = "base",
  className,
}: {
  value: number;
  unit?: string;
  max?: number;
  size?: Size;
  className?: string;
}) {
  return (
    <span className={cn("whitespace-nowrap tabular", sizes[size], className)}>
      {formatNumber(value, { max })}
      {unit ? <span className="ml-1">{unit}</span> : null}
    </span>
  );
}
