// Falha (exit 1) se algum par usado na interface ficar abaixo do mínimo WCAG. Gera docs/CONTRASTE.md.
import { readFileSync, writeFileSync } from "node:fs";
import { MIN, evaluate, parseTokens, ratio, resolveColors } from "./contrast.mjs";

const css = readFileSync(new URL("../src/styles/tokens.css", import.meta.url), "utf8");
const cfg = JSON.parse(readFileSync(new URL("./contrast-pairs.json", import.meta.url), "utf8"));
const colors = resolveColors(parseTokens(css), cfg.derived);
const results = evaluate(colors, cfg.pairs);
const fmt = (n) => n.toFixed(2).replace(".", ",");
const kindLabel = { text: "texto (4,5)", large: "texto grande (3)", ui: "borda/ícone (3)" };

const lines = [
  "# Relatório de contraste (gerado por `pnpm contrast`)",
  "",
  "Fonte: `src/styles/tokens.css` + `scripts/contrast-pairs.json` (ADR-0012). Não edite à mão.",
  "",
  "## Pares usados na interface",
  "| Texto/elemento | Fundo | Tipo | Contraste | Mínimo | Resultado | Uso |",
  "|---|---|---|---|---|---|---|",
  ...results.map(
    (r) =>
      `| \`${r.fg}\` | \`${r.bg}\` | ${kindLabel[r.kind]} | ${fmt(r.ratio)}:1 | ${fmt(MIN[r.kind])}:1 | ${r.pass ? "✓ passa" : "✗ FALHA"} | ${r.use} |`,
  ),
  "",
  "## Combinações proibidas (documentadas)",
  "| Texto/elemento | Fundo | Contraste | Motivo |",
  "|---|---|---|---|",
  ...cfg.forbidden.map(
    (f) => `| \`${f.fg}\` | \`${f.bg}\` | ${fmt(ratio(colors[f.fg], colors[f.bg]))}:1 | ${f.why} |`,
  ),
  "",
  "## Todas as combinações dos tokens base (informativo)",
];
const base = Object.keys(parseTokens(css));
lines.push(
  "| | " + base.map((b) => `\`${b}\``).join(" | ") + " |",
  "|---|" + base.map(() => "---").join("|") + "|",
);
for (const fg of base)
  lines.push(
    `| \`${fg}\` | ` + base.map((bg) => fmt(ratio(colors[fg], colors[bg]))).join(" | ") + " |",
  );

writeFileSync(new URL("../docs/CONTRASTE.md", import.meta.url), lines.join("\n") + "\n");

const failed = results.filter((r) => !r.pass);
for (const r of results)
  console.log(`${r.pass ? "✓" : "✗"} ${r.fg} sobre ${r.bg} (${r.kind}): ${fmt(r.ratio)}:1`);
if (failed.length) {
  console.error(`\n${failed.length} par(es) abaixo do mínimo. Veja docs/CONTRASTE.md.`);
  process.exit(1);
}
console.log(`\nTodos os ${results.length} pares passam. Relatório: docs/CONTRASTE.md`);
