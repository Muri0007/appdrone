// @vitest-environment node
/**
 * Monta em português a explicação de todos os custos do caso padrão (T3.10), para revisão. O texto vem do catálogo
 * (`calcExplain`, `calcUnits`); a tela da F5 fará o mesmo com o next-intl.
 */
import { describe, expect, it } from "vitest";
import messages from "../../../messages/pt-BR.json";
import { computeJob } from "@/engine";
import {
  type CostExplanation,
  EXPLAIN_OFF,
  EXPLAIN_TERMS,
  EXPLAIN_UNITS,
  type ExplainFactor,
  explainCosts,
} from "@/engine/explain";
import { AFTER_ITEMS, BEFORE_ITEMS, COST_DRIVERS, DURING_ITEMS } from "@/engine/stages";
import type { Equipment, JobInput } from "@/engine/types";
import { sheetEquipment, sheetJob, sheetSettings } from "@/engine/__fixtures__/spreadsheet";

const ex = messages.calcExplain;
const units = messages.calcUnits as Record<string, string>;
const brl = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
const num = new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 2 });
/** Fatores com até 4 casas, para a conta fechar na mão; resultados com 2. */
const factorNum = new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 4 });
const factorBrl = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
  maximumFractionDigits: 4,
});
/** Só para a revisão: a tela da F5 usa plural do ICU. */
const SINGULAR: Record<string, string> = {
  pessoas: "pessoa",
  dias: "dia",
  viagens: "viagem",
  ciclos: "ciclo",
};

function factorText(x: ExplainFactor): string {
  const term = ex.terms[x.term];
  // Compra lançada em reais ("1 × R$ 30,00"): a quantidade fica sem unidade.
  if (x.unit === "multiplier" || (x.unit === "typed" && x.typedUnit === "R$"))
    return `${factorNum.format(x.value)} (${term})`;
  if (x.unit === "brlPerTyped" && x.typedUnit === "R$")
    return `${factorBrl.format(x.value)} (${term})`;
  let unit = units[x.unit]!.replace("{unit}", x.typedUnit ?? "");
  if (x.value === 1) unit = SINGULAR[unit] ?? unit;
  // Unidades em reais: "R$ 100,00/pessoa/noite".
  const value = unit.startsWith("R$")
    ? `${factorBrl.format(x.value)}${unit.slice(2)}`
    : `${factorNum.format(x.value)} ${unit}`;
  return `${value} (${term})`;
}

function explanationText(e: CostExplanation, job: JobInput, equipment: Equipment): string {
  const items = ex.items[e.stage] as Record<string, string>;
  const head = `${items[e.item]}: ${brl.format(e.total)}`;
  if (e.off) return `${head} (desligado: ${ex.off[e.off]})`;
  const parts = e.parts.map((p) => {
    let ref = "";
    if (p.ref?.kind === "drone")
      ref = `${ex.refs.drone.replace("{n}", String(p.ref.index + 1))} (${equipment.sprayDrones[p.ref.index]!.name}), `;
    if (p.ref?.kind === "product")
      ref = `${ex.refs.product} ${job.before.products[p.ref.index]!.name}, `;
    if (p.ref?.kind === "purchase")
      ref = `${ex.refs.purchase} ${job.purchases[p.ref.index]!.name}, `;
    const divisor = p.divisor === 1 ? "" : ` ${ex.divisor.replace("{n}", num.format(p.divisor))}`;
    return `  - ${ref}${ex.drivers[p.driver]}: ${p.factors.map(factorText).join(" × ")}${divisor} = ${brl.format(p.value)}`;
  });
  return [head, ...parts].join("\n");
}

describe("explicação dos custos em português", () => {
  it("o catálogo tem texto para toda linha, termo, unidade, direcionador e motivo", () => {
    for (const item of BEFORE_ITEMS) expect(ex.items.before[item], item).toBeTruthy();
    for (const item of DURING_ITEMS) expect(ex.items.during[item], item).toBeTruthy();
    for (const item of AFTER_ITEMS) expect(ex.items.after[item], item).toBeTruthy();
    for (const term of EXPLAIN_TERMS) expect(ex.terms[term], term).toBeTruthy();
    for (const unit of EXPLAIN_UNITS)
      if (unit !== "multiplier") expect(units[unit], unit).toBeTruthy();
    for (const driver of COST_DRIVERS) expect(ex.drivers[driver], driver).toBeTruthy();
    for (const off of EXPLAIN_OFF) expect(ex.off[off], off).toBeTruthy();
    expect(Object.keys(ex.terms).sort()).toEqual([...EXPLAIN_TERMS].sort());
  });

  it("texto de todos os custos do caso padrão (para revisão)", async () => {
    const job = sheetJob();
    const settings = sheetSettings();
    const equipment = sheetEquipment();
    const result = computeJob({ job }, settings, equipment);
    const lines = explainCosts(job, settings, equipment, result);
    const stages = { before: "1 – ANTES", during: "2 – DURANTE", after: "3 – APÓS" } as const;
    const text = (["before", "during", "after"] as const)
      .map((stage) =>
        [
          `## Etapa ${stages[stage]}: ${brl.format(result.stages[stage].total)}`,
          ...lines.filter((l) => l.stage === stage).map((l) => explanationText(l, job, equipment)),
        ].join("\n\n"),
      )
      .join("\n\n");
    const header = `# Por que este valor? Custos do caso padrão da planilha\n\nCusto direto: ${brl.format(result.pricing.directCost)}\n\n`;
    await expect(header + text + "\n").toMatchFileSnapshot(
      "./__snapshots__/explicacao-caso-padrao.md",
    );
  });
});
