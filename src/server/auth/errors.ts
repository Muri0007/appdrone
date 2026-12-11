/** Erros de permissão que as server actions transformam em mensagem para a pessoa. */
export class PermissionError extends Error {
  constructor(public readonly code: "forbidden" | "no-organization" | "reauth-required") {
    super(code);
    this.name = "PermissionError";
  }
}
