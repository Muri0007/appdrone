/**
 * Medição de tempo do motor (T3.11): `pnpm bench:engine`. Compila só o motor (src/engine) com o tsc para uma pasta
 * temporária e mede o cálculo completo no Node e no Microsoft Edge (Playwright), com a CPU normal e desacelerada
 * 4× e 6× (como o DevTools faz para simular celular). Imprime uma tabela para o docs/MOTOR.md. Não roda no CI.
 */
import { execFileSync } from "node:child_process";
import { mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { chromium } from "@playwright/test";
import { it } from "vitest";
import { benchCases } from "@/engine/__fixtures__/bench";

const BATCHES = 60;
const PER_BATCH = 20;

/** Mede em lotes (o relógio do navegador tem resolução de 0,1 ms): mediana e pior lote, em ms por cálculo. */
function measureSource() {
  return (compute: () => unknown, batches: number, perBatch: number) => {
    for (let i = 0; i < 100; i++) compute();
    const perCall: number[] = [];
    for (let b = 0; b < batches; b++) {
      const start = performance.now();
      for (let i = 0; i < perBatch; i++) compute();
      perCall.push((performance.now() - start) / perBatch);
    }
    perCall.sort((x, y) => x - y);
    return { median: perCall[Math.floor(batches / 2)]!, worst: perCall[batches - 1]! };
  };
}
const measure = measureSource();

function compileEngine(): string {
  const out = mkdtempSync(join(tmpdir(), "agrocusto-motor-"));
  execFileSync(
    process.execPath,
    [
      "node_modules/typescript/bin/tsc",
      "-p",
      "scripts/bench-engine.tsconfig.json",
      "--outDir",
      out,
    ],
    { stdio: "inherit" },
  );
  // Imports "@/engine/x" viram arquivos vizinhos: o motor é uma pasta só.
  for (const file of readdirSync(out).filter((f) => f.endsWith(".js"))) {
    const path = join(out, file);
    const code = readFileSync(path, "utf8")
      .replace(/from "@\/engine\/(\w+)"/g, 'from "./$1.js"')
      .replace(/from "@\/engine"/g, 'from "./index.js"');
    writeFileSync(path, code);
  }
  return out;
}

const ms = (x: number) => x.toFixed(3).replace(".", ",");

it("mede o cálculo completo no Node e no Edge", async () => {
  const cases = benchCases();
  const dir = compileEngine();
  const rows: string[] = [];
  try {
    const engine = (await import(
      pathToFileURL(join(dir, "index.js")).href
    )) as typeof import("@/engine");
    for (const c of cases) {
      const t = measure(
        () => engine.computeJob(c.input, c.settings, c.equipment),
        BATCHES,
        PER_BATCH,
      );
      rows.push(
        `| Node ${process.versions.node} | ${c.id} | 1× | ${ms(t.median)} | ${ms(t.worst)} |`,
      );
    }

    const browser = await chromium.launch({ channel: "msedge" });
    try {
      const page = await browser.newPage();
      // O motor entra por uma tag <script type="module">: o vitest reescreveria um import() dentro do evaluate.
      const html =
        '<!doctype html><title>motor</title><script type="module">' +
        'import * as engine from "/index.js"; window.engine = engine;</script>';
      await page.route("http://motor.local/**", async (route) => {
        const name = new URL(route.request().url()).pathname.slice(1);
        if (name === "") return route.fulfill({ contentType: "text/html", body: html });
        return route.fulfill({
          contentType: "text/javascript",
          body: readFileSync(join(dir, name), "utf8"),
        });
      });
      await page.goto("http://motor.local/");
      await page.waitForFunction("window.engine !== undefined");
      const cdp = await page.context().newCDPSession(page);
      const version = browser.version();
      for (const rate of [1, 4, 6]) {
        await cdp.send("Emulation.setCPUThrottlingRate", { rate });
        for (const c of cases) {
          const t = await page.evaluate(
            ({ c, measureCode, batches, perBatch }) => {
              const { computeJob } = (window as unknown as { engine: typeof import("@/engine") })
                .engine;
              const run = (0, eval)(`(${measureCode})`)() as ReturnType<typeof measureSource>;
              return run(() => computeJob(c.input, c.settings, c.equipment), batches, perBatch);
            },
            { c, measureCode: measureSource.toString(), batches: BATCHES, perBatch: PER_BATCH },
          );
          rows.push(`| Edge ${version} | ${c.id} | ${rate}× | ${ms(t.median)} | ${ms(t.worst)} |`);
        }
      }
    } finally {
      await browser.close();
    }
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
  console.log(
    [
      "",
      "| Onde | Caso | CPU | Mediana (ms) | Pior lote (ms) |",
      "| --- | --- | --- | ---: | ---: |",
      ...rows,
      "",
      ...cases.map((c) => `- ${c.id}: ${c.description}`),
      "",
    ].join("\n"),
  );
});
