"use client";

import { useTranslations } from "next-intl";
import { useEffect } from "react";
import { ErrorState } from "@/components/ui/states";

/** Erro dentro do app: a casca continua visível; só a área de conteúdo mostra o erro (500 da tela). */
export default function AppError({ error, retry }: { error: unknown; retry: () => void }) {
  const t = useTranslations("errors");
  useEffect(() => {
    // Sentry entra na F11; por enquanto o erro fica no console do navegador.
    console.error(error);
  }, [error]);
  return <ErrorState title={t("errorTitle")} description={t("errorText")} onRetry={retry} />;
}
