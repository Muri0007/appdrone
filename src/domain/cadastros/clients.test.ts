// @vitest-environment node
import { describe, expect, it } from "vitest";
import { clientFormSchema, propertyFormSchema } from "./clients";

const codes = (r: { error?: { issues: { path: PropertyKey[]; message: string }[] } }) =>
  r.error?.issues.map((i) => [i.path.join("."), i.message]) ?? [];

describe("Cliente", () => {
  it("só o nome é obrigatório; o resto vazio vira null", () => {
    expect(clientFormSchema.parse({ name: "  João da Silva  " })).toEqual({
      name: "João da Silva",
      taxId: null,
      phone: null,
      email: null,
      city: null,
      state: null,
      notes: null,
    });
    expect(
      clientFormSchema.parse({
        name: "Maria",
        taxId: "",
        phone: "",
        email: "",
        city: "",
        state: "",
      }),
    ).toMatchObject({ taxId: null, phone: null, email: null, city: null, state: null });
  });

  it("nome curto, vazio ou longo", () => {
    expect(codes(clientFormSchema.safeParse({ name: "A" }))).toEqual([["name", "nameRequired"]]);
    expect(codes(clientFormSchema.safeParse({}))).toEqual([["name", "nameRequired"]]);
    expect(codes(clientFormSchema.safeParse({ name: "x".repeat(121) }))).toEqual([
      ["name", "nameTooLong"],
    ]);
  });

  it("CPF e CNPJ: aceita com máscara, guarda só os caracteres, recusa dígito errado", () => {
    expect(clientFormSchema.parse({ name: "Ana", taxId: "529.982.247-25" }).taxId).toBe(
      "52998224725",
    );
    expect(clientFormSchema.parse({ name: "Ana", taxId: "11.222.333/0001-81" }).taxId).toBe(
      "11222333000181",
    );
    expect(codes(clientFormSchema.safeParse({ name: "Ana", taxId: "529.982.247-26" }))).toEqual([
      ["taxId", "taxIdInvalid"],
    ]);
  });

  it("e-mail, telefone e estado", () => {
    expect(codes(clientFormSchema.safeParse({ name: "Ana", email: "ana@exemplo" }))).toEqual([
      ["email", "emailInvalid"],
    ]);
    expect(clientFormSchema.parse({ name: "Ana", email: " ana@exemplo.com " }).email).toBe(
      "ana@exemplo.com",
    );
    expect(codes(clientFormSchema.safeParse({ name: "Ana", phone: "123" }))).toEqual([
      ["phone", "phoneInvalid"],
    ]);
    expect(clientFormSchema.parse({ name: "Ana", phone: "(66) 99999-1234" }).phone).toBe(
      "(66) 99999-1234",
    );
    expect(codes(clientFormSchema.safeParse({ name: "Ana", state: "XX" }))).toEqual([
      ["state", "stateInvalid"],
    ]);
    expect(clientFormSchema.parse({ name: "Ana", state: "MT" }).state).toBe("MT");
  });

  it("observações têm limite", () => {
    expect(codes(clientFormSchema.safeParse({ name: "Ana", notes: "x".repeat(2001) }))).toEqual([
      ["notes", "textTooLong"],
    ]);
  });
});

describe("Propriedade", () => {
  it("só o nome é obrigatório", () => {
    expect(propertyFormSchema.parse({ name: "Fazenda Boa Vista" })).toEqual({
      name: "Fazenda Boa Vista",
      city: null,
      state: null,
      areaHa: null,
      latitude: null,
      longitude: null,
      notes: null,
    });
    expect(codes(propertyFormSchema.safeParse({ name: "" }))).toEqual([["name", "nameRequired"]]);
  });

  it("área maior que 0, ou em branco", () => {
    expect(codes(propertyFormSchema.safeParse({ name: "F", areaHa: 0 }))).toEqual([
      ["areaHa", "areaInvalid"],
    ]);
    expect(codes(propertyFormSchema.safeParse({ name: "F", areaHa: -3 }))).toEqual([
      ["areaHa", "areaInvalid"],
    ]);
    expect(propertyFormSchema.parse({ name: "F", areaHa: 1200 }).areaHa).toBe(1200);
  });

  it("coordenadas vêm em par e dentro dos limites", () => {
    expect(
      propertyFormSchema.parse({ name: "F", latitude: -12.54, longitude: -55.72 }),
    ).toMatchObject({
      latitude: -12.54,
      longitude: -55.72,
    });
    expect(codes(propertyFormSchema.safeParse({ name: "F", latitude: -12.5 }))).toEqual([
      ["longitude", "coordinatesPair"],
    ]);
    expect(codes(propertyFormSchema.safeParse({ name: "F", longitude: -55.7 }))).toEqual([
      ["latitude", "coordinatesPair"],
    ]);
    expect(codes(propertyFormSchema.safeParse({ name: "F", latitude: 91, longitude: 0 }))).toEqual([
      ["latitude", "latitudeInvalid"],
    ]);
    expect(
      codes(propertyFormSchema.safeParse({ name: "F", latitude: 0, longitude: -181 })),
    ).toEqual([["longitude", "longitudeInvalid"]]);
  });
});
