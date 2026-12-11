import { describe, expect, it } from "vitest";
import { mapAuthError } from "./auth-errors";

describe("mapAuthError (sem revelar se o e-mail existe)", () => {
  it("login: senha errada e e-mail inexistente dão a MESMA mensagem", () => {
    expect(mapAuthError({ code: "invalid_credentials", status: 400 }, "login")).toBe(
      "invalidCredentials",
    );
  });
  it("cadastro com e-mail que já tem conta parece sucesso", () => {
    expect(mapAuthError({ code: "user_already_exists" }, "signup")).toBe("ok");
    expect(mapAuthError({ code: "email_exists" }, "signup")).toBe("ok");
  });
  it.each(["otp-request", "reset", "resend"] as const)(
    "%s para e-mail sem conta parece sucesso",
    (ctx) => {
      expect(mapAuthError({ code: "user_not_found" }, ctx)).toBe("ok");
      expect(mapAuthError({ code: "otp_disabled" }, ctx)).toBe("ok");
    },
  );
  it("intervalo entre e-mails do mesmo endereço não revela que a conta existe", () => {
    expect(mapAuthError({ code: "over_email_send_rate_limit", status: 429 }, "reset")).toBe("ok");
    expect(mapAuthError({ code: "over_email_send_rate_limit", status: 429 }, "otp-request")).toBe(
      "ok",
    );
  });
  it("limite e captcha valem para tudo", () => {
    expect(mapAuthError({ code: "over_request_rate_limit" }, "signup")).toBe("tooMany");
    expect(mapAuthError({ status: 429 }, "login")).toBe("tooMany");
    expect(mapAuthError({ code: "captcha_failed" }, "reset")).toBe("captcha");
  });
  it("código errado ou vencido", () => {
    expect(mapAuthError({ code: "otp_expired" }, "otp-verify")).toBe("codeWrong");
  });
  it("senha nova igual à atual", () => {
    expect(mapAuthError({ code: "same_password" }, "update-password")).toBe("samePassword");
  });
  it("erro desconhecido vira mensagem genérica, nunca o texto técnico", () => {
    expect(mapAuthError({ code: "unexpected_failure", status: 500 }, "login")).toBe("generic");
  });
});
