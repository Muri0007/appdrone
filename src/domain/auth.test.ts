import { zodResolver } from "@hookform/resolvers/zod";
import { describe, expect, it } from "vitest";
import messages from "../../messages/pt-BR.json";
import {
  AUTH_ERROR_CODES,
  codeSchema,
  emailSchema,
  fieldErrorsOf,
  newPasswordSchema,
  signInSchema,
  signUpSchema,
} from "./auth";

describe("schemas de entrada", () => {
  it("e-mail: tira espaços e põe em minúsculas", () => {
    expect(emailSchema.parse("  Maria@Exemplo.COM ")).toBe("maria@exemplo.com");
  });
  it("e-mail: vazio e incompleto têm mensagens diferentes", () => {
    const empty = signInSchema.safeParse({ email: " ", password: "x" });
    const partial = signInSchema.safeParse({ email: "maria@", password: "x" });
    expect(empty.success || fieldErrorsOf(empty.error).email).toBe("emailRequired");
    expect(partial.success || fieldErrorsOf(partial.error).email).toBe("emailInvalid");
  });
  it("cadastro: exige aceite dos termos (checkbox do formulário manda 'on')", () => {
    const base = { email: "ana@exemplo.com", password: "plantio de soja no cerrado" };
    expect(signUpSchema.safeParse({ ...base, acceptTerms: "on" }).success).toBe(true);
    expect(signUpSchema.safeParse({ ...base, acceptTerms: true }).success).toBe(true);
    const r = signUpSchema.safeParse(base);
    expect(r.success || fieldErrorsOf(r.error).acceptTerms).toBe("termsRequired");
  });
  it("cadastro: caixa desmarcada no formulário (React Hook Form manda false) mostra o texto do catálogo", async () => {
    const r = await zodResolver(signUpSchema)(
      {
        email: "ana@exemplo.com",
        password: "plantio de soja no cerrado",
        acceptTerms: false as never,
      },
      undefined,
      { fields: {}, shouldUseNativeValidation: false },
    );
    expect(r.errors.acceptTerms?.message).toBe("termsRequired");
  });
  it("cadastro: senha fraca aparece junto com os termos desmarcados (não só depois de marcar)", async () => {
    const r = await zodResolver(signUpSchema)(
      { email: "maria@exemplo.com", password: "123456", acceptTerms: false as never },
      undefined,
      { fields: {}, shouldUseNativeValidation: false },
    );
    expect(r.errors.acceptTerms?.message).toBe("termsRequired");
    expect(r.errors.password?.message).toBe("passwordTooShort");
  });
  it("cadastro: senha curta, óbvia ou com o e-mail é recusada com o motivo", () => {
    const go = (password: string) => {
      const r = signUpSchema.safeParse({
        email: "ana.lima@exemplo.com",
        password,
        acceptTerms: "on",
      });
      return r.success ? null : fieldErrorsOf(r.error).password;
    };
    expect(go("curta")).toBe("passwordTooShort");
    expect(go("senha12345")).toBe("passwordCommon");
    expect(go("analima2026x")).toBe("passwordCommon");
    expect(go("chuva boa no talhao 3")).toBeNull();
  });
  it("código: aceita colado com espaços; recusa tamanho errado", () => {
    expect(codeSchema.parse({ code: "482 017" }).code).toBe("482017");
    expect(codeSchema.safeParse({ code: "48201" }).success).toBe(false);
  });
  it("senha nova usa a mesma política", () => {
    expect(newPasswordSchema.safeParse({ password: "1234567890" }).success).toBe(false);
  });
  it("todo código de erro tem texto em pt-BR", () => {
    for (const code of AUTH_ERROR_CODES) {
      expect(messages.auth.errors[code as keyof typeof messages.auth.errors], code).toBeTruthy();
    }
  });
});
