"use client";

import { useTranslations } from "next-intl";
import * as React from "react";
import { Button } from "@/components/ui/button";
import { FieldWithHelp, NumberField, TextArea, TextField } from "@/components/ui/field";

/** No computador a folha de lançamento abre como painel lateral (F7, plano §4.6). */
export const SHEET =
  "lg:top-0 lg:right-0 lg:left-auto lg:h-dvh lg:max-h-dvh lg:w-[440px] lg:translate-x-0 lg:translate-y-0 lg:rounded-none lg:border-y-0 lg:border-r-0";

/** Campos repetidos nas folhas de lançamento do campo. Alvos ≥ 56 px (DESIGN §6). */
export function NumberInput({
  name,
  label,
  value,
  onChange,
  error,
  prefix,
  autoFocus,
}: {
  name: string;
  label?: string;
  value: number | null;
  onChange: (v: number | null) => void;
  error?: string;
  prefix?: string;
  autoFocus?: boolean;
}) {
  const t = useTranslations("campo.fields");
  const ref = React.useRef<HTMLDivElement>(null);
  React.useEffect(() => {
    if (autoFocus) ref.current?.querySelector("input")?.focus();
  }, [autoFocus]);
  return (
    <div ref={ref}>
      <FieldWithHelp id={`c-${name}`} label={label ?? t(name as "day")} error={error}>
        {(a11y) => (
          <NumberField
            {...a11y}
            value={value}
            onValueChange={onChange}
            prefix={prefix}
            className="[&>div]:min-h-14"
          />
        )}
      </FieldWithHelp>
    </div>
  );
}

export function TextInput({
  name,
  value,
  onChange,
  error,
  type,
  multiline,
  maxLength,
}: {
  name: string;
  value: string;
  onChange: (v: string) => void;
  error?: string;
  type?: string;
  multiline?: boolean;
  maxLength?: number;
}) {
  const t = useTranslations("campo.fields");
  return (
    <FieldWithHelp id={`c-${name}`} label={t(name as "day")} error={error}>
      {(a11y) =>
        multiline ? (
          <TextArea
            {...a11y}
            value={value}
            maxLength={maxLength}
            onChange={(e) => onChange(e.currentTarget.value)}
          />
        ) : (
          <TextField
            {...a11y}
            type={type}
            value={value}
            maxLength={maxLength}
            className="min-h-14"
            onChange={(e) => onChange(e.currentTarget.value)}
          />
        )
      }
    </FieldWithHelp>
  );
}

export function MoreDetails({ children }: { children: React.ReactNode }) {
  const t = useTranslations("campo.form");
  return (
    <details className="border-y border-line">
      <summary className="flex min-h-14 cursor-pointer items-center font-bold text-brand-700">
        {t("more")}
      </summary>
      <div className="flex flex-col gap-4 pb-4">{children}</div>
    </details>
  );
}

/** Salvar em destaque; excluir pede um segundo toque. */
export function FormActions({ onRemove }: { onRemove?: () => void }) {
  const t = useTranslations("campo.form");
  const [confirm, setConfirm] = React.useState(false);
  return (
    <div className="flex flex-col gap-3">
      <Button type="submit" variant="primary" size="field" className="min-h-16">
        {t("save")}
      </Button>
      {onRemove ? (
        <Button
          type="button"
          variant="secondary"
          className="min-h-14"
          onClick={() => (confirm ? onRemove() : setConfirm(true))}
        >
          {confirm ? t("removeConfirm") : t("remove")}
        </Button>
      ) : null}
    </div>
  );
}
