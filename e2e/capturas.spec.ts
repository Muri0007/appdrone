import { mkdirSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import { ANA, giveJobClient, saveSession, seedCadastros } from "./helpers";

/*
 * Capturas da revisão de design (CLAUDE.md §7.2). Só roda com `CAPTURAS=F5 E2E_PORT=3100 pnpm exec playwright test e2e/capturas`.
 * Banco local com dados de teste; as imagens vão para docs/capturas/<fase>/ em 360, 768 e 1280 px.
 */
const PHASE = process.env.CAPTURAS;
const SESSION = "test-results/.auth/ana-capturas.json";
const SIZES = [
  { w: 360, h: 780 },
  { w: 768, h: 1000 },
  { w: 1280, h: 900 },
] as const;

test.skip(PHASE !== "F5", "só com CAPTURAS=F5");
test.use({ storageState: SESSION });
test.beforeAll(async ({ browser }) => {
  await saveSession(browser, SESSION, ANA.email, ANA.password);
});

/** Página inteira sem as barras fixas e avisos, que numa foto da página toda cairiam no meio do conteúdo. */
const CLEAN =
  "[role=status], [data-sonner-toaster], .fixed { display: none !important } .sticky { position: static !important }";

async function shot(
  page: Page,
  name: string,
  sizes: readonly { w: number; h: number }[] = SIZES,
  clean = true,
) {
  if (clean) await page.addStyleTag({ content: CLEAN });
  for (const s of sizes) {
    await page.setViewportSize({ width: s.w, height: s.h });
    await page.waitForTimeout(500);
    await page.screenshot({ path: `docs/capturas/${PHASE}/${name}-${s.w}.png`, fullPage: true });
  }
}

/** O que a pessoa vê de verdade (só a janela), com a página rolada: confere barras fixas e faixa de etapas. */
async function viewShot(page: Page, name: string, scrollY: number, w: number, h: number) {
  await page.setViewportSize({ width: w, height: h });
  await page.waitForTimeout(800);
  await page.evaluate((y) => window.scrollTo({ top: y, behavior: "instant" }), scrollY);
  await page.waitForTimeout(700);
  await page.screenshot({ path: `docs/capturas/${PHASE}/${name}-${w}.png` });
}

const jobBase = (page: Page) => /(\/servicos\/[0-9a-f-]{36})/.exec(page.url())![1];

test("capturas da F5", async ({ page }) => {
  test.setTimeout(900_000);
  mkdirSync(`docs/capturas/${PHASE}`, { recursive: true });
  await seedCadastros(ANA.orgId);
  await page.setViewportSize({ width: 360, height: 780 });

  await page.goto("/servicos");
  await shot(page, "lista-vazia");

  await page.getByRole("link", { name: "Novo serviço" }).first().click();
  await shot(page, "novo");
  await page.getByLabel("Cultura").fill("soja");
  await page.getByRole("button", { name: "Criar serviço" }).click();
  await expect(page).toHaveURL(/\/editar\/antes/);
  const base = jobBase(page);
  await page.waitForTimeout(800);
  await shot(page, "antes-vazio");

  await page.getByLabel(/^Área a aplicar/).fill("200");
  await page.getByLabel(/^Distância da base até a propriedade/).fill("45");
  await page
    .getByRole("radiogroup", { name: /fornecer os produtos/ })
    .getByText("Não", { exact: true })
    .click();
  await expect(page.getByRole("banner")).toContainText("Salvo");
  await shot(page, "antes");

  await page.goto(`${base}/editar/durante`);
  await shot(page, "durante");
  await page.goto(`${base}/editar/apos`);
  await shot(page, "apos");
  await page.goto(`${base}/compras`);
  await shot(page, "compras");
  await page.goto(`${base}/resultado`);
  await shot(page, "resumo");

  await page.goto(`${base}/imprevistos`);
  await page.getByRole("button", { name: "Registrar imprevisto" }).click();
  await page.getByLabel("O que foi").fill("Hélice quebrada");
  await page.getByLabel("Valor").fill("350");
  await shot(page, "imprevisto-dialog", SIZES, false);
  await page.getByRole("button", { name: "Salvar" }).click();
  await expect(page.getByText("Imprevisto salvo.")).toBeVisible();
  await page.waitForTimeout(900);
  await shot(page, "imprevistos");

  await page.goto(`${base}/cenarios`);
  await page.getByLabel(/^Área/).first().fill("1000");
  await page.getByLabel("Nome do cenário").fill("Safra grande");
  await page.getByRole("button", { name: "Guardar este cenário" }).click();
  await expect(page.getByText("Cenário guardado.")).toBeVisible();
  await page.waitForTimeout(900);
  await shot(page, "cenarios");

  await giveJobClient(ANA.orgId, base.split("/").pop()!);
  await page.goto(`${base}/resultado`);
  await page.getByRole("button", { name: "Mais ações" }).click();
  await page.getByRole("dialog").getByRole("button", { name: "Marcar como orçado" }).click();
  await expect(page.getByText("Situação mudada para Orçado.")).toBeVisible();
  await page.waitForTimeout(900);
  await page.getByRole("button", { name: "Mais ações" }).click();
  await shot(page, "mais-acoes", SIZES, false);
  await page.keyboard.press("Escape");
  await page.goto(`${base}/historico`);
  await shot(page, "historico");

  // Lista com serviços em situações diferentes (um incompleto).
  await page.goto("/servicos/novo");
  await page.getByLabel("Cultura").fill("milho");
  await page.getByRole("button", { name: "Criar serviço" }).click();
  await expect(page).toHaveURL(/\/editar\/antes/);
  await page.goto("/servicos");
  await page.waitForTimeout(600);
  await shot(page, "lista");

  // O serviço inteiro em 360 px: cada etapa numa imagem (montadas lado a lado depois, fora do repositório).
  await page.setViewportSize({ width: 360, height: 780 });
  for (const [route, name] of [
    ["/editar/antes", "1-antes"],
    ["/editar/durante", "2-durante"],
    ["/editar/apos", "3-apos"],
    ["/compras", "4-compras"],
    ["/resultado", "5-resumo"],
  ] as const) {
    await page.goto(`${base}${route}`);
    await page.addStyleTag({ content: CLEAN });
    await page.waitForTimeout(600);
    await page.screenshot({ path: `test-results/inteiro-${name}.png`, fullPage: true });
  }

  // Janela de verdade, rolada (celular e computador).
  for (const [route, name, y] of [
    ["/editar/antes", "janela-antes", 700],
    ["/resultado", "janela-resumo", 500],
    ["/cenarios", "janela-cenarios", 900],
  ] as const) {
    await page.goto(`${base}${route}`);
    await viewShot(page, name, y, 360, 780);
    await viewShot(page, name, y, 1280, 800);
  }
});
