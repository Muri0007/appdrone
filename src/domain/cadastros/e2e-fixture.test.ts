import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { exampleSettings } from "@/domain/calc/examples";
import { defaultSettings } from "./defaults";
import {
  batteryToRow,
  droneToRow,
  exampleBattery,
  exampleDrone,
  exampleGenerator,
  exampleMapping,
  examplePpe,
  exampleSupport,
  exampleVehicle,
  generatorToRow,
  mappingToRow,
  ppeToRow,
  supportToRow,
  vehicleToRow,
} from "./equipment-rows";

/**
 * Cadastros de exemplo da planilha, já em linhas do banco, para os testes E2E montarem uma empresa pronta sem passar
 * pelas telas (e2e/helpers.ts → seedCadastros). O arquivo é gerado a partir dos mesmos mapeadores do app; este teste
 * avisa se ele ficar para trás. Para regravar: `UPDATE_FIXTURE=1 pnpm exec vitest run src/domain/cadastros/e2e-fixture`.
 */
const FILE = "e2e/fixtures/cadastros-exemplo.json";

const fixture = {
  settings: defaultSettings,
  drone: droneToRow(exampleDrone()),
  battery: batteryToRow(exampleBattery()),
  generator: generatorToRow(exampleGenerator()),
  vehicle: vehicleToRow(exampleVehicle()),
  mapping: mappingToRow(exampleMapping()),
  ppe: examplePpe().map(ppeToRow),
  support: exampleSupport().map(supportToRow),
};

describe("cadastros de exemplo para os testes E2E", () => {
  it("o arquivo bate com o que os mapeadores geram hoje", () => {
    if (process.env.UPDATE_FIXTURE === "1") {
      if (!existsSync("e2e/fixtures")) mkdirSync("e2e/fixtures", { recursive: true });
      writeFileSync(FILE, `${JSON.stringify(fixture, null, 2)}\n`);
    }
    expect(JSON.parse(readFileSync(FILE, "utf8"))).toEqual(JSON.parse(JSON.stringify(fixture)));
  });

  it("os parâmetros de exemplo são os da planilha", () => {
    expect(fixture.settings.vehicleFuelPrice).toBe(exampleSettings.vehicleFuelPrice);
  });
});
