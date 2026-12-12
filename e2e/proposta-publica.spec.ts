import { expect, test, type Browser, type Page } from "@playwright/test";
import { adminRest, ANA, saveSession, seedCadastros } from "./helpers";
import { expireQuote, issueQuote } from "./quote-helpers";

/*
 * F6 T6.6 – Página pública da proposta (/p/<token>): o cliente abre pelo link SEM login, no celular, vê só o que pode,
 * aceita ou pede ajuste. Banco local. Cada teste emite a própria proposta pelo app, como o dono faria.
 */
const SESSION = "test-results/.auth/ana-proposta-publica.json";
const PHONE_UA =
  "Mozilla/5.0 (Linux; Android 14; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Mobile Safari/537.36";
const INTERNAL_NUMBERS = ["10.780,94", "6.061,80", "25,26", "76,81", "2.281,92", "10.267,56"];

test.use({ viewport: { width: 1280, height: 900 } });

/** Quem abre o link: navegador novo, sem sessão nenhuma, tela de celular. */
async function visitor(browser: Browser, baseURL: string | undefined, width = 360) {
  const context = await browser.newContext({
    baseURL,
    viewport: { width, height: 780 },
    storageState: { cookies: [], origins: [] },
    locale: "pt-BR",
    timezoneId: "America/Sao_Paulo",
    // Navegador de celular de verdade: o de teste se anuncia como "HeadlessChrome" e o app o trata como robô.
    userAgent: PHONE_UA,
  });
  const page = await context.newPage();
  return { context, page };
}

async function openPublic(page: Page, token: string) {
  const res = await page.goto(`/p/${token}`);
  await page.waitForLoadState("networkidle"); // em desenvolvimento a página hidrata depois de carregar
  return res;
}

const noHorizontalScroll = (page: Page) =>
  page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);

