"use client";

import { cn } from "cn";
import { Check, ChevronDown } from "lucide-react";
import { useTranslations } from "next-intl";
import { RadioGroup as RG, Select as S } from "radix-ui";
import type * as React from "react";
import { fieldSurface } from "./field";

export type SelectOption = { value: string; label: string };

/** Lista de opções (equivale às listas da planilha). Editável → mesma superfície amarela dos campos. */
export function Select({
  id,
  value,
  onValueChange,
  options,
  placeholder,
  disabled,
  invalid,
  ...a11y
}: {
  id: string;
  value: string | undefined;
  onValueChange: (v: string) => void;
  options: SelectOption[];
  placeholder?: string;
  disabled?: boolean;
  invalid?: boolean;
  "aria-describedby"?: string;
}) {
  const t = useTranslations("ui");
  return (
    <S.Root value={value} onValueChange={onValueChange} disabled={disabled}>
      <S.Trigger
        id={id}
        {...a11y}
        aria-invalid={invalid || undefined}
        className={cn(
          fieldSurface({ invalid, disabled }),
          "w-full cursor-pointer justify-between text-left text-lg outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700 md:text-base",
        )}
      >
        <S.Value placeholder={placeholder ?? t("selectPlaceholder")} />
        <S.Icon asChild>
          <ChevronDown className="size-5 shrink-0" aria-hidden />
        </S.Icon>
      </S.Trigger>
      <S.Portal>
        <S.Content
          position="popper"
          sideOffset={4}
          className="z-50 max-h-(--radix-select-content-available-height) min-w-(--radix-select-trigger-width) overflow-hidden rounded-app border-2 border-ink bg-paper"
        >
          <S.Viewport className="p-1">
            {options.map((o) => (
              <S.Item
                key={o.value}
                value={o.value}
                className="relative flex min-h-touch cursor-pointer items-center rounded-[2px] py-2 pr-3 pl-9 text-lg text-ink outline-none select-none data-highlighted:bg-brand-50 data-[state=checked]:font-bold md:text-base"
              >
                <S.ItemIndicator className="absolute left-2 inline-flex">
                  <Check className="size-5 text-brand-700" aria-hidden />
                </S.ItemIndicator>
                <S.ItemText>{o.label}</S.ItemText>
              </S.Item>
            ))}
          </S.Viewport>
        </S.Content>
      </S.Portal>
    </S.Root>
  );
}

/** Sim/Não em dois botões grandes (melhor que um interruptor pequeno para quem usa luva). */
export function YesNo({
  id,
  value,
  onValueChange,
  disabled,
  ...a11y
}: {
  id: string;
  value: boolean | null;
  onValueChange: (v: boolean) => void;
  disabled?: boolean;
  "aria-describedby"?: string;
  "aria-labelledby"?: string;
}) {
  const t = useTranslations("ui");
  const opt = (v: boolean, label: string) => <RadioItem value={v ? "yes" : "no"} label={label} />;
  return (
    <RadioGroupRoot
      id={id}
      value={value === null ? undefined : value ? "yes" : "no"}
      onValueChange={(v) => onValueChange(v === "yes")}
      disabled={disabled}
      {...a11y}
    >
      {opt(true, t("yes"))}
      {opt(false, t("no"))}
    </RadioGroupRoot>
  );
}

function RadioGroupRoot(props: React.ComponentProps<typeof RG.Root>) {
  return (
    <RG.Root
      orientation="horizontal"
      className="inline-grid w-full max-w-60 grid-cols-2 overflow-hidden rounded-app border-2 border-ink bg-input-soft"
      {...props}
    />
  );
}

function RadioItem({ value, label }: { value: string; label: string }) {
  return (
    <RG.Item
      value={value}
      className="min-h-touch cursor-pointer px-4 text-lg font-bold text-ink outline-none first:border-r-2 first:border-ink focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-brand-700 disabled:cursor-not-allowed data-[state=checked]:bg-brand-700 data-[state=checked]:text-paper md:text-base"
    >
      {label}
    </RG.Item>
  );
}
