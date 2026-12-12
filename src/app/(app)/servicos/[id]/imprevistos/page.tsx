import { ExtrasForm } from "@/components/servicos/extras-form";
import { requireMember } from "@/server/auth/organization";
import { loadExtras } from "@/server/jobs/extras";

export default async function ExtrasPage({ params }: PageProps<"/servicos/[id]/imprevistos">) {
  const { id } = await params;
  const { membership } = await requireMember();
  return <ExtrasForm extras={await loadExtras(membership.orgId, id)} />;
}