test.describe("proposta pública", () => {
  test.beforeAll(async ({ browser }) => {
    await saveSession(browser, SESSION, ANA.email, ANA.password);
    await seedCadastros(ANA.orgId);
  });
  test.use({ storageState: SESSION });

  test("o cliente abre sem login no celular, vê só o que pode e aceita; o aceite fica guardado", async ({
    page,
    browser,
    baseURL,
  }) => {
    const { jobId, quoteId, token } = await issueQuote(page);
    const { context, page: client } = await visitor(browser, baseURL);

    // O WhatsApp abre o link sozinho para montar a prévia: isso não conta como "o cliente abriu".
    const preview = await client.request.get(`/p/${token}`, {
      headers: { "User-Agent": "WhatsApp/2.23.20.0 A" },
    });
    expect(preview.status()).toBe(200);
    const early = (await (
      await adminRest(`quote_events?quote_id=eq.${quoteId}&kind=eq.viewed&select=id`)
    ).json()) as unknown[];
    expect(early).toHaveLength(0);

    const res = await openPublic(client, token);
    expect(res?.status()).toBe(200);
    expect(res?.headers()["referrer-policy"]).toBe("no-referrer");
    expect(res?.headers()["cache-control"]).toContain("no-store");
    expect(res?.headers()["x-robots-tag"]).toContain("noindex");
    await expect(client.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);

    // Só o que o cliente pode ver: a conta à vista e nenhum número interno.
    const document = client.getByTestId("quote-document");
    await expect(document).toContainText("200 ha × R$ 120,00 por hectare");
    await expect(document).toContainText("= R$ 24.000,00");
    await expect(document).toContainText("Válida até");
    const pageText = (await client.locator("body").innerText()) + (await client.content());
    for (const internal of INTERNAL_NUMBERS) expect(pageText).not.toContain(internal);
    expect(await noHorizontalScroll(client)).toBe(true);

    // Barra fixa embaixo: o botão principal fica à vista sem rolar.
    const accept = client.getByRole("button", { name: "Aceitar proposta" });
    await expect(accept).toBeInViewport();
    await expect(client.getByRole("button", { name: "Pedir ajuste" })).toBeVisible();
    await expect(client.getByRole("link", { name: "Baixar PDF" })).toHaveAttribute(
      "href",
      `/p/${token}/pdf`,
    );
    await client.screenshot({ path: "test-results/publica-360.png", fullPage: true });

    // Aceitar: a folha confere nome, documento e a caixa antes de enviar.
    await accept.click();
    await expect(client.getByRole("dialog")).toContainText(
      /Aceitar a proposta \d{4} de R\$\s24\.000,00/,
    );
    await client.getByRole("button", { name: "Aceitar proposta" }).last().click();
    await expect(client.getByText("Escreva seu nome completo.")).toBeVisible();
    await expect(client.getByText("Marque a caixa para aceitar.")).toBeVisible();
    await client.getByLabel(/^Nome completo/).fill("João da Silva");
    await client.getByLabel(/^CPF ou CNPJ/).fill("123");
    await client.getByRole("button", { name: "Aceitar proposta" }).last().click();
    await expect(client.getByText(/CPF ou CNPJ inválido/)).toBeVisible();
    await client.getByLabel(/^CPF ou CNPJ/).fill("");
    await client.getByRole("checkbox", { name: /Li e aceito esta proposta/ }).check();
    await client.screenshot({ path: "test-results/publica-aceite-360.png" });
    await client.getByRole("button", { name: "Aceitar proposta" }).last().click();

    await expect(client.getByText(/Proposta aceita\. A empresa já foi avisada/)).toBeVisible();
    await expect(client.getByTestId("quote-document")).toContainText(
      /Aceita em .* por João da Silva/,
    );
    await expect(client.getByRole("button", { name: "Aceitar proposta" })).toHaveCount(0);
    await expect(client.getByRole("link", { name: "Baixar PDF" })).toBeVisible();

    // Guardado no banco: situação, comprovante com navegador, evento — e o serviço NÃO foi aprovado sozinho.
    const quote = (await (
      await adminRest(`quotes?id=eq.${quoteId}&select=status,accepted_at`)
    ).json()) as {
      status: string;
      accepted_at: string | null;
    }[];
    expect(quote[0].status).toBe("accepted");
    expect(quote[0].accepted_at).not.toBeNull();
    const acceptance = (await (
      await adminRest(`quote_acceptances?quote_id=eq.${quoteId}&select=name,tax_id,user_agent`)
    ).json()) as { name: string; tax_id: string | null; user_agent: string | null }[];
    expect(acceptance).toHaveLength(1);
    expect(acceptance[0].name).toBe("João da Silva");
    expect(acceptance[0].tax_id).toBeNull();
    expect(acceptance[0].user_agent).toBeTruthy();
    const events = (await (
      await adminRest(`quote_events?quote_id=eq.${quoteId}&select=kind,actor_name&order=at`)
    ).json()) as { kind: string; actor_name: string | null }[];
    expect(events.map((e) => e.kind)).toEqual(
      expect.arrayContaining(["issued", "viewed", "accepted"]),
    );
    const job = (await (await adminRest(`jobs?id=eq.${jobId}&select=status`)).json()) as {
      status: string;
    }[];
    expect(job[0].status).toBe("quoted");

    // Voltar ao link depois: continua aceita, sem botão de aceitar (uma vez só).
    await openPublic(client, token);
    await expect(client.getByTestId("quote-document")).toContainText(
      /Aceita em .* por João da Silva/,
    );
    await expect(client.getByRole("button", { name: "Aceitar proposta" })).toHaveCount(0);
    await context.close();
  });

  test("pedir ajuste manda o recado para a empresa e a proposta segue aberta para aceitar", async ({
    page,
    browser,
    baseURL,
  }) => {
    const { quoteId, token } = await issueQuote(page);
    const { context, page: client } = await visitor(browser, baseURL);
    await openPublic(client, token);

    await client.getByRole("button", { name: "Pedir ajuste" }).click();
    await client.getByRole("button", { name: "Enviar pedido" }).click();
    await expect(client.getByText("Escreva seu nome completo.")).toBeVisible();
    await expect(client.getByText(/Escreva o que precisa mudar/)).toBeVisible();
    await client.getByLabel(/^Seu nome/).fill("Maria Souza");
    await client.getByLabel(/^O que precisa mudar/).fill("Dá para fazer por R$ 115,00 o hectare?");
    await client.getByRole("button", { name: "Enviar pedido" }).click();
    await expect(client.getByText(/Pedido enviado\. A empresa vai responder/)).toBeVisible();

    const events = (await (
      await adminRest(
        `quote_events?quote_id=eq.${quoteId}&kind=eq.adjust_requested&select=actor_name,message`,
      )
    ).json()) as { actor_name: string; message: string }[];
    expect(events).toEqual([
      { actor_name: "Maria Souza", message: "Dá para fazer por R$ 115,00 o hectare?" },
    ]);
    const quote = (await (await adminRest(`quotes?id=eq.${quoteId}&select=status`)).json()) as {
      status: string;
    }[];
    expect(quote[0].status).toBe("issued");
    await expect(client.getByRole("button", { name: "Aceitar proposta" })).toBeVisible();
    await context.close();
  });

  test("endereço errado dá sempre 'Link não encontrado' (404), sem dizer o motivo", async ({
    browser,
    baseURL,
  }) => {
    const { context, page: client } = await visitor(browser, baseURL);
    for (const bad of ["curto", "a".repeat(43), "a".repeat(44), "..%2F..%2Fservicos"]) {
      const res = await client.goto(`/p/${bad}`);
      expect(res?.status(), bad).toBe(404);
      await expect(client.getByRole("heading", { name: "Link não encontrado" })).toBeVisible();
      await expect(client.getByText(/Confira o endereço ou peça um novo à empresa/)).toBeVisible();
    }
    await context.close();
  });

  test("link desativado pela empresa: aviso claro, sem proposta e sem PDF", async ({
    page,
    browser,
    baseURL,
  }) => {
    const { quoteId, linkId, token } = await issueQuote(page);
    void linkId;
    const revoke = await adminRest(`public_links?quote_id=eq.${quoteId}`, {
      method: "PATCH",
      body: JSON.stringify({ revoked_at: new Date().toISOString() }),
    });
    expect(revoke.ok).toBe(true);

    const { context, page: client } = await visitor(browser, baseURL);
    await openPublic(client, token);
    await expect(client.getByRole("heading", { name: "Link desativado" })).toBeVisible();
    await expect(client.getByText(/Pulveriza Exemplo MT desativou este link/)).toBeVisible();
    await expect(client.getByTestId("quote-document")).toHaveCount(0);
    expect((await client.request.get(`/p/${token}/pdf`)).status()).toBe(404);
    expect((await client.request.get(`/p/${token}/logo`)).status()).toBe(404);
    await context.close();
  });

  test("proposta vencida continua à vista com o carimbo, sem Aceitar; Pedir ajuste segue valendo", async ({
    page,
    browser,
    baseURL,
  }) => {
    const { quoteId, token } = await issueQuote(page);
    expireQuote(quoteId);
    const { context, page: client } = await visitor(browser, baseURL);
    await openPublic(client, token);
    await expect(client.getByTestId("quote-document")).toContainText(
      /Expirada em \d{2}\/\d{2}\/\d{4}/,
    );
    await expect(client.getByText(/Esta proposta venceu e não pode mais ser aceita/)).toBeVisible();
    await expect(client.getByRole("button", { name: "Aceitar proposta" })).toHaveCount(0);
    await expect(client.getByRole("button", { name: "Pedir ajuste" })).toBeVisible();
    await expect(client.getByRole("link", { name: "Baixar PDF" })).toBeVisible();
    await client.screenshot({ path: "test-results/publica-vencida-360.png", fullPage: true });
    await context.close();
  });

  test("PDF pelo link: PDF de verdade, sem login e sem guardar em cache", async ({
    page,
    browser,
    baseURL,
  }) => {
    const { token } = await issueQuote(page);
    const { context, page: client } = await visitor(browser, baseURL);
    const pdf = await client.request.get(`/p/${token}/pdf`);
    expect(pdf.status()).toBe(200);
    expect(pdf.headers()["content-type"]).toBe("application/pdf");
    expect(pdf.headers()["cache-control"]).toContain("no-store");
    expect((await pdf.body()).subarray(0, 5).toString()).toBe("%PDF-");
    await context.close();
  });

  test("no computador (1280 px) o documento fica à esquerda e as ações ao lado", async ({
    page,
    browser,
    baseURL,
  }) => {
    const { token } = await issueQuote(page);
    const { context, page: client } = await visitor(browser, baseURL, 1280);
    await openPublic(client, token);
    const docBox = await client.getByTestId("quote-document").boundingBox();
    const acceptBox = await client.getByRole("button", { name: "Aceitar proposta" }).boundingBox();
    expect(docBox).not.toBeNull();
    expect(acceptBox).not.toBeNull();
    expect(acceptBox!.x).toBeGreaterThan(docBox!.x + docBox!.width - 1);
    expect(await noHorizontalScroll(client)).toBe(true);
    await client.screenshot({ path: "test-results/publica-1280.png", fullPage: true });
    await context.close();
  });
});
