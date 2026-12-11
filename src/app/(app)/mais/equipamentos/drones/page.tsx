import { getTranslations } from "next-intl/server";
import { AddDrone } from "@/components/cadastros/add-drone";
import { Badge } from "@/components/ui/badge";
import { List, ListRow } from "@/components/ui/list";
import { EmptyState } from "@/components/ui/states";
import { MAX_SPRAY_DRONES } from "@/domain/cadastros/equipment";
import { roleAtLeast } from "@/domain/roles";
import { formatMoney, formatNumber } from "@/lib/format";
import { requireMember } from "@/server/auth/organization";
import { costsOf, loadEquipment } from "@/server/cadastros/equipment";

export default async function DronesPage() {
  const t = await getTranslations("cadastros.equipment.drones");
  const { membership } = await requireMember();
  const state = await loadEquipment(membership.orgId);
  const canEdit = roleAtLeast(membership.role, "admin");

  if (state.drones.length === 0) {
    return (
      <EmptyState
        className="border-t-0 pt-2"
        title={t("emptyTitle")}
        description={t("emptyBody")}
        action={canEdit ? <AddDrone label={t("add")} primary /> : undefined}
      />
    );
  }

  const costs = costsOf(state);
  const full = state.drones.length >= MAX_SPRAY_DRONES;
  return (
    <>
      <List aria-label={t("listLabel")}>
        {state.drones.map((drone, i) => {
          const examples = drone.flags.length + (drone.kit?.flags.length ?? 0);
          return (
            <ListRow
              key={drone.id}
              href={`/mais/equipamentos/drones/${drone.id}`}
              title={drone.values.name}
              detail={
                <span className="flex flex-col items-start gap-1">
                  <span>
                    {t("detail", {
                      tank: formatNumber(drone.values.tankL),
                      swath: formatNumber(drone.values.swathM),
                    })}
                  </span>
                  {examples > 0 ? (
                    <Badge role="confirm">{t("examples", { count: examples })}</Badge>
                  ) : (
                    <Badge role="ok">{t("reviewed")}</Badge>
                  )}
                </span>
              }
              trailing={
                <>
                  <span className="font-display text-xl font-bold text-brand-900 tabular">
                    {formatMoney(costs.sprayDrones[i].costPerFlightHour)}
                  </span>
                  <span className="block text-sm text-ink">{t("perHour")}</span>
                </>
              }
            />
          );
        })}
      </List>
      {canEdit ? (
        <div className="mt-4 flex flex-col items-start gap-2">
          {full ? (
            <p className="text-ink">{t("limit", { max: MAX_SPRAY_DRONES })}</p>
          ) : (
            <>
              <AddDrone label={t("addAnother")} />
              <p className="text-sm text-ink">{t("canHave", { max: MAX_SPRAY_DRONES })}</p>
            </>
          )}
        </div>
      ) : null}
    </>
  );
}
