import type { AuthErrorCode } from "@/domain/auth";

export type AuthContext =
  "login" | "signup" | "otp-request" | "otp-verify" | "reset" | "resend" | "update-password";

type SupabaseAuthErrorLike = { code?: string | null; status?: number | null } | null | undefined;

/**
 * Traduz o erro do Supabase Auth para uma mensagem nossa. "ok" = responder como se tivesse dado certo,
 * para não revelar se um e-mail tem conta (critério de aceite da F2).
 */
export function mapAuthError(
  error: SupabaseAuthErrorLike,
  context: AuthContext,
): AuthErrorCode | "ok" {
  if (!error) return "ok";
  const code = error.code ?? "";
  // Intervalo mínimo entre e-mails para o MESMO endereço só acontece se a conta existe: responder igual.
  // (O nosso limite por IP e por e-mail, em rate-limit-rules.ts, vale para qualquer e-mail.)
  if (
    code === "over_email_send_rate_limit" &&
    ["otp-request", "reset", "resend"].includes(context)
  ) {
    return "ok";
  }
  if (code.startsWith("over_") || error.status === 429) return "tooMany";
  if (code === "captcha_failed") return "captcha";

  switch (context) {
    case "login":
      if (code === "invalid_credentials") return "invalidCredentials";
      if (code === "email_not_confirmed") return "emailNotConfirmed";
      return "generic";
    case "signup":
      if (code === "user_already_exists" || code === "email_exists") return "ok";
      if (code === "weak_password") return "passwordCommon";
      if (code === "email_address_invalid") return "emailInvalid";
      return "generic";
    case "otp-request":
    case "reset":
    case "resend":
      // Conta inexistente, cadastro desligado para código, e-mail já confirmado: mesma resposta de sucesso.
      if (
        [
          "user_not_found",
          "otp_disabled",
          "signup_disabled",
          "email_not_confirmed",
          "email_address_not_authorized",
        ].includes(code)
      ) {
        return "ok";
      }
      if (code === "email_address_invalid") return "emailInvalid";
      return "generic";
    case "otp-verify":
      if (["otp_expired", "invalid_credentials", "otp_disabled", "user_not_found"].includes(code)) {
        return "codeWrong";
      }
      return "generic";
    case "update-password":
      if (code === "same_password") return "samePassword";
      if (code === "weak_password") return "passwordCommon";
      return "generic";
  }
}
