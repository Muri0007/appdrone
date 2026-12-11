import { ItemList } from "@/components/cadastros/item-list";
import { roleAtLeast } from "@/domain/roles";
import { requireMember } from "@/server/auth/organization";
import { costsOf, loadEquipment } from "@/server/cadastros/equipment";

export default async function PpePage() {
  const { membership } = await requireMember();
  const state = await loadEquipment(membership.orgId);
  const costs = costsOf(state);
  return (
    <ItemList
      kind="ppe"
      items={state.ppe.map((p, i) => ({ ...p, cost: costs.ppeCostPerPersonDay[i] }))}
      total={costs.ppeDailyCostPerPerson}
      canEdit={roleAtLeast(membership.role, "admin")}
      max={40}
    />
  );
}
