// @vitest-environment node
import { ESLint } from "eslint";
import { describe, expect, it } from "vitest";

const eslint = new ESLint();
const lint = async (code, filePath = "src/engine/x.ts") => {
  const [result] = await eslint.lintText(code, { filePath });
  return result.messages.map((m) => m.ruleId);
};

// A primeira chamada carrega o ESLint e as regras de tipo: com a máquina ocupada pelos outros testes, passa de 5 s.
describe("fronteira do motor (ADR-0002)", { timeout: 30_000 }, () => {
  it("proíbe importar react dentro de src/engine", async () => {
    expect(await lint('import { useState } from "react";\nexport const a = useState;\n')).toContain(
      "no-restricted-imports",
    );
  });
  it("proíbe importar código do app dentro de src/engine", async () => {
    expect(await lint('import { x } from "@/lib/format";\nexport const a = x;\n')).toContain(
      "no-restricted-imports",
    );
  });
  it("proíbe Date.now e Math.random dentro de src/engine", async () => {
    const rules = await lint("export const a = Date.now() + Math.random();\n");
    expect(rules.filter((r) => r === "no-restricted-properties")).toHaveLength(2);
  });
  it("permite importar do próprio motor", async () => {
    expect(
      await lint('import { ENGINE_VERSION } from "@/engine";\nexport const a = ENGINE_VERSION;\n'),
    ).toEqual([]);
  });
  it("não restringe o resto do app", async () => {
    expect(
      await lint(
        'import { useState } from "react";\nexport const a = useState;\n',
        "src/components/x.ts",
      ),
    ).toEqual([]);
  });
});
