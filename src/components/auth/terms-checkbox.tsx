"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";
import type { UseFormRegisterReturn } from "react-hook-form";

const LINK = "font-bold text-brand-700 underline underline-offset-4";

/** "Li e aceito os Termos de uso e a Política de privacidade" (links abrem em nova aba). Erro já traduzido. */
export function TermsCheckbox({
  registration,
  error,
}: {
  registration: UseFormRegisterReturn;
  error?: string;
}) {
  const t = useTranslations("auth.signUp");
  return (
    <div className="flex flex-col gap-1.5">
      <label
        htmlFor="acceptTerms"
        className="flex min-h-touch cursor-pointer items-start gap-3 py-2 text-ink"
      >
        <input
          id="acceptTerms"
          type="checkbox"
          value="on"
          {...registration}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? "acceptTerms-error" : undefined}
          className="mt-0.5 size-6 shrink-0 cursor-pointer accent-brand-700"
        />
        <span>
          {t("termsBefore")}{" "}
          <Link href="/termos" target="_blank" className={LINK}>
            {t("terms")}
            <span className="sr-only"> ({t("newTab")})</span>
          </Link>{" "}
          {t("termsAnd")}{" "}
          <Link href="/privacidade" target="_blank" className={LINK}>
            {t("privacy")}
            <span className="sr-only"> ({t("newTab")})</span>
          </Link>
        </span>
      </label>
      {error ? (
        <p id="acceptTerms-error" role="alert" className="text-sm font-bold text-alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}
