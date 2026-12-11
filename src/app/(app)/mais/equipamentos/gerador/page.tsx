import { OptOutBar, SingleEditor } from "@/components/cadastros/equipment-forms";
import { exampleGenerator, GENERATOR_EXAMPLE_KEYS } from "@/domain/cadastros/equipment-rows";
import { roleAtLeast } from "@/domain/roles";
import { requireMember } from "@/server/auth/organization";
import { loadEquipment } from "@/server/cadastros/equipment";

export default async function Page() {
  const { membership } = await requireMember();
  const state = await loadEquipment(membership.orgId);
  const canEdit = roleAtLeast(membership.role, "admin");
  const record = state.generator;
  const optedOut = state.settings.noGenerator;
  return (
    <>
      {optedOut ? null : (
        <SingleEditor
          kind="generator"
          record={record ? { id: record.id, updatedAt: record.updatedAt } : null}
          initial={record?.values ?? exampleGenerator()}
          flags={record?.flags ?? [...GENERATOR_EXAMPLE_KEYS]}
          settings={state.settings.settings}
          canEdit={canEdit}
        />
      )}
      <OptOutBar kind="generator" optedOut={optedOut} canEdit={canEdit} />
    </>
  );
}
