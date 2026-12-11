import { OptOutBar, SingleEditor } from "@/components/cadastros/equipment-forms";
import { exampleMapping, MAPPING_EXAMPLE_KEYS } from "@/domain/cadastros/equipment-rows";
import { roleAtLeast } from "@/domain/roles";
import { requireMember } from "@/server/auth/organization";
import { loadEquipment } from "@/server/cadastros/equipment";

export default async function Page() {
  const { membership } = await requireMember();
  const state = await loadEquipment(membership.orgId);
  const canEdit = roleAtLeast(membership.role, "admin");
  const record = state.mapping;
  const optedOut = state.settings.noMappingDrone;
  return (
    <>
      {optedOut ? null : (
        <SingleEditor
          kind="mapping"
          record={record ? { id: record.id, updatedAt: record.updatedAt } : null}
          initial={record?.values ?? exampleMapping()}
          flags={record?.flags ?? [...MAPPING_EXAMPLE_KEYS]}
          settings={state.settings.settings}
          canEdit={canEdit}
        />
      )}
      <OptOutBar kind="mapping" optedOut={optedOut} canEdit={canEdit} />
    </>
  );
}
