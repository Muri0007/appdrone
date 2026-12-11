import { z } from "zod";
import { emailSchema } from "./auth";

/** Erros das ações de Minha conta (texto em messages/pt-BR.json → account.errors). */
export const ACCOUNT_ERROR_CODES = [
  "nameTooLong",
  "emailRequired",
  "emailInvalid",
  "sameEmail",
  "passwordRequired",
  "invalidCredentials",
  "codeInvalid",
  "codeWrong",
  "captcha",
  "tooMany",
  "reauthRequired",
  "confirmEmailMismatch",
  "ownerOfShared",
  "generic",
] as const;
export type AccountErrorCode = (typeof ACCOUNT_ERROR_CODES)[number];
const err = (code: AccountErrorCode) => ({ error: code });

export const nameSchema = z.object({
  fullName: z
    .string()
    .trim()
    .max(120, err("nameTooLong"))
    .transform((v) => (v === "" ? null : v)),
});

export const changeEmailSchema = z.object({ email: emailSchema });

const captchaToken = z.string().max(4096).optional();

export const reauthPasswordSchema = z.object({
  password: z.string(err("passwordRequired")).min(1, err("passwordRequired")),
  captchaToken,
});

export const reauthCodeRequestSchema = z.object({ captchaToken });

/** Código de 6 dígitos do e-mail. Aceita colado com espaços ("482 017"). */
export const reauthCodeSchema = z.object({
  code: z
    .string(err("codeInvalid"))
    .transform((s) => s.replace(/\D/g, ""))
    .pipe(z.string().length(6, err("codeInvalid"))),
});

export const deleteAccountSchema = z.object({
  confirmEmail: z.string().trim().toLowerCase(),
});
