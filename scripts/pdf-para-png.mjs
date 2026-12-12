/**
 * Ferramenta de desenvolvimento (não entra no app): desenha cada página de um PDF em PNG, para conferir o visual.
 * Uso: node scripts/pdf-para-png.mjs <arquivo.pdf> <pasta-de-saida> [escala=1.6]
 * Usa o pdfjs-dist (devDependency) dentro do Edge/Chromium do Playwright e um servidor local temporário.
 */
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { chromium } from "@playwright/test";

const [, , pdfArg, outArg, scaleArg] = process.argv;
if (!pdfArg || !outArg) {
  console.error("Uso: node scripts/pdf-para-png.mjs <arquivo.pdf> <pasta-de-saida> [escala]");
  process.exit(1);
}
const scale = Number(scaleArg ?? 1.6);
const pdfBytes = fs.readFileSync(pdfArg);
const pdfjsDir = path.resolve("node_modules/pdfjs-dist/build");
const html = `<!doctype html><meta charset="utf-8"><body style="margin:0;background:#888">
<script type="module">
import * as pdfjs from "/pdfjs/pdf.min.mjs";
pdfjs.GlobalWorkerOptions.workerSrc = "/pdfjs/pdf.worker.min.mjs";
const doc = await pdfjs.getDocument({ url: "/doc.pdf" }).promise;
for (let n = 1; n <= doc.numPages; n++) {
  const page = await doc.getPage(n);
  const vp = page.getViewport({ scale: ${scale} });
  const c = document.createElement("canvas");
  c.id = "p" + n; c.width = vp.width; c.height = vp.height; c.style.display = "block"; c.style.marginBottom = "8px";
  document.body.appendChild(c);
  await page.render({ canvasContext: c.getContext("2d"), viewport: vp }).promise;
}
document.title = "pronto:" + doc.numPages;
</script>`;

const server = http.createServer((req, res) => {
  if (req.url === "/") return res.writeHead(200, { "content-type": "text/html" }).end(html);
  if (req.url === "/doc.pdf")
    return res.writeHead(200, { "content-type": "application/pdf" }).end(pdfBytes);
  if (req.url?.startsWith("/pdfjs/")) {
    const f = path.join(pdfjsDir, path.basename(req.url));
    if (fs.existsSync(f))
      return res.writeHead(200, { "content-type": "text/javascript" }).end(fs.readFileSync(f));
  }
  res.writeHead(404).end();
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const port = server.address().port;
const browser = await chromium.launch({ channel: process.env.CI ? undefined : "msedge" });
try {
  const page = await browser.newPage();
  page.on("console", (m) => console.error("[página]", m.text()));
  page.on("pageerror", (e) => console.error("[erro na página]", e.message));
  await page.goto(`http://127.0.0.1:${port}/`);
  await page.waitForFunction(() => document.title.startsWith("pronto:"), null, { timeout: 20000 });
  const total = Number((await page.title()).split(":")[1]);
  fs.mkdirSync(outArg, { recursive: true });
  for (let n = 1; n <= total; n++) {
    const file = path.join(outArg, `pagina-${n}.png`);
    await page.locator(`#p${n}`).screenshot({ path: file });
    console.log(file);
  }
} finally {
  await browser.close();
  server.close();
}
