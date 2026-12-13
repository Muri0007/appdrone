import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "cn";
import { Slot } from "radix-ui";
import type * as React from "react";

/**
 * Botões (DESIGN §4 e §6). Regra: no máximo UM `primary` por tela.
 * Alvo de toque ≥ 44 px (`field` = 56 px para o modo campo).
 */
export const buttonVariants = cva(
  "inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-app border-2 font-sans font-bold whitespace-nowrap select-none disabled:cursor-not-allowed disabled:opacity-55 [&_svg]:size-5 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        primary:
          "border-brand-700 bg-brand-700 text-paper hover:border-brand-900 hover:bg-brand-900",
        secondary:
          "border-line-strong bg-paper text-brand-900 hover:border-brand-700 hover:bg-brand-50",
        /* Ação principal no estilo "Talhão vivo": amarelo, com relevo que afunda ao toque. */
        action:
          "rounded-site border-input bg-input text-ink shadow-[0_6px_0_var(--press)] active:translate-y-1 active:shadow-[0_2px_0_var(--press)]",
        quiet: "border-transparent bg-transparent text-brand-700 hover:bg-brand-50",
        danger: "border-alert bg-paper text-alert hover:bg-alert-soft",
      },
      size: {
        default: "min-h-touch px-4 text-base",
        field: "min-h-touch-field px-5 text-lg",
        icon: "size-touch",
      },
    },
    defaultVariants: { variant: "secondary", size: "default" },
  },
);

type ButtonProps = React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & { asChild?: boolean };

export function Button({ className, variant, size, asChild = false, type, ...props }: ButtonProps) {
  const Comp = asChild ? Slot.Root : "button";
  return (
    <Comp
      data-slot="button"
      type={asChild ? undefined : (type ?? "button")}
      className={cn(buttonVariants({ variant, size }), className)}
      {...props}
    />
  );
}
