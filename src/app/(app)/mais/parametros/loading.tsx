import { getTranslations } from "next-intl/server";
import { Skeleton } from "@/components/ui/skeleton";

/** Carregando os Parâmetros: o título, a frase de apresentação e as primeiras linhas de campos. */
export default async function Loading() {
  const t = await getTranslations("ui");
  return (
    <div role="status" aria-live="polite" className="flex flex-col gap-4">
      <span className="sr-only">{t("loading")}</span>
      <Skeleton className="mb-2 h-10 w-2/3" />
      <Skeleton className="h-6 w-full max-w-prose" />
      <Skeleton className="mt-4 h-7 w-1/2" />
      <Skeleton className="h-14 w-full" />
      <Skeleton className="h-14 w-full" />
      <Skeleton className="h-14 w-4/5" />
    </div>
  );
}
