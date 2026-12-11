import { getTranslations } from "next-intl/server";
import Link from "next/link";
import { notFound } from "next/navigation";
import { DroneEditor } from "@/components/cadastros/equipment-forms";
import { exampleBattery } from "@/domain/cadastros/equipment-rows";
import { roleAtLeast } from "@/domain/roles";
import { requireMember } from "@/server/auth/organization";
import { loadEquipment } from "@/server/cadastros/equipment";

export default async function DronePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const t = await getTranslations("cadastros.equipment.drone");
  const { membership } = await requireMember();
  const state = await loadEquipment(membership.orgId);
  const drone = state.drones.find((d) => d.id === id);
  if (!drone) notFound();
  return (
    <>
      <Link
        href="/mais/equipamentos/drones"
        className="inline-flex min-h-touch items-center font-bold text-brand-700 underline underline-offset-4 hover:text-brand-900"
      >
        {t("back")}
      </Link>
      <h2 className="mt-2 text-2xl">{drone.values.name}</h2>
      <DroneEditor
        drone={drone}
        presetKey={drone.presetKey}
        kit={drone.kit?.values ?? exampleBattery()}
        settings={state.settings.settings}
        canEdit={roleAtLeast(membership.role, "admin")}
      />
    </>
  );
}
