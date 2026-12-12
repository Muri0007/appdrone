import { getTranslations } from "next-intl/server";
import { isJobStatus } from "@/domain/jobs/status";
import { formatDateTime } from "@/lib/format";
import { requireMember } from "@/server/auth/organization";
import { loadJobEvents } from "@/server/jobs/history";

export default async function HistoryPage({ params }: PageProps<"/servicos/[id]/historico">) {
  const { id } = await params;
  const t = await getTranslations("jobs.history");
  const ts = await getTranslations("jobs.status");
  const { membership } = await requireMember();
  const events = await loadJobEvents(membership.orgId, id);
  const status = (s: string | null) => (s && isJobStatus(s) ? ts(s) : "");

  return (
    <section aria-labelledby="history-title" className="flex flex-col gap-4">
      <h2 id="history-title" className="text-xl">
        {t("title")}
      </h2>
      {events.length === 0 ? <p>{t("empty")}</p> : null}
      <ol className="divide-y divide-line border-y border-line">
        {events.map((e) => (
          <li key={e.id} className="flex flex-col gap-0.5 py-3">
            <p className="font-bold">
              {e.kind === "status"
                ? t("status", { from: status(e.fromStatus), to: status(e.toStatus) })
                : t(e.kind as "created")}
            </p>
            {e.note ? <p>{t("reason", { note: e.note })}</p> : null}
            <p className="text-sm">
              {formatDateTime(e.at)} · {t("by", { name: e.actorName ?? t("unknown") })}
            </p>
          </li>
        ))}
      </ol>
    </section>
  );
}
