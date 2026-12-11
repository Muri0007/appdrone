"use client";

import { cn } from "cn";
import { ChevronDown } from "lucide-react";
import { UFS } from "@/domain/onboarding";
import { fieldControlClass, fieldSurface } from "@/components/ui/field";

/** Lista dos estados (UF). Seletor do próprio aparelho: no celular abre a roda nativa, que é a mais fácil de usar. */
export function UfSelect({
  value,
  onChange,
  placeholder,
  disabled,
  ...a11y
}: {
  id: string;
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  disabled?: boolean;
  "aria-describedby"?: string;
  "aria-invalid"?: boolean;
}) {
  return (
    <div className={cn(fieldSurface({ invalid: Boolean(a11y["aria-invalid"]), disabled }), "pr-0")}>
      <select
        {...a11y}
        value={value}
        disabled={disabled}
        onChange={(e) => onChange(e.currentTarget.value)}
        className={cn(fieldControlClass, "cursor-pointer appearance-none pr-11")}
      >
        <option value="">{placeholder}</option>
        {UFS.map(([code, label]) => (
          <option key={code} value={code}>
            {label}
          </option>
        ))}
      </select>
      <ChevronDown className="pointer-events-none absolute right-3 size-5 text-ink" aria-hidden />
    </div>
  );
}
