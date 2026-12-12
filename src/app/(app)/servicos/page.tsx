import { Plus, ClipboardList } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { JobFilters } from "@/components/servicos/job-filters";
import { JobRow } from "@/components/servicos/job-row";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { List } from "@/components/ui/list";
import { EmptyState } from "@/components/ui/states";
import { isJobStatus, type JobStatus } from "@/domain/jobs/status";
import { requireMember } from "@/server/auth/organization";
import { loadEquipment } from "@/server/cadastros/equipment";
import { JOB_PAGE_SIZE, listJobs, readinessOf } from "@/server/jobs/jobs";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("pages.jobs");
  return { title: t("title") };
}

const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";

export default async function Page({ searchParams }: PageProps<"/servicos">) {
  const t = await getTranslations("pages.jobs");
  const tl = await getTranslations("jobs.list");
  const tg = await getTranslations("jobs.gaps");
  const params = await searchParams;
  const q = first(params.q).slice(0, 80).trim();
  const statuses = first(params.situacao)
    .split(",")
    .filter((s): s is JobStatus => isJobStatus(s));
  const monthRaw = first(params.mes);
  const month = /^\d{4}-(0[1-9]|1[0-2])$/.test(monthRaw) ? monthRaw : "";
  const archived = first(params.arquivados) === "1";
  const limit = Number.parseInt(first(params.limite), 10) || JOB_PAGE_SIZE;

  const { membership } = await requireMember();
  const [list, state] = await Promise.all([
    listJobs(membership.orgId, { q, statuses, month: month || null, archived, limit }),
    loadEquipment(membership.orgId),
  ]);
  const gaps = readinessOf(state);
  const filtered = q !== "" || statuses.length > 0 || month !== "" || archived;

  const newButton =
    gaps.length === 0 ? (
      <Button asChild variant="primary">
        <Link href="/servicos/novo">
          <Plus aria-hidden />
          {tl("new")}
        </Link>
      </Button>
    ) : (
      <div className="flex max-w-sm flex-col items-end gap-1 text-right">
        <Button variant="primary" disabled>
          <Plus aria-hidden />
          {tl("new")}
        </Button>
        <p className="text-sm text-ink">
          {tl("missingEquipment", { items: gaps.map((g) => tg(g)).join(", ") })}{" "}
          <Link
            href="/mais/equipamentos"
            className="font-bold text-brand-700 underline underline-offset-4"
          >
            {tl("goEquipment")}
          </Link>
        </p>
      </div>
    );

  if (!list.hasAny) {
    return (
      <>
        <PageHeader title={t("title")} />
        <EmptyState
          title={tl("emptyTitle")}
          description={tl("emptyBody")}
          icon={<ClipboardList aria-hidden />}
          action={newButton}
        />
      </>
    );
  }

  return (
    <>
      <PageHeader title={t("title")}>{newButton}</PageHeader>
      <div className="max-w-3xl">
        <JobFilters q={q} statuses={statuses} month={month} archived={archived} />
        <p className="mt-3 text-sm text-ink" role="status" aria-live="polite">
          {filtered ? tl("count", { count: list.items.length }) : null}
        </p>
        {list.items.length === 0 ? (
          <EmptyState
            className="mt-2"
            title={tl("noResultsTitle")}
            description={tl("noResultsBody")}
            action={
              <Button asChild>
                <Link href="/servicos">{tl("clearFilters")}</Link>
              </Button>
            }
          />
        ) : (
          <>
            <List aria-label={tl("listLabel")} className="mt-1">
              {list.items.map((job) => (
                <JobRow key={job.id} job={job} />
              ))}
            </List>
            {list.hasMore ? (
              <div className="mt-4">
                <Button asChild>
                  <Link
                    scroll={false}
                    href={{
                      pathname: "/servicos",
                      query: {
                        ...(q ? { q } : {}),
                        ...(statuses.length ? { situacao: statuses.join(",") } : {}),
                        ...(month ? { mes: month } : {}),
                        ...(archived ? { arquivados: "1" } : {}),
                        limite: String(list.items.length + JOB_PAGE_SIZE),
                      },
                    }}
                  >
                    {tl("showMore")}
                  </Link>
                </Button>
              </div>
            ) : null}
          </>
        )}
      </div>
    </>
  );
}
