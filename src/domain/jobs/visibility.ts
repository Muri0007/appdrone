/**
 * Campos que só aparecem quando uma pergunta anterior é "Sim" (visita, mapeamento, produtos, monitoramento, volta diária).
 * Campo escondido que ficou vazio conta como 0 (não falta nada que a pessoa não consegue preencher).
 */
import type { JobDraft } from "./draft";

type Rule = (d: JobDraft) => boolean;

export const VISIBLE_WHEN: Record<string, Rule> = {
  "before.helperTravelDays": (d) => (d.before.helpers ?? 0) > 0 && d.before.returnsDaily === false,
  "before.visitHoursOnSite": (d) => d.before.technicalVisit === true,
  "before.visitPeople": (d) => d.before.technicalVisit === true,
  "before.mappingProcessingHoursPer100Ha": (d) => d.before.mapping === true,
  "before.mappingDeliveryHours": (d) => d.before.mapping === true,
  "before.mappingSoftwareLicense": (d) => d.before.mapping === true,
  "before.products": (d) => d.before.suppliesProducts === true,
  "after.monitoringAreaPct": (d) => d.after.monitoring === true,
  "after.monitoringProcessingHoursPer100Ha": (d) => d.after.monitoring === true,
  "after.monitoringDeliveryHours": (d) => d.after.monitoring === true,
  "after.monitoringSoftwareLicense": (d) => d.after.monitoring === true,
};

/** O campo aparece na tela com as respostas de agora? Sem regra = sempre. */
export const isVisible = (d: JobDraft, path: string) => VISIBLE_WHEN[path]?.(d) ?? true;

/** Campos escondidos e vazios viram 0 (listas de produtos escondidas ficam sem lacunas). */
export function fillHidden(d: JobDraft): JobDraft {
  let out: JobDraft | null = null;
  const edit = () => (out ??= structuredClone(d));
  // "Preço a praticar" em branco = automático (o sugerido, arredondado para cima), igual a 0.
  if (d.marketPricePerHa === null) edit().marketPricePerHa = 0;
  for (const path of Object.keys(VISIBLE_WHEN)) {
    if (isVisible(d, path)) continue;
    const [section, key] = path.split(".") as ["before" | "after", string];
    const bag = (out ?? d)[section] as unknown as Record<string, unknown>;
    if (key === "products") {
      const rows = bag.products as {
        name: string | null;
        dosePerHa: number | null;
        unit: string | null;
        unitPrice: number | null;
      }[];
      if (
        rows.some(
          (r) => r.name === null || r.dosePerHa === null || r.unit === null || r.unitPrice === null,
        )
      ) {
        edit().before.products = rows.map((r) => ({
          name: r.name ?? "",
          dosePerHa: r.dosePerHa ?? 0,
          unit: r.unit ?? "",
          unitPrice: r.unitPrice ?? 0,
        }));
      }
    } else if (bag[key] === null) {
      (edit()[section] as unknown as Record<string, unknown>)[key] = 0;
    }
  }
  return out ?? d;
}
