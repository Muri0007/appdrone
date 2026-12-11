import { zodResolver } from "@hookform/resolvers/zod";
import { describe, expect, it } from "vitest";
import messages from "../../messages/pt-BR.json";
import { logoProblem, sniffLogoType } from "./logo";
import {
  companyStepSchema,
  onboardingSchema,
  onboardingWithTermsSchema,
  ONBOARDING_ERROR_CODES,
  UFS,
} from "./onboarding";

describe("onboarding", () => {
  it("27 UFs", () => expect(UFS).toHaveLength(27));
  it("empresa: nome obrigatório; CNPJ/CPF opcional mas, se vier, válido", () => {
    expect(companyStepSchema.safeParse({ name: "Pulveriza MT" }).success).toBe(true);
    expect(companyStepSchema.parse({ name: " Pulveriza ", taxId: "12.ABC.345/01DE-35" })).toEqual({
      name: "Pulveriza",
      taxId: "12ABC34501DE35",
    });
    expect(companyStepSchema.safeParse({ name: "P" }).success).toBe(false);
    expect(companyStepSchema.safeParse({ name: "Pulveriza", taxId: "123" }).success).toBe(false);
  });
  it("tudo junto: UF válida e pelo menos um serviço", () => {
    const ok = { name: "Pulveriza MT", taxId: "", state: "MT", services: ["spraying"] };
    expect(onboardingSchema.safeParse(ok).success).toBe(true);
    expect(onboardingSchema.safeParse({ ...ok, state: "XX" }).success).toBe(false);
    expect(onboardingSchema.safeParse({ ...ok, services: [] }).success).toBe(false);
    expect(onboardingSchema.safeParse({ ...ok, services: ["fishing"] }).success).toBe(false);
  });
  it("quem entrou pelo Google precisa marcar o aceite dos termos", () => {
    const ok = { name: "Pulveriza MT", state: "MT", services: ["mapping"] };
    const r = onboardingWithTermsSchema.safeParse({ ...ok, acceptTerms: false });
    expect(r.success).toBe(false);
    expect(r.error?.issues[0]?.message).toBe("termsRequired");
    expect(onboardingWithTermsSchema.safeParse({ ...ok, acceptTerms: "on" }).success).toBe(true);
  });
  it("no formulário (React Hook Form) o erro do aceite também é o código do catálogo", async () => {
    const r = await zodResolver(onboardingWithTermsSchema)(
      {
        name: "Pulveriza MT",
        taxId: "",
        state: "MT",
        services: ["spraying"],
        acceptTerms: false as never,
      },
      undefined,
      { fields: {}, shouldUseNativeValidation: false },
    );
    expect(r.errors.acceptTerms?.message).toBe("termsRequired");
  });
  it("todo código de erro tem texto", () => {
    for (const c of ONBOARDING_ERROR_CODES) {
      expect(
        messages.onboarding.errors[c as keyof typeof messages.onboarding.errors],
        c,
      ).toBeTruthy();
    }
  });
});

describe("logotipo", () => {
  const png = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0]);
  const jpg = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0, 0]);
  const webp = new Uint8Array([
    ...new TextEncoder().encode("RIFF"),
    0,
    0,
    0,
    0,
    ...new TextEncoder().encode("WEBP"),
  ]);
  const svg = new TextEncoder().encode(
    '<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>',
  );
  it("reconhece PNG, JPG e WebP pelos bytes", () => {
    expect(sniffLogoType(png)).toBe("image/png");
    expect(sniffLogoType(jpg)).toBe("image/jpeg");
    expect(sniffLogoType(webp)).toBe("image/webp");
  });
  it("recusa SVG, arquivo vazio e acima de 2 MB", () => {
    expect(logoProblem(svg)).toBe("logoType");
    expect(logoProblem(new Uint8Array())).toBe("logoType");
    const big = new Uint8Array(2 * 1024 * 1024 + 1);
    big.set(png);
    expect(logoProblem(big)).toBe("logoSize");
  });
});
