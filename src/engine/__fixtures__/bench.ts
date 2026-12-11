/**
 * Casos da medição de tempo do motor (T3.11): `src/engine/performance.test.ts` (Node, no CI) e
 * `scripts/bench-engine.run.ts` (Node e Edge, `pnpm bench:engine`). Só para testes.
 */
import type { JobCalculationInput } from "@/engine";
import type { CompanySettings, Equipment } from "@/engine/types";
import { goldenCases, inputOf } from "@/engine/__fixtures__/golden";
import {
  closingFromCells,
  equipmentFromCells,
  jobFromCells,
  scenariosFromCells,
  settingsFromCells,
} from "@/engine/__fixtures__/from-cells";

export interface BenchCase {
  id: string;
  description: string;
  input: JobCalculationInput;
  settings: CompanySettings;
  equipment: Equipment;
}

/**
 * Tamanho máximo das listas que o formulário aceita (src/domain/calc/schemas.ts). O motor não importa o domínio;
 * `src/domain/calc/arbitraries.test.ts` confere que estes casos passam nos schemas.
 */
export const LIST_LIMITS = {
  products: 20,
  purchases: 100,
  fieldLog: 366,
  applications: 500,
  extras: 500,
  ppe: 40,
  supportEquipment: 40,
  monthlyFixedCosts: 30,
};

/** Repete os itens da lista até `size`. */
const fill = <T>(items: T[], size: number): T[] =>
  items.length === 0 ? [] : Array.from({ length: size }, (_, i) => items[i % items.length]!);

function fromGolden(id: string) {
  const c = goldenCases.find((x) => x.id === id);
  if (!c) throw new Error(`caso de ouro não encontrado: ${id}`);
  const get = inputOf(c);
  return {
    input: {
      job: jobFromCells(get),
      scenarios: scenariosFromCells(get),
      closing: closingFromCells(get),
    },
    settings: settingsFromCells(get),
    equipment: equipmentFromCells(get),
  };
}

function standard(): BenchCase {
  return {
    id: "padrao",
    description: "Caso padrão da planilha, com cenários e fechamento",
    ...fromGolden("padrao"),
  };
}

/** O pior caso que o app aceita: 3 drones no serviço e todas as listas cheias. */
function maximum(): BenchCase {
  const base = fromGolden("fechamento-07-tudo-junto-lucro");
  const first = base.equipment.sprayDrones[0]!;
  const sprayDrones = [1, 2, 3].map((n) => ({ ...first, id: String(n), name: `Drone ${n}` }));
  const { job, closing } = base.input;
  return {
    id: "maximo",
    description: "3 drones no serviço e todas as listas no limite do formulário",
    settings: {
      ...base.settings,
      monthlyFixedCosts: fill(base.settings.monthlyFixedCosts, LIST_LIMITS.monthlyFixedCosts),
    },
    equipment: {
      ...base.equipment,
      sprayDrones,
      ppe: fill(base.equipment.ppe, LIST_LIMITS.ppe),
      supportEquipment: fill(base.equipment.supportEquipment, LIST_LIMITS.supportEquipment),
    },
    input: {
      scenarios: base.input.scenarios,
      job: {
        ...job,
        before: { ...job.before, products: fill(job.before.products, LIST_LIMITS.products) },
        during: { ...job.during, dronesInUse: sprayDrones.map((d) => d.id) },
        purchases: fill(job.purchases, LIST_LIMITS.purchases),
      },
      closing: {
        ...closing!,
        fieldLog: fill(closing!.fieldLog, LIST_LIMITS.fieldLog),
        applications: fill(closing!.applications, LIST_LIMITS.applications),
        extras: fill(closing!.extras, LIST_LIMITS.extras),
      },
    },
  };
}

export const benchCases = (): BenchCase[] => [standard(), maximum()];
