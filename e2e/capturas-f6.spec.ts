import { mkdirSync, writeFileSync } from "node:fs";
import { expect, test, type Browser, type Page } from "@playwright/test";
import { adminRest, ANA, saveSession, seedCadastros } from "./helpers";
import { expireQuote, issueQuote, readyJob } from "./quote-helpers";

/*
 * Capturas da revisão de design da F6 (CLAUDE.md §7.2). Só roda com
 * `CAPTURAS=F6 E2E_PORT=3100 pnpm exec playwright test e2e/capturas-f6` (app de produção, banco local com dados de teste).
 * As imagens vão para docs/capturas/F6/ em 360, 768 e 1280 px; o PDF de exemplo vai junto.
 */
const PHASE = process.env.CAPTURAS;
const DIR = "docs/capturas/F6";
const SESSION = "test-results/.auth/ana-capturas-f6.json";
const SIZES = [
  { w: 360, h: 780 },
  { w: 768, h: 1000 },
  { w: 1280, h: 900 },
] as const;
const PHONE_UA =
  "Mozilla/5.0 (Linux; Android 14; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Mobile Safari/537.36";

test.skip(PHASE !== "F6", "só com CAPTURAS=F6");
test.use({ storageState: SESSION });
test.beforeAll(async ({ browser }) => {
  await saveSession(browser, SESSION, ANA.email, ANA.password);
});

/** Foto da página inteira sem barras fixas (numa foto da página toda elas cairiam no meio do conteúdo). */
const NO_FIXED =
  ".fixed, [data-sonner-toaster] { display: none !important } .sticky { position: static !important }";

async function shot(page: Page, name: string, sizes: readonly { w: number; h: number }[] = SIZES) {
  const style = await page.addStyleTag({ content: NO_FIXED });
  for (const s of sizes) {
    await page.setViewportSize({ width: s.w, height: s.h });
    await page.waitForTimeout(500);
    await page.screenshot({ path: `${DIR}/${name}-${s.w}.png`, fullPage: true });
  }
  // Tira o estilo e volta ao celular: o teste segue clicando em botões que ficam na barra fixa.
  await style.evaluate((el) => (el as Element).remove());
  await page.setViewportSize({ width: 360, height: 780 });
}

/** O que a pessoa vê de verdade (só a janela), com a página rolada: confere a barra fixa de ações. */
async function viewShot(page: Page, name: string, scrollY: number, w: number, h: number) {
  await page.setViewportSize({ width: w, height: h });
  await page.waitForTimeout(700);
  await page.evaluate((y) => window.scrollTo({ top: y, behavior: "instant" }), scrollY);
  await page.waitForTimeout(500);
  await page.screenshot({ path: `${DIR}/${name}-${w}.png` });
}

/** Logotipo de mentira (empresa fictícia) desenhado na hora, só para a captura mostrar como o logo fica. */
async function exampleLogo(browser: Browser): Promise<Buffer> {
  const context = await browser.newContext({
    viewport: { width: 320, height: 120 },
    storageState: undefined,
  });
  const page = await context.newPage();
  await page.setContent(
    `<body style="margin:0"><div id="l" style="width:320px;height:120px;background:#fff;display:flex;align-items:center;gap:14px;padding:0 16px;box-sizing:border-box;font:700 30px Arial;color:#1B4F8A">
      <svg width="64" height="64" viewBox="0 0 64 64"><circle cx="32" cy="32" r="30" fill="#1B4F8A"/><path d="M14 38c10-16 26-16 36 0" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round"/><circle cx="32" cy="22" r="4" fill="#fff"/></svg>
      <span>Pulveriza<br>Exemplo</span></div></body>`,
  );
  const png = await page.locator("#l").screenshot();
  await context.close();
  return png;
}

