"use client";

import { cn } from "cn";
import { ImageUp } from "lucide-react";
import { useTranslations } from "next-intl";
import * as React from "react";
import { LOGO_MAX_BYTES, LOGO_TYPES } from "@/domain/logo";
import type { OnboardingErrorCode } from "@/domain/onboarding";
import { buttonVariants } from "@/components/ui/button";

const ACCEPT = Object.keys(LOGO_TYPES).join(",");

/**
 * Logotipo opcional (docs/F2-PLANO.md §5.8). O arquivo fica no próprio <input name="logo"> e sobe junto com o
 * formulário; aqui só conferimos tamanho e tipo para avisar cedo (o servidor confere de novo pelos bytes).
 * A prévia mostra o logotipo onde ele vai aparecer de verdade: no cabeçalho da proposta.
 */
export function LogoPicker({
  companyName,
  serverError,
}: {
  companyName: string;
  serverError?: OnboardingErrorCode;
}) {
  const t = useTranslations("onboarding");
  const inputRef = React.useRef<HTMLInputElement>(null);
  const [preview, setPreview] = React.useState<string | null>(null);
  const [localError, setLocalError] = React.useState<OnboardingErrorCode | null>(null);

  React.useEffect(
    () => () => {
      if (preview) URL.revokeObjectURL(preview);
    },
    [preview],
  );

  function clear() {
    if (inputRef.current) inputRef.current.value = "";
    setPreview(null);
  }

  function onChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.currentTarget.files?.[0];
    setLocalError(null);
    if (!file) return clear();
    if (!(file.type in LOGO_TYPES)) {
      setLocalError("logoType");
      return clear();
    }
    if (file.size > LOGO_MAX_BYTES) {
      setLocalError("logoSize");
      return clear();
    }
    setPreview(URL.createObjectURL(file));
  }

  const error = localError ?? serverError;
  const describedBy = ["logo-help", error && "logo-error"].filter(Boolean).join(" ");

  return (
    <div className="flex flex-col gap-3">
      <span id="logo-label" className="font-bold text-ink">
        {t("company.logo")}
      </span>
      <div className="flex items-center gap-4">
        <div
          className="flex size-[72px] shrink-0 items-center justify-center overflow-hidden rounded-app border-2 border-ink bg-paper"
          aria-hidden
        >
          {preview ? (
            // eslint-disable-next-line @next/next/no-img-element -- prévia local (blob:), não passa pelo otimizador
            <img
              src={preview}
              alt=""
              className="max-h-full max-w-full object-contain p-1"
              onError={() => {
                // O navegador não conseguiu abrir: não é imagem de verdade (ou está corrompida).
                setLocalError("logoType");
                clear();
              }}
            />
          ) : (
            <ImageUp className="size-7 text-ink" strokeWidth={1.75} />
          )}
        </div>
        <div className="flex flex-col items-start gap-1">
          <label
            className={cn(
              buttonVariants({ variant: "secondary" }),
              "has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-brand-700",
            )}
          >
            <input
              ref={inputRef}
              type="file"
              name="logo"
              accept={ACCEPT}
              onChange={onChange}
              aria-labelledby="logo-label logo-button-text"
              aria-describedby={describedBy}
              aria-invalid={error ? true : undefined}
              className="sr-only"
            />
            <span id="logo-button-text">
              {preview ? t("company.changeLogo") : t("company.chooseLogo")}
            </span>
          </label>
          {preview ? (
            <button
              type="button"
              onClick={clear}
              className="min-h-touch cursor-pointer font-bold text-brand-700 underline underline-offset-4 hover:text-brand-900"
            >
              {t("company.removeLogo")}
            </button>
          ) : null}
        </div>
      </div>
      <p id="logo-help" className="text-sm text-ink">
        {t("company.logoHelp")}
      </p>
      {error ? (
        <p id="logo-error" role="alert" className="text-sm font-bold text-alert">
          {t(`errors.${error}`)}
        </p>
      ) : null}

      {preview ? (
        <figure className="flex flex-col gap-2">
          <figcaption className="font-bold text-ink">{t("company.previewTitle")}</figcaption>
          <div className="rounded-[2px] border-2 border-line-strong bg-paper p-4">
            <div className="flex items-center justify-between gap-4 border-b-2 border-ink pb-3">
              {/* eslint-disable-next-line @next/next/no-img-element -- prévia local (blob:) */}
              <img src={preview} alt="" className="max-h-12 max-w-[140px] object-contain" />
              <span className="text-right text-sm text-ink">{t("company.previewDoc")}</span>
            </div>
            <p className="pt-2 font-bold break-words text-ink">
              {companyName.trim() || t("company.namePlaceholder")}
            </p>
          </div>
          <p className="text-sm text-ink">{t("company.previewCaption")}</p>
        </figure>
      ) : null}
    </div>
  );
}
