import { cn } from "cn";
import type * as React from "react";

/**
 * Linha grande de escolha (56 px), para caixas de marcar e botões de opção dentro de formulários.
 * É algo que a pessoa preenche, então usa a superfície amarela dos campos (DESIGN §4 "input").
 */
export function ChoiceRow({
  type,
  title,
  help,
  invalid,
  ...input
}: Omit<React.ComponentProps<"input">, "type" | "className" | "title"> & {
  type: "checkbox" | "radio";
  title: React.ReactNode;
  help?: React.ReactNode;
  invalid?: boolean;
}) {
  return (
    <label
      className={cn(
        "relative flex min-h-14 cursor-pointer items-start gap-3 rounded-app border-2 bg-input-soft py-3 pr-3 pl-[18px] text-ink",
        "before:absolute before:inset-y-0 before:left-0 before:w-1.5 before:rounded-l-[2px] before:bg-input",
        "has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-brand-700",
        invalid ? "border-alert" : "border-ink",
      )}
    >
      <input
        type={type}
        aria-invalid={invalid || undefined}
        className="mt-0.5 size-6 shrink-0 cursor-pointer accent-brand-700"
        {...input}
      />
      <span className="flex flex-col">
        <span className="font-bold">{title}</span>
        {help ? <span className="text-sm">{help}</span> : null}
      </span>
    </label>
  );
}
