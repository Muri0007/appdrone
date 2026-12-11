import { ItemList } from "@/components/cadastros/item-list";
import { roleAtLeast } from "@/domain/roles";
import { requireMember } from "@/server/auth/organization";
import { costsOf, loadEquipment } from "@/server/cadastros/equipment";

export default async function SupportPage() {
  const { membership } = await requireMember();
  const state = await loadEquipment(membership.orgId);
  const costs = costsOf(state);
  return (
    <ItemList
      kind="support"
      items={state.support.map((s, i) => ({ ...s, cost: costs.supportCostPerFieldDay[i] }))}
      total={costs.supportDailyCost}
      canEdit={roleAtLeast(membership.role, "admin")}
      max={40}
    />
  );
}
