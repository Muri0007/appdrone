"use client";

import { useTranslations } from "next-intl";
import type { AccountErrorCode } from "@/domain/account";

/** Texto de um erro de Minha conta (alguns textos recebem valores, ex.: nomes das empresas). */
export function useAccountError() {
  const t = useTranslations("account");
  return (code?: AccountErrorCode, values?: Record<string, string>) =>
    code ? t(`errors.${code}`, { orgs: values?.orgs ?? "" }) : undefined;
}
