import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import ts from "typescript";
import { describe, expect, it } from "vitest";

/*
 * T2.5 – "toda server action checa permissão". Server action é uma porta aberta para a internet (qualquer um pode
 * chamá-la com um POST), então a PRIMEIRA linha de cada uma tem de ser requireUser / requireMember / requireRecentLogin.
 * As exceções são as telas de entrada (quem chama ainda não tem login): ficam listadas aqui, uma a uma, com o motivo.
 */
const GUARDS = ["requireUser", "requireMember", "requireRecentLogin"];

const PUBLIC_ACTIONS: Record<string, Record<string, string>> = {
  "auth.ts": {
    signInAction: "entrar com senha (limite de tentativas + anti-robô)",
    requestCodeAction: "pedir código por e-mail (limite + anti-robô)",
    resendCodeAction: "reenviar código (limite + anti-robô)",
    verifyCodeAction: "conferir o código (limite)",
    signUpAction: "criar conta (limite + anti-robô)",
    resendSignupAction: "reenviar confirmação (limite + anti-robô)",
    forgotPasswordAction: "recuperar senha (limite + anti-robô)",
    resendLinkAction: "pedir link novo (limite + anti-robô)",
    confirmLinkAction: "confirmar link do e-mail (token de uso único)",
    signOutAction: "sair (sem sessão não faz nada)",
    googleSignInAction: "entrar com Google (oculto até existir credencial)",
  },
  "public-quote.ts": {
    acceptQuoteAction:
      "cliente aceita a proposta pelo link (token conferido no banco, limite por IP e por link, só a chave secreta executa)",
    requestQuoteAdjustAction:
      "cliente pede ajuste pelo link (token conferido no banco, limite por IP e por link)",
  },
};

const ROOT = join(__dirname, "..", "..", "..");
const ACTIONS_DIR = __dirname;

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? walk(path) : [path];
  });
}

type ExportedFn = { name: string; firstStatement: string };

function exportedFunctions(file: string): ExportedFn[] {
  const source = ts.createSourceFile(
    file,
    readFileSync(file, "utf8"),
    ts.ScriptTarget.Latest,
    true,
  );
  const out: ExportedFn[] = [];
  const isExported = (node: ts.Node) =>
    ts.canHaveModifiers(node) &&
    (ts.getModifiers(node) ?? []).some((m) => m.kind === ts.SyntaxKind.ExportKeyword);
  const first = (body: ts.ConciseBody | undefined) =>
    body && ts.isBlock(body)
      ? (body.statements[0]?.getText(source) ?? "")
      : (body?.getText(source) ?? "");

  for (const node of source.statements) {
    if (ts.isFunctionDeclaration(node) && isExported(node) && node.name) {
      out.push({ name: node.name.text, firstStatement: first(node.body) });
    }
    if (ts.isVariableStatement(node) && isExported(node)) {
      for (const decl of node.declarationList.declarations) {
        const init = decl.initializer;
        if (
          init &&
          (ts.isArrowFunction(init) || ts.isFunctionExpression(init)) &&
          ts.isIdentifier(decl.name)
        ) {
          out.push({ name: decl.name.text, firstStatement: first(init.body) });
        }
      }
    }
  }
  return out;
}

const actionFiles = readdirSync(ACTIONS_DIR).filter(
  (f) => f.endsWith(".ts") && !f.endsWith(".test.ts"),
);

describe("server actions conferem permissão", () => {
  it("há arquivos de ações para conferir", () => {
    expect(actionFiles.length).toBeGreaterThan(0);
  });

  for (const file of actionFiles) {
    const allowed = PUBLIC_ACTIONS[file] ?? {};
    const fns = exportedFunctions(join(ACTIONS_DIR, file));

    for (const fn of fns) {
      it(`${file} › ${fn.name}`, () => {
        if (fn.name in allowed) return;
        const guarded = GUARDS.some((g) =>
          new RegExp(`\\bawait\\s+${g}\\(`).test(fn.firstStatement),
        );
        expect(
          guarded,
          `${fn.name} precisa começar com await ${GUARDS.join(" | ")}(...), ou entrar em PUBLIC_ACTIONS com o motivo`,
        ).toBe(true);
      });
    }

    it(`${file}: a lista de ações públicas não tem nome que não existe mais`, () => {
      const names = new Set(fns.map((f) => f.name));
      expect(Object.keys(allowed).filter((n) => !names.has(n))).toEqual([]);
    });
  }

  it('"use server" só aparece em src/server/actions (nada de ação escondida em componente)', () => {
    const offenders = walk(join(ROOT, "src"))
      .filter((f) => /\.(ts|tsx)$/.test(f) && !f.endsWith(".test.ts"))
      .filter((f) => !f.startsWith(ACTIONS_DIR))
      .filter((f) => /^\s*["']use server["']/m.test(readFileSync(f, "utf8")))
      .map((f) => relative(ROOT, f));
    expect(offenders).toEqual([]);
  });
});
