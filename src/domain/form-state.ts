import type { AuthErrorCode } from "./auth";

/** Resposta das server actions de formulário (useActionState). `E` = códigos de erro com texto no catálogo. */
export type FormState<E extends string = AuthErrorCode> =
  | { status: "idle" }
  | {
      status: "error";
      /** Erro do formulário todo (vai para o resumo no topo). */
      error?: E;
      fieldErrors?: Partial<Record<string, E>>;
      /** Valores a devolver para o formulário (nunca senha). */
      values?: Record<string, string>;
    }
  | { status: "success"; values?: Record<string, string> };

export const IDLE = { status: "idle" } as const satisfies FormState<string>;

/** Primeiro erro de cada campo, como código do catálogo (o texto vem de messages/pt-BR.json). */
export function fieldErrorsFrom<E extends string>(
  error: { issues: readonly { path: readonly PropertyKey[]; message: string }[] },
  codes: readonly E[],
  fallback: E,
): Partial<Record<string, E>> {
  const out: Partial<Record<string, E>> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "form");
    out[key] ??= (codes as readonly string[]).includes(issue.message)
      ? (issue.message as E)
      : fallback;
  }
  return out;
}
