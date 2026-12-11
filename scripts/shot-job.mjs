// Captura da casca com um serviço aberto (preço no topo) e sem internet.
import { chromium } from "@playwright/test";
const [base, out] = process.argv.slice(2);
const browser = await chromium.launch({ channel: "msedge" });
for (const width of [360, 1280]) {
  const ctx = await browser.newContext({ viewport: { width, height: width < 768 ? 780 : 900 } });
  const page = await ctx.newPage();
  await page.goto(base + "/dev/ui", { waitUntil: "networkidle" });
  await page.getByRole("button", { name: "Abrir serviço de exemplo" }).click();
  await page.screenshot({ path: `${out}/job-${width}.png` });
  await ctx.setOffline(true);
  await page.waitForTimeout(300);
  await page.screenshot({
    path: `${out}/offline-${width}.png`,
    clip: { x: 0, y: 0, width, height: 140 },
  });
  await ctx.close();
}
await browser.close();
