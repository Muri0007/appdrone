import { getTranslations } from "next-intl/server";
import { Skeleton } from "@/components/ui/skeleton";

/** Carregando serviços: título, busca e linhas com a altura das linhas reais. */
export default async function Loading() {
  const t = await getTranslations("ui");
  return (
    <div role="status" aria-live="polite" className="flex max-w-3xl flex-col gap-3">
      <span className="sr-only">{t("loading")}</span>
      <Skeleton className="h-11 w-48" />
      <Skeleton className="h-11 w-full" />
      <Skeleton className="h-16 w-full" />
      <Skeleton className="h-16 w-full" />
      <Skeleton className="h-16 w-4/5" />
    </div>
  );
}
