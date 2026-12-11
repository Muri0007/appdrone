import { z } from "zod";
import { fieldErrorsFrom } from "./form-state";
import { PASSWORD_MAX, passwordIssues } from "./password";

/**
 * Schemas dos formulários de entrada (ADR-0016). Os mesmos no navegador (React Hook Form) e no servidor
 * (server actions). As mensagens são CÓDIGOS; o texto fica em messages/pt-BR.json → auth.errors.
 */
export const AUTH_ERROR_CODES = [
  "emailRequired",
  "emailInvalid",
  "passwordRequired",
  "passwordTooShort",
  "passwordTooLong",
  "passwordCommon",
  "termsRequired",
  "codeInvalid",
  "invalidCredentials",
  "emailNotConfirmed",
  "codeWrong",
  "tooMany",
  "captcha",
  "samePassword",
  "reauthRequired",
  "generic",
] as const;
export type AuthErrorCode = (typeof AUTH_ERROR_CODES)[number];

const err = (code: AuthErrorCode) => ({ error: code });

export const emailSchema = z
  .string(err("emailRequired"))
  .trim()
  .min(1, err("emailRequired"))
  .max(254, err("emailInvalid"))
  .pipe(z.email(err("emailInvalid")))
  .transform((e) => e.toLowerCase());

const captchaToken = z.string().max(4096).optional();

export const signInSchema = z.object({
  email: emailSchema,
  password: z
    .string(err("passwordRequired"))
    .min(1, err("passwordRequired"))
    .max(PASSWORD_MAX * 4),
  next: z.string().max(512).optional(),
  captchaToken,
});
export type SignInInput = z.input<typeof signInSchema>;

/** Senha nova: tamanho, limite do bcrypt e senhas óbvias (inclusive com o próprio e-mail). */
function refinePassword(
  password: string,
  email: string | undefined,
  ctx: z.RefinementCtx,
  path?: string,
) {
  const issues = passwordIssues(password, email);
  const code: AuthErrorCode | null = issues.includes("too-short")
    ? "passwordTooShort"
    : issues.includes("too-long")
      ? "passwordTooLong"
      : issues.includes("common")
        ? "passwordCommon"
        : null;
  if (code) ctx.addIssue({ code: "custom", path: path ? [path] : [], message: code });
}

/**
 * Senha com as regras que não dependem do e-mail, conferidas no próprio campo: assim o erro aparece mesmo quando
 * outro campo também está errado (a regra no formulário inteiro, abaixo, só roda quando o resto está válido e
 * acrescenta "não use o seu e-mail").
 */
const strongPassword = z
  .string(err("passwordRequired"))
  .min(1, err("passwordRequired"))
  .superRefine((p, ctx) => refinePassword(p, undefined, ctx));

export const signUpSchema = z
  .object({
    email: emailSchema,
    password: strongPassword,
    acceptTerms: z.literal([true, "on"], err("termsRequired")),
    captchaToken,
    next: z.string().optional(),
  })
  .superRefine((v, ctx) => refinePassword(v.password, v.email, ctx, "password"));
export type SignUpInput = z.input<typeof signUpSchema>;

export const emailOnlySchema = z.object({ email: emailSchema, captchaToken });
export type EmailOnlyInput = z.input<typeof emailOnlySchema>;

/** Código de 6 dígitos do e-mail. Aceita colado com espaços ("482 017"). */
export const codeSchema = z.object({
  code: z
    .string(err("codeInvalid"))
    .transform((s) => s.replace(/\D/g, ""))
    .pipe(z.string().length(6, err("codeInvalid"))),
  next: z.string().max(512).optional(),
});
export type CodeInput = z.input<typeof codeSchema>;

export const newPasswordSchema = z
  .object({
    password: strongPassword,
    /** Só para recusar senha feita com o próprio e-mail; o servidor usa o e-mail da sessão. */
    email: z.string().optional(),
  })
  .superRefine((v, ctx) => refinePassword(v.password, v.email, ctx, "password"));
export type NewPasswordInput = z.input<typeof newPasswordSchema>;

/** Converte erros do Zod em { campo: código } (o primeiro erro de cada campo). */
export function fieldErrorsOf(error: z.ZodError): Partial<Record<string, AuthErrorCode>> {
  return fieldErrorsFrom(error, AUTH_ERROR_CODES, "generic");
}
