"use client";

import { cn } from "cn";
import { useTranslations } from "next-intl";
import * as React from "react";

/**
 * Pergunta de Sim ou Não: dois botões lado a lado (44 px ou mais), superfície amarela dos campos.
 * São botões de opção de verdade (setas do teclado trocam), sem terceiro estado: sem resposta, nenhum fica marcado.
 */
export function YesNo({
  id,
  name,
  label,
  value,
  onChange,
  disabled,
  invalid,
  "aria-describedby": describedBy,
}: {
  id: string;
  name: string;
  /** Pergunta, para quem usa leitor de tela. */
  label: string;
  value: boolean | null;
  onChange: (v: boolean) => void;
  disabled?: boolean;
  invalid?: boolean;
  "aria-describedby"?: string;
}) {
  const t = useTranslations("jobs.fields");
  const options: [boolean, string][] = [
    [true, t("yes")],
    [false, t("no")],
  ];
  return (
    <div
      role="radiogroup"
      id={id}
      aria-label={label}
      aria-describedby={describedBy}
      aria-invalid={invalid || undefined}
      className="grid max-w-xs grid-cols-2 gap-2"
    >
      {options.map(([v, label]) => {
        const checked = value === v;
        return (
          <label
            key={String(v)}
            className={cn(
              "relative flex min-h-touch cursor-pointer items-center justify-center rounded-app border-2 px-3 text-lg font-bold text-ink",
              "has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-brand-700",
              disabled && "cursor-not-allowed border-line bg-paper-2",
              !disabled && checked && "border-ink bg-brand-700 text-paper",
              !disabled &&
                !checked &&
                (invalid ? "border-alert bg-input-soft" : "border-ink bg-input-soft"),
            )}
          >
            <input
              type="radio"
              name={name}
              checked={checked}
              disabled={disabled}
              onChange={() => onChange(v)}
              className="sr-only"
            />
            {label}
          </label>
        );
      })}
    </div>
  );
}
