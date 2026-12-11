import { getTranslations } from "next-intl/server";
import { List, ListRow } from "@/components/ui/list";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/states";
import { formatMoney } from "@/lib/format";
import { requireMember } from "@/server/auth/organization";
import { costsOf, loadEquipment } from "@/server/cadastros/equipment";
import Link from "next/link";

export default async function BatteriesPage() {
  const t = await getTranslations("cadastros.equipment.batteries");
  const { membership } = await requireMember();
  const state = await loadEquipment(membership.orgId);
  if (state.drones.length === 0) {
    return (
      <EmptyState
        className="border-t-0 pt-2"
        title={t("emptyTitle")}
        description={t("emptyBody")}
        action={
          <Button asChild variant="primary">
            <Link href="/mais/equipamentos/drones">{t("toDrones")}</Link>
          </Button>
        }
      />
    );
  }
  const costs = costsOf(state);
  return (
    <List aria-label={t("listLabel")}>
      {state.drones.map((drone, i) => (
        <ListRow
          key={drone.id}
          href={`/mais/equipamentos/baterias/${drone.id}`}
          title={t("kitFor", { drone: drone.values.name })}
          detail={t("detail", { count: drone.kit?.values.count ?? 0 })}
          trailing={
            <>
              <span className="font-display text-xl font-bold text-brand-900 tabular">
                {formatMoney(costs.sprayDrones[i].batteryCostPerCycle)}
              </span>
              <span className="block text-sm text-ink">{t("perCycle")}</span>
            </>
          }
        />
      ))}
    </List>
  );
}
