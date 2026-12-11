/**
 * Códigos de erro dos formulários de cadastro (F4 T4.8). O texto de cada um fica em `messages/pt-BR.json`:
 * os que vêm do motor em `calcErrors`; os daqui em `cadastros.errors`.
 */
import { CALC_ERROR_CODES, type CalcErrorCode } from "@/domain/calc/fields";

/** Erros próprios dos cadastros (regras entre campos, clientes, propriedades e resposta do servidor). */
export const CADASTRO_OWN_ERROR_CODES = [
  "nameRequired",
  "nameTooLong",
  "hoursRequired",
  "dividerTooSmall",
  "taxIdInvalid",
  "emailInvalid",
  "phoneInvalid",
  "stateInvalid",
  "areaInvalid",
  "latitudeInvalid",
  "longitudeInvalid",
  "coordinatesPair",
  // Resposta do servidor:
  "limitReached",
  "alreadyExists",
  "conflict",
  "notAllowed",
  "notFound",
  "generic",
] as const;
export type CadastroOwnErrorCode = (typeof CADASTRO_OWN_ERROR_CODES)[number];

export const CADASTRO_ERROR_CODES = [...CALC_ERROR_CODES, ...CADASTRO_OWN_ERROR_CODES] as const;
export type CadastroErrorCode = CalcErrorCode | CadastroOwnErrorCode;

export function isOwnErrorCode(code: string): code is CadastroOwnErrorCode {
  return (CADASTRO_OWN_ERROR_CODES as readonly string[]).includes(code);
}
