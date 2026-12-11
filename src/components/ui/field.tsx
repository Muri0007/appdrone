"use client";

import { cn } from "cn";
import { useTranslations } from "next-intl";
import * as React from "react";
import { formatNumber, parseNumberBR } from "@/lib/format";
import { Badge } from "./badge";

/**
 * Superfície do campo editável – a assinatura visual do app (DESIGN §4 "input" e docs/F1-PLANO.md §4.5):
 * fundo `input-soft`, faixa lateral de 6 px `input`, contorno de 2 px `ink` (o amarelo como contorno teria 1,4:1).
 */
export function fieldSurface({ invalid, disabled }: { invalid?: boolean; disabled?: boolean }) {
  return cn(
    "relative flex min-h-touch items-center gap-2 rounded-app border-2 pr-3 pl-[18px]",
    "before:absolute before:inset-y-0 before:left-0 before:w-1.5 before:rounded-l-[2px] before:bg-input",
    "has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-brand-700",
    disabled
      ? "border-line bg-paper-2 before:hidden"
      : invalid
        ? "border-alert bg-input-soft"
        : "border-ink bg-input-soft",
  );
}

export const fieldControlClass =
  "w-full min-w-0 bg-transparent py-2 text-lg text-ink outline-none placeholder:text-ink/60 focus-visible:outline-none md:text-base disabled:cursor-not-allowed";

type FieldProps = {
  id: string;
  label: string;
  /** Unidade mostrada no rótulo, ex.: "R$/L". */
  unit?: string;
  /** Ajuda curta (herdada da coluna D da planilha). */
  help?: string;
  /** `true` = valor de exemplo; `"toConfirm"` = vem do site do fabricante e ainda não foi confirmado. */
  example?: boolean | "toConfirm";
  /** Com `example`: mostra "Manter este valor" (a pessoa confirma que o exemplo é o valor dela). */
  onKeepExample?: () => void;
  /** O que este campo muda na conta ao lado (só para leitor de tela; a tela destaca as linhas). */
  affects?: string;
  error?: string;
  required?: boolean;
  className?: string;
  children: (a11y: {
    id: string;
    "aria-describedby"?: string;
    "aria-invalid"?: boolean;
    "aria-required"?: boolean;
  }) => React.ReactNode;
};

