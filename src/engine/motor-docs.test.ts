// @vitest-environment node
/**
 * Gera e confere os documentos do motor (T3.12): o relatório dos testes de ouro e o mapa célula → resultado.
 * Mudou o motor ou a planilha? `pnpm vitest run src/engine/motor-docs.test.ts -u` regrava os dois arquivos.
 */
import { describe, expect, it } from "vitest";
import { ENGINE_VERSION } from "@/engine";
import {
  CELL_MAP,
  type Computed,
  CORRECTED,
  MUST_BE_ZERO,
  TEXT_ONLY,
} from "@/engine/__fixtures__/cell-map";
import {
  compute,
  expectedOf,
  HIDDEN_ERRORS,
  isSheetError,
  sameValue,
} from "@/engine/__fixtures__/compare";
import { type CellValue, goldenBase, goldenCases } from "@/engine/__fixtures__/golden";

const formulaCells = Object.keys(goldenBase.labels);
const sheetOf = (cell: string) => cell.slice(0, cell.lastIndexOf("!"));
const nf = new Intl.NumberFormat("pt-BR");
const show = (v: CellValue) =>
  typeof v === "number"
    ? new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 4 }).format(v)
    : v === null || v === ""
      ? "(vazio)"
      : String(v);
const relDiff = (a: number, e: number) => Math.abs(a - e) / Math.max(1, Math.abs(e));
const sci = (x: number) => (x === 0 ? "0" : x.toExponential(1).replace(".", ","));
/** Junta células da mesma aba numa lista curta. */
const cellList = (cells: string[]) => cells.map((c) => c.slice(c.lastIndexOf("!") + 1)).join(", ");

// ------------------------------------------------------------------ Relatório dos testes de ouro
const ADR_NOTES: Record<string, string> = {
  "ADR-0018 §1":
    "Grade D dos Cenários (margem do dono para cada preço de mercado, D47:H54), com o piloto ganhando sobre o lucro e " +
    "prejuízo: a planilha dividia o prejuízo com o piloto; o motor segue o Resultado, e a perda é toda do dono. " +
    "Valores em fração (−0,5 = −50%).",
  "ADR-0018 §2":
    "Lucro do dono no cenário personalizado (B15) quando o divisor do preço para no piso de 5%: a planilha mostrava " +
    "preço × margem desejada; o motor mostra o lucro de verdade nesse preço.",
};

interface CaseReport {
  id: string;
  description: string;
  compared: number;
  exact: number;
  maxDiff: number;
  skipped: number;
  corrections: { cell: string; sheet: CellValue; engine: CellValue }[];
}

function reportCase(c: (typeof goldenCases)[number]): CaseReport {
  const r = compute(c);
  const out: CaseReport = {
    id: c.id,
    description: c.description,
    compared: 0,
    exact: 0,
    maxDiff: 0,
    skipped: 0,
    corrections: [],
  };
  for (const [cell, pick] of CELL_MAP) {
    const expected = expectedOf(c, cell);
    if (isSheetError(expected) || HIDDEN_ERRORS[c.id]?.(cell)) {
      out.skipped++;
      continue;
    }
    const actual = pick(r);
    expect(sameValue(actual, expected), `${c.id} ${cell}`).toBe(true);
    out.compared++;
    if (actual === expected || (typeof expected === "number" && actual === expected)) out.exact++;
    else if (typeof expected === "number" && typeof actual === "number")
      out.maxDiff = Math.max(out.maxDiff, relDiff(actual, expected));
    else out.exact++; // vazio × null
    const sheet = c.outputs[cell]!;
    if (CORRECTED.has(cell) && !sameValue(expected, sheet))
      out.corrections.push({ cell, sheet, engine: actual });
  }
  return out;
}

