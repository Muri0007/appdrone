import { expect, test, type Browser, type Page } from "@playwright/test";
import { adminRest, ANA, saveSession, seedCadastros, waitForMail } from "./helpers";
import { activeLinkId, issueQuote, mailMode, quoteToken } from "./quote-helpers";

/*
 * F6 T6.7 – Compartilhar (copiar link, WhatsApp, e-mail de teste), desativar e gerar link novo, recusar, histórico e avisos
 * ao dono (Início e lista), com o botão de aprovar o serviço depois do aceite. Banco local; e-mail só cai no Mailpit.
 */
const SESSION = "test-results/.auth/ana-proposta-compartilhar.json";
const PHONE_UA =
  "Mozilla/5.0 (Linux; Android 14; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Mobile Safari/537.36";

test.use({ viewport: { width: 1280, height: 900 } });

/** O cliente, em outro navegador e sem login. */
async function clientVisit(browser: Browser, baseURL: string | undefined, token: string) {
  const context = await browser.newContext({
    baseURL,
    viewport: { width: 360, height: 780 },
    storageState: { cookies: [], origins: [] },
    locale: "pt-BR",
    timezoneId: "America/Sao_Paulo",
    userAgent: PHONE_UA,
  });
  const page = await context.newPage();
  await page.goto(`/p/${token}`);
  await page.waitForLoadState("networkidle");
  return { context, page };
}

async function clientAccepts(page: Page, name: string) {
  await page.getByRole("button", { name: "Aceitar proposta" }).click();
  await page.getByLabel(/^Nome completo/).fill(name);
  await page.getByRole("checkbox", { name: /Li e aceito esta proposta/ }).check();
  await page.getByRole("button", { name: "Aceitar proposta" }).last().click();
  await expect(page.getByText(/Proposta aceita\. A empresa já foi avisada/)).toBeVisible();
}

async function clientAsksAdjust(page: Page, name: string, message: string) {
  await page.getByRole("button", { name: "Pedir ajuste" }).click();
  await page.getByLabel(/^Seu nome/).fill(name);
  await page.getByLabel(/^O que precisa mudar/).fill(message);
  await page.getByRole("button", { name: "Enviar pedido" }).click();
  await expect(page.getByText(/Pedido enviado\. A empresa vai responder/)).toBeVisible();
}

