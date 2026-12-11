import { getTranslations } from "next-intl/server";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BatteryEditor } from "@/components/cadastros/equipment-forms";
import { BATTERY_EXAMPLE_KEYS, exampleBattery } from "@/domain/cadastros/equipment-rows";
import { roleAtLeast } from "@/domain/roles";
import { requireMember } from "@/server/auth/organization";
import { loadEquipment } from "@/server/cadastros/equipment";

export default async function BatteryKitPage({ params }: { params: Promise<{ droneId: string }> }) {
  const { droneId } = await params;
  const t = await getTranslations("cadastros.equipment.batteries");
  const { membership } = await requireMember();
  const state = await loadEquipment(membership.orgId);
  const drone = state.drones.find((d) => d.id === droneId);
  if (!drone) notFound();
  const kit = drone.kit;
  return (
    <>
      <Link
        href="/mais/equipamentos/baterias"
        className="inline-flex min-h-touch items-center font-bold text-brand-700 underline underline-offset-4 hover:text-brand-900"
      >
        {t("back")}
      </Link>
      <h2 className="mt-2 text-2xl">{t("kitFor", { drone: drone.values.name })}</h2>
      <BatteryEditor
        droneId={drone.id}
        drone={drone.values}
        kit={kit ? { id: kit.id, updatedAt: kit.updatedAt } : null}
        initial={kit?.values ?? exampleBattery()}
        flags={kit?.flags ?? [...BATTERY_EXAMPLE_KEYS]}
        settings={state.settings.settings}
        canEdit={roleAtLeast(membership.role, "admin")}
      />
    </>
  );
}