function goldenReport(): string {
  const cases = goldenCases.map(reportCase);
  const totalCompared = cases.reduce((a, c) => a + c.compared, 0);
  const totalExact = cases.reduce((a, c) => a + c.exact, 0);
  const maxDiff = Math.max(...cases.map((c) => c.maxDiff));
  const corrections = cases.flatMap((c) => c.corrections.map((x) => ({ id: c.id, ...x })));
  const byAdr = new Map<string, typeof corrections>();
  for (const x of corrections) {
    const adr = CORRECTED.get(x.cell)!.adr;
    byAdr.set(adr, [...(byAdr.get(adr) ?? []), x]);
  }
  const textReasons = new Map<string, string[]>();
  for (const [cell, reason] of TEXT_ONLY)
    textReasons.set(reason, [...(textReasons.get(reason) ?? []), cell]);

  return [
    "# Relatório dos testes de ouro do motor",
    "",
    "Gerado por `src/engine/motor-docs.test.ts`. O CI confere que este arquivo está em dia com o motor e a planilha.",
    "",
    "## Resumo",
    "",
    `- Motor: versão ${ENGINE_VERSION}.`,
    "- Oráculo: a planilha (`reference/modelo-excel.json`), recalculada pelo interpretador de fórmulas. O interpretador foi conferido com o próprio Excel nas 1.060 fórmulas das abas originais.",
    `- Casos de ouro: ${goldenCases.length}.`,
    `- Células de fórmula da planilha: ${nf.format(formulaCells.length)}.`,
    `  - ${nf.format(CELL_MAP.size)} são comparadas com o motor em todo caso.`,
    `  - ${nf.format(TEXT_ONLY.size)} só montam texto de documento (F6/F8) e estão listadas no fim, com o motivo.`,
    `- Comparações feitas: ${nf.format(totalCompared)}. **Todas batem.**`,
    `  - ${nf.format(totalExact)} são idênticas.`,
    `  - As outras diferem no máximo ${sci(maxDiff)} (diferença relativa). A tolerância é 1e-9, com piso 1 para valores perto de zero.`,
    `- Células em branco das tabelas de etapas que o motor tem de dar 0: ${MUST_BE_ZERO.size} por caso, todas 0.`,
    `- Correções de propósito (ADR-0018): ${corrections.length} valores em ${new Set(corrections.map((x) => x.id)).size} casos. Estão detalhadas abaixo.`,
    "",
    "## Casos",
    "",
    "| Caso | O que testa | Comparadas | Idênticas | Maior diferença | Corrigidas (ADR-0018) | Puladas |",
    "| --- | --- | ---: | ---: | ---: | ---: | ---: |",
    ...cases.map(
      (c) =>
        `| ${c.id} | ${c.description} | ${nf.format(c.compared)} | ${nf.format(c.exact)} | ${sci(c.maxDiff)} | ${c.corrections.length} | ${c.skipped} |`,
    ),
    "",
    "Puladas: no caso `area-zero` a planilha dá erro (#DIV/0!), em parte escondido por IFERROR. O formulário não aceita área 0 (ADR-0011).",
    "",
    "## Correções de propósito (ADR-0018)",
    "",
    "Nestas células o motor dá outro valor de propósito, decidido com o dono do produto. O teste confere o valor refeito com a regra nova.",
    "",
    ...[...byAdr].flatMap(([adr, list]) => {
      const perCase = new Map<string, typeof list>();
      for (const x of list) perCase.set(x.id, [...(perCase.get(x.id) ?? []), x]);
      return [
        `### ${adr}`,
        "",
        ADR_NOTES[adr] ?? "",
        "",
        "| Caso | Células corrigidas | Exemplo | Planilha | Motor |",
        "| --- | ---: | --- | ---: | ---: |",
        ...[...perCase].map(([id, xs]) => {
          const x = xs[0]!;
          const label = goldenBase.labels[x.cell] ? ` (${goldenBase.labels[x.cell]})` : "";
          return `| ${id} | ${xs.length} | ${x.cell}${label} | ${show(x.sheet)} | ${show(x.engine)} |`;
        }),
        "",
      ];
    }),
    "## Células que só montam texto de documento",
    "",
    "Não entram no motor: a montagem do texto fica para a F6 (orçamento) e a F8 (relatórios).",
    "",
    ...[...textReasons].map(([reason, cells]) => {
      const bySheet = new Map<string, string[]>();
      for (const cell of cells)
        bySheet.set(sheetOf(cell), [...(bySheet.get(sheetOf(cell)) ?? []), cell]);
      return `- ${reason}: ${[...bySheet].map(([sheet, list]) => `${sheet} ${cellList(list)}`).join("; ")}.`;
    }),
    "",
  ].join("\n");
}

// ------------------------------------------------------------------ Mapa célula → resultado
const PATH = Symbol("path");
/** Objeto que anota o caminho de tudo que o seletor lê (ex.: `pricing.suggestedPrice`). */
function recorder(path: string[], reads: string[][]): unknown {
  reads.push(path);
  return new Proxy(function () {}, {
    get(_target, key) {
      if (key === PATH) return path;
      if (key === Symbol.toPrimitive) return () => NaN;
      return recorder([...path, String(key)], reads);
    },
    apply: () => NaN,
  });
}
const pathText = (path: string[]) =>
  `\`${path.map((k, i) => (/^\d+$/.test(k) ? `[${k}]` : i === 0 ? k : `.${k}`)).join("")}\``;

function engineSource(cell: string): string {
  const pick = CELL_MAP.get(cell)!;
  const reads: string[][] = [];
  const value = pick(recorder([], reads) as Computed);
  const direct =
    value !== null && typeof value === "function"
      ? (value as unknown as Record<symbol, string[]>)[PATH]
      : undefined;
  if (direct) return pathText(direct);
  const leaves = reads.filter(
    (p) => p.length > 0 && !reads.some((q) => q.length > p.length && p.every((k, i) => q[i] === k)),
  );
  if (leaves.length === 0) return "sempre vazio";
  return `texto a partir de ${leaves.map(pathText).join(", ")}`;
}

function cellMap(): string {
  const sheets = [...new Set(formulaCells.map(sheetOf))];
  return [
    "# Mapa das células da planilha no motor",
    "",
    "Gerado por `src/engine/motor-docs.test.ts` a partir do mapa usado pelos testes de ouro (`src/engine/__fixtures__/cell-map.ts`).",
    "Cada célula de fórmula aparece com o valor do resultado de `computeJob` que a reproduz. As células de texto de documento aparecem com o motivo.",
    "",
    ...sheets.flatMap((sheet) => {
      const cells = formulaCells.filter((c) => sheetOf(c) === sheet);
      return [
        `## ${sheet}`,
        "",
        "| Célula | Linha | No motor |",
        "| --- | --- | --- |",
        ...cells.map((cell) => {
          const label = (goldenBase.labels[cell] ?? "").replace(/\|/g, "/").replace(/\s+/g, " ");
          const fix = CORRECTED.get(cell);
          const engine = TEXT_ONLY.has(cell)
            ? `texto do documento: ${TEXT_ONLY.get(cell)}`
            : engineSource(cell) + (fix ? ` (corrigida: ${fix.adr})` : "");
          return `| ${cell.slice(sheet.length + 1)} | ${label} | ${engine} |`;
        }),
        "",
      ];
    }),
  ].join("\n");
}

describe("documentos do motor (docs/motor)", () => {
  it("relatório dos testes de ouro em dia", async () => {
    await expect(goldenReport()).toMatchFileSnapshot("../../docs/motor/relatorio-ouro.md");
  });

  it("mapa célula → resultado em dia", async () => {
    await expect(cellMap()).toMatchFileSnapshot("../../docs/motor/mapa-celulas.md");
  });
});
