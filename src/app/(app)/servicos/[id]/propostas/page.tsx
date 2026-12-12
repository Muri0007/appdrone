import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { z } from "zod";
import { QuoteList } from "@/components/quotes/quote-list";
import { requireMember } from "@/server/auth/organization";
import { loadJob } from "@/server/jobs/jobs";
import { listJobQuotes, listUnseenNotices } from "@/server/quotes/quotes";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("quotes.list");
  return { title: t("title") };
}

/** Propostas do serviço (T6.4, docs/F6-PLANO.md §5.6): uma linha por versão, a mais nova primeiro. */
export default async function QuotesPage({ params }: PageProps<"/servicos/[id]/propostas">) {
  const { id } = await params;
  if (!z.uuid().safeParse(id).success) notFound();
  const t = await getTranslations("quotes.list");
  const { membership } = await requireMember();
  const job = await loadJob(membership.orgId, id);
  if (!job) notFound();
  const [quotes, notices] = await Promise.all([
    listJobQuotes(membership.orgId, id),
    listUnseenNotices(membership.orgId, 50),
  ]);
  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-6">
      <Link
        href={`/servicos/${id}/resultado`}
        className="-ml-2 inline-flex min-h-touch items-center self-start px-2 font-bold text-brand-700 underline underline-offset-4 hover:text-brand-900"
      >
        {t("back")}
      </Link>
      <QuoteList
        jobId={id}
        jobStatus={job.status}
        quotes={quotes}
        notices={notices.filter((n) => n.jobId === id)}
      />
    </div>
  );
}
