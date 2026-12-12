/**
 * Checklist de configuração do Início (F4 T4.6). Lista de status, não sequência: cada passo diz o que falta e leva ao
 * lugar certo. Um passo só fica pronto quando não sobra nenhum valor de exemplo. Sem cálculo: só contar marcas.
 */
import {
  BATTERY_EXAMPLE_KEYS,
  GENERATOR_EXAMPLE_KEYS,
  VEHICLE_EXAMPLE_KEYS,
} from "./equipment-rows";

export type StepId = "settings" | "drones" | "generatorVehicle" | "ppeSupport" | "mapping";
export type StepStatus =
  /** Nada cadastrado ainda. */
  | { kind: "missing" }
  /** Cadastrado, mas ainda com valores de exemplo. */
  | { kind: "examples"; count: number }
  /** Sem nenhum valor de exemplo. */
  | { kind: "done" }
  /** A empresa marcou "Não tenho" (conta como pronto). */
  | { kind: "optedOut" };
export type Step = { id: StepId; status: StepStatus; href: string };

/** Quantas marcas de exemplo cada cadastro tem (só o tamanho da lista importa aqui). */
type Marks = { flags: number };
export type ChecklistInput = {
  /** Valores de exemplo que sobram nos Parâmetros (sem linha salva = todos). */
  settingsExamples: number;
  drones: { flags: number; kit: Marks | null }[];
  generator: Marks | null;
  noGenerator: boolean;
  vehicle: Marks | null;
  mapping: Marks | null;
  noMappingDrone: boolean;
  /** A empresa faz mapeamento (só então o passo aparece). */
  doesMapping: boolean;
  ppe: Marks[];
  support: Marks[];
};

export const HREF = {
  settings: "/mais/parametros",
  drones: "/mais/equipamentos/drones",
  generator: "/mais/equipamentos/gerador",
  vehicle: "/mais/equipamentos/veiculo",
  ppe: "/mais/equipamentos/epis",
  support: "/mais/equipamentos/apoio",
  mapping: "/mais/equipamentos/mapeamento",
} as const;

const examples = (count: number): StepStatus =>
  count > 0 ? { kind: "examples", count } : { kind: "done" };

export function buildChecklist(input: ChecklistInput): Step[] {
  const steps: Step[] = [];

  steps.push({
    id: "settings",
    status: examples(input.settingsExamples),
    href: HREF.settings,
  });

  // Drones e baterias: sem drone = nada cadastrado; o kit que ainda não foi gravado mostra os exemplos.
  const droneExamples = input.drones.reduce(
    (sum, d) => sum + d.flags + (d.kit ? d.kit.flags : BATTERY_EXAMPLE_KEYS.length),
    0,
  );
  steps.push({
    id: "drones",
    status: input.drones.length === 0 ? { kind: "missing" } : examples(droneExamples),
    href: HREF.drones,
  });

  // Gerador e veículo: o veículo é obrigatório; o gerador pode ser "Não tenho".
  const generatorPending =
    !input.noGenerator && (input.generator === null || input.generator.flags > 0);
  const generatorExamples = input.noGenerator
    ? 0
    : input.generator
      ? input.generator.flags
      : GENERATOR_EXAMPLE_KEYS.length;
  const vehicleExamples = input.vehicle ? input.vehicle.flags : VEHICLE_EXAMPLE_KEYS.length;
  const nothingSaved = input.vehicle === null && input.generator === null && !input.noGenerator;
  steps.push({
    id: "generatorVehicle",
    status: nothingSaved ? { kind: "missing" } : examples(generatorExamples + vehicleExamples),
    href: generatorPending ? HREF.generator : HREF.vehicle,
  });

  // EPIs e apoio: pelo menos um EPI; o apoio pode ficar vazio (nem toda empresa tem reboque ou tanque de apoio).
  const ppeExamples = input.ppe.reduce((sum, p) => sum + p.flags, 0);
  const supportExamples = input.support.reduce((sum, s) => sum + s.flags, 0);
  steps.push({
    id: "ppeSupport",
    status: input.ppe.length === 0 ? { kind: "missing" } : examples(ppeExamples + supportExamples),
    href: input.ppe.length === 0 || ppeExamples > 0 ? HREF.ppe : HREF.support,
  });

  if (input.doesMapping) {
    steps.push({
      id: "mapping",
      status: input.noMappingDrone
        ? { kind: "optedOut" }
        : input.mapping === null
          ? { kind: "missing" }
          : examples(input.mapping.flags),
      href: HREF.mapping,
    });
  }
  return steps;
}

export const isStepDone = (s: Step): boolean =>
  s.status.kind === "done" || s.status.kind === "optedOut";

export const pendingSteps = (steps: readonly Step[]): number =>
  steps.filter((s) => !isStepDone(s)).length;

/** Valores de exemplo que ainda sobram em um passo (`missing` não conta: ainda não há o que revisar). */
export const stepExamples = (s: Step): number =>
  s.status.kind === "examples" ? s.status.count : 0;