test.describe("compartilhar e acompanhar a proposta", () => {
  test.beforeAll(async ({ browser }) => {
    await saveSession(browser, SESSION, ANA.email, ANA.password);
    await seedCadastros(ANA.orgId);
  });
  test.use({ storageState: SESSION });

  test("link, WhatsApp com mensagem pronta e e-mail de teste; desativar e gerar link novo", async ({
    page,
    browser,
    baseURL,
  }) => {
    const { jobId, quoteId, token } = await issueQuote(page);
    const quotePage = `/servicos/${jobId}/propostas/${quoteId}`;

    // O link que o dono copia é o mesmo que o cliente abre.
    const linkField = page.getByTestId("share-link");
    await expect(linkField).toHaveValue(new RegExp(`/p/${token}$`));
    await expect(page.getByRole("button", { name: "Copiar link" })).toBeVisible();

    // WhatsApp: abre o WhatsApp do dono com a mensagem pronta (nada é enviado pelo app).
    const wa = await page.getByRole("link", { name: "Enviar pelo WhatsApp" }).getAttribute("href");
    expect(wa).toMatch(/^https:\/\/wa\.me\//);
    const waText = decodeURIComponent(wa!.split("?text=")[1]);
    expect(waText).toContain("Segue a proposta");
    expect(waText).toContain("Pulveriza Exemplo MT");
    expect(waText).toContain(`/p/${token}`);

    // E-mail: tela pronta. Em desenvolvimento cai no Mailpit; no build de produção (e na CI) o envio fica desligado.
    const mode = await mailMode(page);
    if (mode === "local") {
      await page.getByLabel(/^E-mail do cliente/).fill("sem-arroba");
      await page.getByRole("button", { name: "Enviar e-mail" }).click();
      await expect(page.getByText("Escreva um e-mail válido.")).toBeVisible();
      const to = `cliente-${Date.now()}@exemplo.local`;
      await page.getByLabel(/^E-mail do cliente/).fill(to);
      await page.getByLabel(/^Recado/).fill("Qualquer dúvida, me chame.");
      await page.getByRole("button", { name: "Enviar e-mail" }).click();
      await expect(page.getByText(/E-mail de teste enviado/)).toBeVisible();
      const html = await waitForMail(to, "Proposta");
      expect(html).toContain(`/p/${token}`);
      expect(html).toContain("Qualquer dúvida, me chame.");
    } else {
      await expect(
        page.getByText(/O envio de e-mail está desligado até você liberar/),
      ).toBeVisible();
      await expect(page.getByRole("button", { name: "Enviar e-mail" })).toBeDisabled();
    }
    await page.screenshot({ path: "test-results/compartilhar-1280.png", fullPage: true });
    await page.setViewportSize({ width: 360, height: 780 });
    await page.screenshot({ path: "test-results/compartilhar-360.png", fullPage: true });
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth),
    ).toBe(true);
    await page.setViewportSize({ width: 1280, height: 900 });

    // Desativar: quem abrir o link vê o aviso; dá para gerar um link novo e o antigo continua morto.
    await page.getByRole("button", { name: "Desativar link" }).click();
    await page.getByRole("dialog").getByRole("button", { name: "Desativar link" }).click();
    await expect(
      page.getByText("Não há link ativo. Gere um link novo para enviar ao cliente."),
    ).toBeVisible();
    const old = await clientVisit(browser, baseURL, token);
    await expect(old.page.getByRole("heading", { name: "Link desativado" })).toBeVisible();
    await old.context.close();

    await page.getByRole("button", { name: "Gerar link novo" }).click();
    await expect(page.getByTestId("share-link")).toBeVisible();
    const newToken = quoteToken(await activeLinkId(quoteId));
    expect(newToken).not.toBe(token);
    await expect(page.getByTestId("share-link")).toHaveValue(new RegExp(`/p/${newToken}$`));
    const fresh = await clientVisit(browser, baseURL, newToken);
    await expect(fresh.page.getByRole("button", { name: "Aceitar proposta" })).toBeVisible();
    await fresh.context.close();
    const stillOld = await clientVisit(browser, baseURL, token);
    await expect(stillOld.page.getByRole("heading", { name: "Link desativado" })).toBeVisible();
    await stillOld.context.close();

    // Histórico: tudo registrado.
    await page.goto(quotePage);
    const history = page.getByTestId("quote-history");
    await expect(history).toContainText("Proposta emitida");
    await expect(history).toContainText("Link desativado");
    await expect(history).toContainText("Link novo gerado");
  });

  test("o aceite aparece no Início e no serviço; aprovar o serviço é um toque; o aviso some depois de visto", async ({
    page,
    browser,
    baseURL,
  }) => {
    const { jobId, quoteId, token } = await issueQuote(page);
    const mode = await mailMode(page);
    const { context, page: client } = await clientVisit(browser, baseURL, token);
    await clientAccepts(client, "João da Silva");
    await context.close();

    // O dono recebe o e-mail de teste (Mailpit, só no app de desenvolvimento) e vê o aviso no Início.
    if (mode === "local") {
      const mail = await waitForMail(ANA.email, "aceitou a proposta", quoteId);
      expect(mail).toContain("João da Silva");
    }
    await page.goto("/inicio");
    const notices = page.getByTestId("quote-notices");
    await expect(notices).toContainText(/João da Silva aceitou a proposta \d{4}/);

    // Na lista do serviço a linha ganha a marca; no serviço, a faixa pede para aprovar (aceite não aprova sozinho).
    await page.goto(`/servicos/${jobId}/propostas`);
    await expect(page.getByText("Aceite novo")).toBeVisible();
    await expect(page.getByTestId("pending-approval")).toContainText(
      /João da Silva aceitou a proposta/,
    );
    const job = (await (await adminRest(`jobs?id=eq.${jobId}&select=status`)).json()) as {
      status: string;
    }[];
    expect(job[0].status).toBe("quoted");

    // Abrir a proposta marca como visto: some do Início e da lista.
    await page.goto(`/servicos/${jobId}/propostas/${quoteId}`);
    await expect(page.getByTestId("quote-history")).toContainText(
      "João da Silva aceitou a proposta",
    );
    await expect(page.getByText("Novo", { exact: true })).toBeVisible();
    await expect(async () => {
      const seen = (await (
        await adminRest(`quote_events?quote_id=eq.${quoteId}&kind=eq.accepted&select=seen_at`)
      ).json()) as { seen_at: string | null }[];
      expect(seen[0].seen_at).not.toBeNull();
    }).toPass();
    await page.goto("/inicio");
    await expect(page.getByTestId("quote-notices")).toHaveCount(0);

    // Um toque aprova o serviço.
    await page.goto(`/servicos/${jobId}/propostas/${quoteId}`);
    await page.waitForLoadState("networkidle");
    await page
      .getByTestId("pending-approval")
      .getByRole("button", { name: "Aprovar o serviço" })
      .click();
    await expect(page.getByTestId("pending-approval")).toHaveCount(0);
    await expect(async () => {
      const after = (await (await adminRest(`jobs?id=eq.${jobId}&select=status`)).json()) as {
        status: string;
      }[];
      expect(after[0].status).toBe("approved");
    }).toPass();
  });

  test("pedido de ajuste avisa o dono; recusar guarda o motivo e a proposta deixa de aceitar", async ({
    page,
    browser,
    baseURL,
  }) => {
    const { jobId, quoteId, token } = await issueQuote(page);
    const mode = await mailMode(page);
    const { context, page: client } = await clientVisit(browser, baseURL, token);
    await clientAsksAdjust(client, "Maria Souza", "Dá para fazer por R$ 115,00 o hectare?");

    if (mode === "local") {
      const mail = await waitForMail(ANA.email, "pediu ajuste", quoteId);
      expect(mail).toContain("Dá para fazer por R$ 115,00 o hectare?");
    }
    await page.goto("/inicio");
    await expect(page.getByTestId("quote-notices")).toContainText(
      /Maria Souza pediu ajuste na proposta \d{4}/,
    );
    await expect(page.getByTestId("quote-notices")).toContainText(
      "Dá para fazer por R$ 115,00 o hectare?",
    );

    await page.goto(`/servicos/${jobId}/propostas`);
    await expect(page.getByText("Pedido de ajuste novo")).toBeVisible();

    await page.goto(`/servicos/${jobId}/propostas/${quoteId}`);
    await page.waitForLoadState("networkidle");
    await expect(page.getByTestId("quote-history")).toContainText("Maria Souza pediu ajuste");
    await expect(page.getByTestId("quote-history")).toContainText(
      "Dá para fazer por R$ 115,00 o hectare?",
    );

    // Recusar exige o motivo.
    await page.getByRole("button", { name: "Marcar como recusada" }).click();
    const dialog = page.getByRole("dialog");
    await expect(dialog.getByRole("button", { name: "Marcar como recusada" })).toBeDisabled();
    await dialog.getByLabel(/^Motivo/).fill("Cliente achou caro");
    await dialog.getByRole("button", { name: "Marcar como recusada" }).click();
    await expect(page.getByText("Proposta marcada como recusada.").first()).toBeVisible();
    await expect(page.getByTestId("quote-history")).toContainText("Marcada como recusada");
    const row = (await (
      await adminRest(`quotes?id=eq.${quoteId}&select=status,reject_reason`)
    ).json()) as { status: string; reject_reason: string }[];
    expect(row[0]).toEqual({ status: "rejected", reject_reason: "Cliente achou caro" });

    // O cliente vê que foi encerrada e não consegue mais aceitar.
    await client.reload();
    await client.waitForLoadState("networkidle");
    await expect(client.getByText(/A empresa marcou esta proposta como encerrada/)).toBeVisible();
    await expect(client.getByRole("button", { name: "Aceitar proposta" })).toHaveCount(0);
    await context.close();
  });
});
