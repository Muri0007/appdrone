import { displayTitle } from "@/domain/jobs/title";
import { TriangleAlert, CircleAlert } from "lucide-react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { formatDate, formatMoney, formatNumber } from "@/lib/format";
import type { JobListItem } from "@/domain/jobs/summary";
import { StatusChip } from "./status-chip";

/** Uma linha da lista: nome, cliente e área à esquerda; preço por hectare e situação à direita. */
export function JobRow({ job }: { job: JobListItem }) {
  const t = useTranslations("jobs.list");
  const ts = useTranslations("jobs.bar");
  const when = job.plannedStart
    ? t("startOn", { date: formatDate(job.plannedStart) })
    : t("createdOn", { date: formatDate(job.createdAt) });
  const detail = [
    job.clientName ?? t("noClient"),
    job.areaHa ? t("ha", { value: formatNumber(job.areaHa) }) : null,
    when,
  ].filter(Boolean);
  return (
    <li>
      <Link
        href={`/servicos/${job.id}`}
        className="flex min-h-16 items-center gap-4 px-1 py-3 hover:bg-brand-50 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand-700"
      >
        <span className="flex min-w-0 flex-1 flex-col gap-0.5">
          <span className="font-bold text-pretty text-ink">{displayTitle(job.title)}</span>
          <span className="text-sm text-ink">{detail.join(" · ")}</span>
          {job.archived ? (
            <span className="text-sm font-bold text-ink">{t("archivedTag")}</span>
          ) : null}
        </span>
        <span className="flex shrink-0 flex-col items-end gap-1 text-right">
          {job.incomplete || job.pricePerHa === null ? (
            <span className="text-sm font-bold text-ink">{t("incomplete")}</span>
          ) : (
            <span className="font-display text-lg leading-tight font-bold text-brand-900 tabular">
              {t("priceNote", { price: formatMoney(job.pricePerHa) })}
            </span>
          )}
          <span className="flex flex-wrap items-center justify-end gap-1">
            {job.priceStatus && job.priceStatus !== "ok" ? (
              <span className="inline-flex items-center gap-1 text-sm font-bold text-ink">
                {job.priceStatus === "loss" ? (
                  <CircleAlert className="size-4 text-alert" aria-hidden />
                ) : (
                  <TriangleAlert className="size-4" aria-hidden />
                )}
                {ts(job.priceStatus === "loss" ? "lossShort" : "belowShort")}
              </span>
            ) : null}
            <StatusChip status={job.status} />
          </span>
        </span>
      </Link>
    </li>
  );
}
