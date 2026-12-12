import { PurchasesForm } from "@/components/servicos/purchases-form";
import { requireMember } from "@/server/auth/organization";
import { loadTemplates } from "@/server/jobs/templates";

export default async function PurchasesPage() {
  const { membership } = await requireMember();
  const templates = await loadTemplates(membership.orgId);
  return <PurchasesForm templates={templates} />;
}
