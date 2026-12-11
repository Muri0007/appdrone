import type { AuthErrorCode } from "./auth";

/** Resposta das server actions de formulário (useActionState). */
export type FormState =
  | { status: "idle" }
  | {
      status: "error";
      /** Erro do formulário todo (vai para o resumo no topo). */
      error?: AuthErrorCode;
      fieldErrors?: Partial<Record<string, AuthErrorCode>>;
      /** Valores a devolver para o formulário (nunca senha). */
      values?: Record<string, string>;
    }
  | { status: "success"; values?: Record<string, string> };

export const IDLE: FormState = { status: "idle" };
