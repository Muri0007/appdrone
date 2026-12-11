// Abre o app no Edge, interage e falha se o navegador registrar violação de CSP ou erro de console.
import { chromium } from "@playwright/test";
const base = process.argv[2];
const browser = await chromium.launch({ channel: "msedge" });
const page = await browser.newPage({ viewport: { width: 360, height: 780 } });
const problems = [];
page.on("console", (m) => m.type() === "error" && problems.push(m.text()));
page.on("pageerror", (e) => problems.push(String(e)));
await page.addInitScript(() =>
  document.addEventListener("securitypolicyviolation", (e) =>
    console.error("CSP:", e.violatedDirective, e.blockedURI),
  ),
);
await page.goto(base + "/inicio", { waitUntil: "networkidle" });
await page.getByRole("link", { name: "Serviços" }).click();
await page.waitForURL("**/servicos");
await page.getByRole("link", { name: "Mais" }).click();
await page.waitForURL("**/mais");
const title = await page.title();
console.log("navegação ok:", title);
await browser.close();
if (problems.length) {
  console.error(problems.join("\n"));
  process.exit(1);
}
console.log("sem violação de CSP nem erro de console");