test("capturas da F6", async ({ page, browser, baseURL }) => {
  test.setTimeout(900_000);
  mkdirSync(DIR, { recursive: true });
  await seedCadastros(ANA.orgId);
  await page.setViewportSize({ width: 360, height: 780 });

  // 1) Modelo da proposta: contato, cor (azul), logotipo, textos.
  await page.goto("/mais/proposta");
  // Se já houver logotipo de uma captura anterior, o campo se chama "Trocar logotipo".
  await page.getByLabel(/^(Escolher|Trocar) logotipo$/).setInputFiles({
    name: "logo.png",
    mimeType: "image/png",
    buffer: await exampleLogo(browser),
  });
  await expect(page.getByText("Logotipo atualizado.").first()).toBeVisible();
  await page.getByLabel(/Telefone ou WhatsApp/).fill("(66) 99999-0000");
  await page.getByLabel("E-mail de contato").fill("contato@pulverizaexemplo.com.br");
  await page.getByRole("radio", { name: "Azul" }).check({ force: true });
  await page.getByRole("checkbox", { name: /Já revisei estes termos/ }).check();
  // Se o modelo já estava assim (captura anterior), não há nada novo para salvar e o botão não aparece.
  const save = page.getByRole("button", { name: "Salvar modelo" });
  if (await save.isVisible()) {
    await save.click();
    await expect(page.getByText("Modelo da proposta salvo.").first()).toBeVisible();
  }
  await shot(page, "modelo");

  // 2) Serviço sem proposta, rascunho (editor + prévia + "Antes de emitir"), proposta emitida.
  const jobId = await readyJob(page);
  await page.goto(`/servicos/${jobId}/propostas`);
  await shot(page, "lista-vazia");
  await page.goto(`/servicos/${jobId}/resultado`);
  await page.waitForLoadState("networkidle");
  await page.getByRole("button", { name: "Fazer proposta" }).click();
  await expect(page).toHaveURL(/\/propostas\/[0-9a-f-]{36}$/);
  await page.waitForLoadState("networkidle");
  await shot(page, "rascunho");
  await page.getByRole("button", { name: "Emitir proposta" }).click();
  await expect(page.getByText(/Proposta \d{4} emitida\./).first()).toBeVisible();
  await page.waitForLoadState("networkidle");
  const issuedUrl = page.url();
  const quoteId = /\/propostas\/([0-9a-f-]{36})/.exec(issuedUrl)![1];
  await shot(page, "emitida");

  // PDF de exemplo (o mesmo que o dono baixa). Vira PNG depois, com scripts/pdf-para-png.mjs.
  const pdf = await page.request.get(`${issuedUrl}/pdf`);
  expect(pdf.status()).toBe(200);
  writeFileSync(`${DIR}/proposta-exemplo.pdf`, await pdf.body());

  // 3) Página do cliente (sem login, no celular): aberta, janela com a barra fixa, diálogo do aceite, aceita.
  const link = await page.getByTestId("share-link").inputValue();
  const visitorContext = await browser.newContext({
    baseURL,
    viewport: { width: 360, height: 780 },
    storageState: { cookies: [], origins: [] },
    locale: "pt-BR",
    timezoneId: "America/Sao_Paulo",
    userAgent: PHONE_UA,
  });
  const client = await visitorContext.newPage();
  await client.goto(new URL(link).pathname);
  await client.waitForLoadState("networkidle");
  await viewShot(client, "publica-janela-topo", 0, 360, 780);
  await viewShot(client, "publica-janela-fim", 100_000, 360, 780);
  await viewShot(client, "publica-janela-topo", 0, 768, 1000);
  await viewShot(client, "publica-janela-topo", 0, 1280, 900);
  await shot(client, "publica");
  await client.setViewportSize({ width: 360, height: 780 });
  await client.evaluate(() => window.scrollTo(0, 0));

  await client.getByRole("button", { name: "Pedir ajuste" }).click();
  await client.waitForTimeout(500);
  await client.screenshot({ path: `${DIR}/publica-ajuste-360.png` });
  await client.keyboard.press("Escape");

  await client.getByRole("button", { name: "Aceitar proposta" }).click();
  await client.getByLabel(/^Nome completo/).fill("João da Silva");
  await client.getByRole("checkbox", { name: /Li e aceito esta proposta/ }).check();
  await client.waitForTimeout(500);
  await client.screenshot({ path: `${DIR}/publica-aceitar-360.png` });
  await client.getByRole("button", { name: "Aceitar proposta" }).last().click();
  await expect(client.getByText(/Proposta aceita\. A empresa já foi avisada/)).toBeVisible();
  await client.waitForLoadState("networkidle");
  await shot(client, "publica-aceita");

  // Estados de erro do link: 404, desativado, vencida.
  await client.goto(`/p/${"a".repeat(43)}`);
  await shot(client, "publica-nao-encontrado", [SIZES[0], SIZES[2]]);

  // 4) O dono vê o aviso no Início, na lista e no serviço, com o botão de aprovar.
  await page.goto("/inicio");
  await shot(page, "inicio-aviso");
  await page.goto(`/servicos/${jobId}/propostas`);
  await page.waitForLoadState("networkidle");
  await shot(page, "lista-aceita");
  await page.goto(issuedUrl);
  await page.waitForLoadState("networkidle");
  await shot(page, "emitida-aceita");

  // 5) Outra proposta: vencida e link desativado (no ponto de vista do cliente).
  const second = await issueQuote(page);
  expireQuote(second.quoteId);
  await client.goto(`/p/${second.token}`);
  await client.waitForLoadState("networkidle");
  await shot(client, "publica-vencida", [SIZES[0], SIZES[2]]);

  const third = await issueQuote(page);
  await page.getByRole("button", { name: "Desativar link" }).click();
  await page.getByRole("dialog").getByRole("button", { name: "Desativar link" }).click();
  await expect(page.getByText("Não há link ativo.")).toBeVisible();
  await client.goto(`/p/${third.token}`);
  await client.waitForLoadState("networkidle");
  await shot(client, "publica-desativada", [SIZES[0], SIZES[2]]);

  await visitorContext.close();
  // Nada de segredo nas capturas: o token que aparece é de teste e o banco é local.
  expect((await adminRest(`quotes?id=eq.${quoteId}&select=status`)).ok).toBe(true);
});
