import { SingleEditor } from "@/components/cadastros/equipment-forms";
import { exampleVehicle, VEHICLE_EXAMPLE_KEYS } from "@/domain/cadastros/equipment-rows";
import { roleAtLeast } from "@/domain/roles";
import { requireMember } from "@/server/auth/organization";
import { loadEquipment } from "@/server/cadastros/equipment";

export default async function Page() {
  const { membership } = await requireMember();
  const state = await loadEquipment(membership.orgId);
  const canEdit = roleAtLeast(membership.role, "admin");
  const record = state.vehicle;
  return (
    <SingleEditor
      kind="vehicle"
      record={record ? { id: record.id, updatedAt: record.updatedAt } : null}
      initial={record?.values ?? exampleVehicle()}
      flags={record?.flags ?? [...VEHICLE_EXAMPLE_KEYS]}
      settings={state.settings.settings}
      canEdit={canEdit}
    />
  );
}
