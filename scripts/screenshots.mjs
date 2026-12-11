// Capturas para revisão de design (CLAUDE.md §7.2): 360, 768 e 1280 px, página inteira.
// Uso: node scripts/screenshots.mjs <baseUrl> <pastaSaida> <rota> [rota...]   (usa o Edge instalado)
import { chromium } from "@playwright/test";
import { mkdirSync } from "node:fs";

const [base, out, ...routes] = process.argv.slice(2);
mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ channel: "msedge" });
for (const width of [360, 768, 1280]) {
  const page = await browser.newPage({
    viewport: { width, height: width < 768 ? 780 : 900 },
    deviceScaleFactor: 1,
  });
  for (const route of routes) {
    // O widget anti-robô (Turnstile) mantém conexões abertas: espera a carga e no máximo 5 s de rede parada.
    await page.goto(base + route, { waitUntil: "load" });
    await page.waitForLoadState("networkidle", { timeout: 5000 }).catch(() => {});
    await page.evaluate(() => document.fonts.ready);
    const name = `${route.replaceAll("/", "_").replace(/^_/, "") || "root"}-${width}.png`;
    await page.screenshot({ path: `${out}/${name}`, fullPage: true });
    console.log("ok", name);
    if (process.env.TILES) {
      // Trechos do tamanho da tela (como a pessoa vê no celular, com a barra fixa no lugar certo).
      const total = await page.evaluate(() => document.documentElement.scrollHeight);
      const h = page.viewportSize().height;
      for (let y = 0, i = 1; y < total; y += h - 120, i++) {
        await page.evaluate((top) => window.scrollTo(0, top), y);
        await page.waitForTimeout(150);
        await page.screenshot({ path: `${out}/${name.replace(".png", `-t${i}.png`)}` });
      }
    }
  }
  await page.close();
}
await browser.close();