/** Rótulo + controle + ajuda + erro, com ids ligados para leitores de tela. */
export function FieldWithHelp({
  id,
  label,
  unit,
  help,
  example,
  onKeepExample,
  affects,
  error,
  required,
  className,
  children,
}: FieldProps) {
  const t = useTranslations("ui");
  const describedBy =
    [(help || example || affects) && `${id}-help`, error && `${id}-error`]
      .filter(Boolean)
      .join(" ") || undefined;
  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <label htmlFor={id} className="flex flex-wrap items-baseline gap-x-2 font-bold text-ink">
        {label}
        {unit ? <span className="font-normal">({unit})</span> : null}
        {required ? <span className="text-sm font-normal">– {t("required")}</span> : null}
      </label>
      {children({
        id,
        "aria-describedby": describedBy,
        "aria-invalid": error ? true : undefined,
        "aria-required": required || undefined,
      })}
      {(help || example || affects) && (
        <p id={`${id}-help`} className="flex flex-wrap items-center gap-x-2 text-sm text-ink">
          {help}
          {affects ? <span className="sr-only">{affects}</span> : null}
          {example ? (
            <Badge role="confirm">{t(example === "toConfirm" ? "toConfirm" : "example")}</Badge>
          ) : null}
          {example && onKeepExample ? (
            <button
              type="button"
              onClick={onKeepExample}
              className="inline-flex min-h-touch items-center font-bold text-brand-700 underline underline-offset-4 hover:text-brand-900"
            >
              {t("keepValue")}
            </button>
          ) : null}
        </p>
      )}
      {error ? (
        <p id={`${id}-error`} className="text-sm font-bold text-alert" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}

type TextFieldProps = Omit<React.ComponentProps<"input">, "className"> & {
  invalid?: boolean;
  className?: string;
};

export function TextField({ invalid, disabled, className, ...props }: TextFieldProps) {
  return (
    <div className={cn(fieldSurface({ invalid, disabled }), className)}>
      <input disabled={disabled} className={fieldControlClass} {...props} />
    </div>
  );
}

type TextAreaProps = Omit<React.ComponentProps<"textarea">, "className"> & {
  invalid?: boolean;
  className?: string;
};

/** Texto de várias linhas (observações), com a mesma superfície dos outros campos. */
export function TextArea({ invalid, disabled, className, rows = 3, ...props }: TextAreaProps) {
  return (
    <div className={cn(fieldSurface({ invalid, disabled }), "items-start", className)}>
      <textarea
        rows={rows}
        disabled={disabled}
        className={cn(fieldControlClass, "resize-y")}
        {...props}
      />
    </div>
  );
}

type NumberFieldProps = {
  id: string;
  value: number | null;
  onValueChange: (value: number | null) => void;
  /** Texto antes do número, ex.: "R$". */
  prefix?: string;
  /** Texto depois do número, ex.: "%", "L/ha". */
  suffix?: string;
  /** Campo de porcentagem: o usuário digita 6 e o valor guardado é 0,06 (como na planilha). */
  percent?: boolean;
  maxDecimals?: number;
  /** Casas mínimas ao exibir (2 para dinheiro: 6,40). */
  minDecimals?: number;
  disabled?: boolean;
  className?: string;
  "aria-describedby"?: string;
  "aria-invalid"?: boolean;
  "aria-required"?: boolean;
  onInvalidChange?: (invalid: boolean) => void;
};

/**
 * Campo numérico pt-BR. Aceita "1.234,56", "1234,56" e "1234.56" (mesmo valor), colar, e não move o cursor
 * enquanto a pessoa digita: o texto só é reformatado ao sair do campo. Seleciona tudo ao focar.
 */
export function NumberField({
  value,
  onValueChange,
  prefix,
  suffix,
  percent = false,
  maxDecimals = 4,
  minDecimals = 0,
  disabled,
  className,
  onInvalidChange,
  ...a11y
}: NumberFieldProps) {
  const t = useTranslations("ui");
  const scale = percent ? 100 : 1;
  const display = React.useCallback(
    (v: number | null) =>
      v === null ? "" : formatNumber(v * scale, { min: minDecimals, max: maxDecimals }),
    [scale, minDecimals, maxDecimals],
  );
  const [text, setText] = React.useState(() => display(value));
  const [focused, setFocused] = React.useState(false);
  const [invalid, setInvalid] = React.useState(false);

  // Valor mudou por fora (ex.: "usar preço sugerido") e o campo não está em edição: mostra o novo valor.
  const shown = focused || invalid ? text : display(value);

  function handleChange(next: string) {
    setText(next);
    const parsed = parseNumberBR(next);
    setInvalid(!parsed.valid);
    onInvalidChange?.(!parsed.valid);
    if (parsed.valid) onValueChange(parsed.value === null ? null : parsed.value / scale);
  }

  const isInvalid = invalid || a11y["aria-invalid"] === true;

  return (
    <div className={cn("flex flex-col gap-1", className)}>
      <div className={fieldSurface({ invalid: isInvalid, disabled })}>
        {prefix ? (
          <span className="text-lg text-ink md:text-base" aria-hidden>
            {prefix}
          </span>
        ) : null}
        <input
          {...a11y}
          aria-invalid={isInvalid || undefined}
          inputMode="decimal"
          autoComplete="off"
          spellCheck={false}
          disabled={disabled}
          value={shown}
          onFocus={(e) => {
            setFocused(true);
            setText(shown);
            const el = e.currentTarget;
            requestAnimationFrame(() => el.select());
          }}
          onBlur={() => {
            setFocused(false);
            if (!invalid) setText(display(value));
          }}
          onChange={(e) => handleChange(e.currentTarget.value)}
          className={cn(fieldControlClass, "text-right tabular")}
        />
        {suffix ? (
          <span className="text-lg whitespace-nowrap text-ink md:text-base" aria-hidden>
            {suffix}
          </span>
        ) : null}
      </div>
      {invalid ? (
        <p className="text-sm font-bold text-alert" role="alert">
          {t("invalidNumber")}
        </p>
      ) : null}
    </div>
  );
}

/** Valor calculado: branco, sem contorno, número tabular (DESIGN §7 F5). Somente leitura. */
export function ComputedValue({
  label,
  children,
  onExplain,
  className,
}: {
  label: string;
  children: React.ReactNode;
  onExplain?: () => void;
  className?: string;
}) {
  const t = useTranslations("ui");
  return (
    <div className={cn("flex flex-col gap-0.5", className)}>
      <span className="text-ink">{label}</span>
      <span className="flex flex-wrap items-baseline gap-3">
        <output className="text-lg font-bold text-ink">{children}</output>
        {onExplain ? (
          <button
            type="button"
            onClick={onExplain}
            className="min-h-touch text-sm font-bold text-brand-700 underline underline-offset-4 hover:text-brand-900"
          >
            {t("whyThisValue")}
          </button>
        ) : null}
      </span>
    </div>
  );
}
