import { notFound } from "next/navigation";
import { z } from "zod";
import { JobShell } from "@/components/servicos/job-shell";
import { JobWorkspace } from "@/components/servicos/job-workspace";
import { parseScenarioDoc } from "@/domain/jobs/scenarios";
import { roleAtLeast } from "@/domain/roles";
import { requireMember } from "@/server/auth/organization";
import { loadClientsWithProperties } from "@/server/jobs/registry";
import { loadCalcContext, loadJob } from "@/server/jobs/jobs";
import { listJobQuotes } from "@/server/quotes/quotes";

/**
 * Serviço aberto: carrega tudo uma vez e entrega ao espaço de trabalho (conta ao vivo e salvamento automático).
 * A chave muda quando o servidor tem versão nova, então "Ver a versão nova" recomeça do que está salvo.
 */
export default async function JobLayout({ children, params }: LayoutProps<"/servicos/[id]">) {
  const { id } = await params;
  const { membership } = await requireMember();
  if (!z.uuid().safeParse(id).success) notFound();
  const job = await loadJob(membership.orgId, id);
  if (!job) notFound();

  const [ctx, registry, quotes] = await Promise.all([
    loadCalcContext(membership.orgId, job),
    loadClientsWithProperties(membership.orgId, job),
    job.status === "quoted" ? listJobQuotes(membership.orgId, job.id) : Promise.resolve([]),
  ]);
  // O cliente aceitou a proposta e o serviço ainda está "Orçado": falta aprovar (o aceite não aprova sozinho).
  const accepted = quotes.find((q) => q.status === "accepted" && q.acceptance && q.number !== null);
  const pendingAcceptance = accepted
    ? {
        quoteId: accepted.id,
        number: accepted.number ?? 0,
        name: accepted.acceptance?.name ?? "",
        at: accepted.acceptance?.at ?? accepted.acceptedAt ?? "",
      }
    : null;
  const fleet = ctx.state.drones.map((d) => ({ id: d.id, name: d.values.name }));
  const knownIds = new Set(ctx.equipment.sprayDrones.map((d) => d.id));
  const picked = job.draft.during.dronesInUse ?? [];

  return (
    <JobWorkspace
      key={`${job.id}:${job.inputsUpdatedAt}:${job.purchasesToken}:${job.status}`}
      job={{
        id: job.id,
        title: job.title,
        createdOn: job.createdAt.slice(0, 10),
        status: job.status,
        archived: job.archivedAt !== null,
      }}
      header={{
        title: job.title,
        cropTarget: job.cropTarget ?? "",
        clientId: job.clientId,
        propertyId: job.propertyId,
        plannedStart: job.plannedStart,
      }}
      draft={job.draft}
      inputsUpdatedAt={job.inputsUpdatedAt}
      purchases={job.purchases}
      purchasesToken={job.purchasesToken}
      settings={ctx.settings}
      equipment={ctx.equipment}
      frozen={ctx.frozen}
      drones={fleet}
      noGenerator={ctx.state.settings.noGenerator}
      noMappingDrone={ctx.state.settings.noMappingDrone}
      role={roleAtLeast(membership.role, "admin") ? "admin" : "member"}
      storedPricePerHa={job.copies.pricePerHa}
      dronesRemoved={picked.some((x) => !knownIds.has(x))}
      registry={registry}
      scenarios={parseScenarioDoc(job.scenarios)}
    >
      <JobShell pendingAcceptance={pendingAcceptance}>{children}</JobShell>
    </JobWorkspace>
  );
}
