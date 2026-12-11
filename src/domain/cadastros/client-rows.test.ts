import { describe, expect, it } from "vitest";
import { clientFormSchema, propertyFormSchema } from "./clients";
import {
  clientToInput,
  clientToRow,
  escapeLike,
  geoLink,
  normalizeSearch,
  propertyToInput,
  propertyToRow,
  type ClientRow,
  type PropertyRow,
} from "./client-rows";

const client: ClientRow = {
  id: "c1",
  name: "João Pereira",
  tax_id: "52998224725",
  phone: "(66) 99999-0000",
  email: null,
  city: "Sorriso",
  state: "MT",
  notes: null,
  updated_at: "2026-12-11T10:00:00Z",
};
const property: PropertyRow = {
  id: "p1",
  client_id: "c1",
  name: "Fazenda Boa Vista",
  city: "Sorriso",
  state: "MT",
  area_ha: 1200,
  latitude: -12.54321,
  longitude: -55.72111,
  notes: null,
  updated_at: "2026-12-11T10:00:00Z",
};

describe("cliente: linha ↔ formulário", () => {
  it("volta igual depois de passar pelo formulário e pelo banco", () => {
    const parsed = clientFormSchema.parse(clientToInput(client));
    const row = clientToRow(parsed);
    expect(row).toEqual({
      name: "João Pereira",
      tax_id: "52998224725",
      phone: "(66) 99999-0000",
      email: null,
      city: "Sorriso",
      state: "MT",
      notes: null,
    });
  });
  it("mostra o CPF formatado e campo vazio como texto vazio", () => {
    const input = clientToInput(client);
    expect(input.taxId).toBe("529.982.247-25");
    expect(input.email).toBe("");
    expect(input.notes).toBe("");
  });
});

describe("propriedade: linha ↔ formulário", () => {
  it("guarda área e coordenadas como números", () => {
    const parsed = propertyFormSchema.parse(propertyToInput(property));
    const row = propertyToRow(parsed);
    expect(row.area_ha).toBe(1200);
    expect(row.latitude).toBe(-12.54321);
    expect(row.longitude).toBe(-55.72111);
    expect(row.notes).toBeNull();
  });
});

describe("busca", () => {
  it("ignora acento, maiúscula e espaços repetidos", () => {
    expect(normalizeSearch("  JOÃO   Pereira ")).toBe("joao pereira");
    expect(normalizeSearch("Lucas do Rio Verde")).toBe("lucas do rio verde");
    expect(normalizeSearch("AÇAÍ")).toBe("acai");
  });
  it("o que a pessoa digita nunca vira curinga", () => {
    expect(escapeLike("100%_a\\b")).toBe("100\\%\\_a\\\\b");
  });
});

describe("geoLink", () => {
  it("monta o link geo: com ponto e nome", () => {
    expect(geoLink(-12.5, -55.7)).toBe("geo:-12.5,-55.7");
    expect(geoLink(-12.5, -55.7, "Fazenda Boa Vista")).toBe(
      "geo:-12.5,-55.7?q=-12.5,-55.7(Fazenda%20Boa%20Vista)",
    );
  });
});
