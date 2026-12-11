import { describe, expect, it } from "vitest";
import {
  buildChecklist,
  isStepDone,
  pendingSteps,
  stepExamples,
  type ChecklistInput,
  type StepId,
} from "./checklist";

const empty: ChecklistInput = {
  settingsExamples: 16,
  drones: [],
  generator: null,
  noGenerator: false,
  vehicle: null,
  mapping: null,
  noMappingDrone: false,
  doesMapping: false,
  ppe: [],
  support: [],
};
const clean: ChecklistInput = {
  settingsExamples: 0,
  drones: [{ flags: 0, kit: { flags: 0 } }],
  generator: { flags: 0 },
  noGenerator: false,
  vehicle: { flags: 0 },
  mapping: null,
  noMappingDrone: false,
  doesMapping: false,
  ppe: [{ flags: 0 }],
  support: [],
};
const status = (input: ChecklistInput, id: StepId) =>
  buildChecklist(input).find((s) => s.id === id)?.status;

describe("checklist de configuração", () => {
  it("empresa nova: nada cadastrado e os parâmetros ainda são exemplo → 4 passos pendentes", () => {
    const steps = buildChecklist(empty);
    expect(steps.map((s) => s.id)).toEqual([
      "settings",
      "drones",
      "generatorVehicle",
      "ppeSupport",
    ]);
    expect(status(empty, "settings")).toEqual({ kind: "examples", count: 16 });
    expect(status(empty, "drones")).toEqual({ kind: "missing" });
    expect(status(empty, "generatorVehicle")).toEqual({ kind: "missing" });
    expect(status(empty, "ppeSupport")).toEqual({ kind: "missing" });
    expect(pendingSteps(steps)).toBe(4);
  });

  it("tudo revisado: nenhum passo pendente", () => {
    expect(pendingSteps(buildChecklist(clean))).toBe(0);
  });

  it("só fica pronto sem nenhum valor de exemplo (um campo de exemplo basta para ficar pendente)", () => {
    const input: ChecklistInput = {
      ...clean,
      drones: [{ flags: 1, kit: { flags: 0 } }],
    };
    expect(status(input, "drones")).toEqual({ kind: "examples", count: 1 });
    expect(pendingSteps(buildChecklist(input))).toBe(1);
  });

  it("soma os exemplos do drone e do kit, de todos os drones", () => {
    const input: ChecklistInput = {
      ...clean,
      drones: [
        { flags: 2, kit: { flags: 1 } },
        { flags: 0, kit: { flags: 3 } },
      ],
    };
    expect(stepExamples(buildChecklist(input)[1])).toBe(6);
  });

  it("drone sem kit gravado ainda mostra os exemplos do kit", () => {
    const input: ChecklistInput = { ...clean, drones: [{ flags: 0, kit: null }] };
    expect(status(input, "drones")).toEqual({ kind: "examples", count: 1 }); // preço do kit
  });

  it('gerador "Não tenho" conta como pronto; o veículo ainda é obrigatório', () => {
    const noGen: ChecklistInput = { ...clean, generator: null, noGenerator: true };
    expect(status(noGen, "generatorVehicle")).toEqual({ kind: "done" });
    const noVehicle: ChecklistInput = { ...noGen, vehicle: null };
    expect(status(noVehicle, "generatorVehicle")).toEqual({
      kind: "examples",
      count: 2, // preço e manutenção por km do veículo
    });
    expect(buildChecklist(noVehicle)[2].href).toBe("/mais/equipamentos/veiculo");
  });

  it("gerador e veículo: leva primeiro ao que falta", () => {
    const input: ChecklistInput = { ...clean, generator: { flags: 2 } };
    expect(buildChecklist(input)[2].href).toBe("/mais/equipamentos/gerador");
    expect(status(input, "generatorVehicle")).toEqual({ kind: "examples", count: 2 });
  });

  it("EPIs: precisa de pelo menos um; o apoio pode ficar vazio", () => {
    expect(status({ ...clean, ppe: [] }, "ppeSupport")).toEqual({ kind: "missing" });
    expect(status({ ...clean, support: [] }, "ppeSupport")).toEqual({ kind: "done" });
    const input: ChecklistInput = { ...clean, ppe: [{ flags: 0 }], support: [{ flags: 2 }] };
    expect(status(input, "ppeSupport")).toEqual({ kind: "examples", count: 2 });
    expect(buildChecklist(input)[3].href).toBe("/mais/equipamentos/apoio");
  });

  it("drone de mapeamento só entra para quem faz mapeamento; 'Não tenho' conta como pronto", () => {
    expect(buildChecklist(clean).some((s) => s.id === "mapping")).toBe(false);
    const mapping: ChecklistInput = { ...clean, doesMapping: true };
    expect(status(mapping, "mapping")).toEqual({ kind: "missing" });
    expect(pendingSteps(buildChecklist(mapping))).toBe(1);
    const optedOut = { ...mapping, noMappingDrone: true };
    expect(status(optedOut, "mapping")).toEqual({ kind: "optedOut" });
    expect(isStepDone(buildChecklist(optedOut)[4])).toBe(true);
    expect(pendingSteps(buildChecklist(optedOut))).toBe(0);
  });

  it("cada passo leva ao lugar certo", () => {
    expect(buildChecklist({ ...empty, doesMapping: true }).map((s) => s.href)).toEqual([
      "/mais/parametros",
      "/mais/equipamentos/drones",
      "/mais/equipamentos/gerador",
      "/mais/equipamentos/epis",
      "/mais/equipamentos/mapeamento",
    ]);
  });
});
