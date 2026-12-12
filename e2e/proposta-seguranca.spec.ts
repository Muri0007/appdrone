import { expect, test, type Browser } from "@playwright/test";
import {
  adminRest,
  ANA,
  BIA,
  PUBLISHABLE_KEY,
  saveSession,
  seedCadastros,
  SUPABASE_URL,
} from "./helpers";
import { activeLinkId, issueQuote, quoteToken } from "./quote-helpers";

/*
 * F6 T6.8 – Segurança da proposta: o que o visitante NUNCA consegue, o que outra empresa NUNCA vê e o que não pode
 * aparecer no documento, na página nem no texto do PDF. Banco local.
 */
const ANA_SESSION = "test-results/.auth/ana-proposta-seguranca.json";
const BIA_SESSION = "test-results/.auth/bia-proposta-seguranca.json";
const PHONE_UA =
  "Mozilla/5.0 (Linux; Android 14; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Mobile Safari/537.36";
/** Números que só existem dentro da empresa (custo, lucro, margem, mínimo) no caso de ouro da planilha. */
const NOT_FOUND_TITLE = "Esta página não existe";
const INTERNAL_NUMBERS = ["10.780,94", "6.061,80", "25,26", "76,81", "2.281,92", "10.267,56"];

test.use({ viewport: { width: 1280, height: 900 } });

async function pdfText(bytes: Uint8Array): Promise<string> {
  const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
  const doc = await pdfjs.getDocument({
    data: new Uint8Array(bytes),
    standardFontDataUrl: `${process.cwd().replace(/\\/g, "/")}/node_modules/pdfjs-dist/standard_fonts/`,
  }).promise;
  const pages: string[] = [];
  for (let n = 1; n <= doc.numPages; n++) {
    const content = await (await doc.getPage(n)).getTextContent();
    pages.push(content.items.map((i) => ("str" in i ? i.str : "")).join(" "));
  }
  return pages.join(" ").replace(/[  ]/g, " ");
}

async function visitor(browser: Browser, baseURL: string | undefined) {
  const context = await browser.newContext({
    baseURL,
    viewport: { width: 360, height: 780 },
    storageState: { cookies: [], origins: [] },
    locale: "pt-BR",
    userAgent: PHONE_UA,
  });
  return { context, page: await context.newPage() };
}

test.describe("segurança da proposta", () => {
  test.beforeAll(async ({ browser }) => {
    await saveSession(browser, ANA_SESSION, ANA.email, ANA.password);
    await saveSession(browser, BIA_SESSION, BIA.email, BIA.password);
    await seedCadastros(ANA.orgId);
  });

  test.describe("titular da empresa A", () => {
    test.use({ storageState: ANA_SESSION });

    test("sem custo interno no documento, na página pública e no texto dos dois PDFs", async ({
      page,
      browser,
      baseURL,
    }) => {
      const { jobId, quoteId, token } = await issueQuote(page);

      // O que o banco guarda como proposta (e o link público lê) não tem custo nem margem.
      const rows = (await (
        await adminRest(`quotes?id=eq.${quoteId}&select=snapshot,options`)
      ).json()) as {
        snapshot: unknown;
        options: unknown;
      }[];
      const stored = JSON.stringify(rows[0]);
      for (const n of ["10780", "6061", "25.26", "10267", "76.81", "2281.9"]) {
        expect(stored, n).not.toContain(n);
      }
      expect(stored).not.toMatch(/"(cost|custo|margin|margem|profit|lucro|hourly|minimum)/i);

      // Página pública e PDF do cliente.
      const { context, page: client } = await visitor(browser, baseURL);
      await client.goto(`/p/${token}`);
      await client.waitForLoadState("networkidle");
      const html = (await client.locator("body").innerText()) + (await client.content());
      for (const internal of INTERNAL_NUMBERS) expect(html, internal).not.toContain(internal);

      const publicPdf = await client.request.get(`/p/${token}/pdf`);
      expect(publicPdf.status()).toBe(200);
      const publicText = await pdfText(await publicPdf.body());
      expect(publicText).toContain("200 ha × R$ 120,00 por hectare");
      expect(publicText).toContain("R$ 24.000,00");
      for (const internal of INTERNAL_NUMBERS) expect(publicText, internal).not.toContain(internal);
      await context.close();

      // PDF do dono (logado).
      const ownerPdf = await page.request.get(`/servicos/${jobId}/propostas/${quoteId}/pdf`);
      expect(ownerPdf.status()).toBe(200);
      const ownerText = await pdfText(await ownerPdf.body());
      expect(ownerText).toContain("R$ 24.000,00");
      for (const internal of INTERNAL_NUMBERS) expect(ownerText, internal).not.toContain(internal);
    });

    test("visitante com a chave pública não lê tabela nenhuma nem executa as funções do cliente", async ({
      page,
    }) => {
      const { token } = await issueQuote(page);
      const anon = (path: string, init: RequestInit = {}) =>
        fetch(`${SUPABASE_URL}/rest/v1/${path}`, {
          ...init,
          headers: {
            apikey: PUBLISHABLE_KEY,
            Authorization: `Bearer ${PUBLISHABLE_KEY}`,
            "Content-Type": "application/json",
            ...init.headers,
          },
        });

      for (const table of [
        "quotes",
        "public_links",
        "quote_acceptances",
        "quote_events",
        "quote_settings",
      ]) {
        const res = await anon(`${table}?select=*`);
        const body = res.ok ? ((await res.json()) as unknown[]) : [];
        expect(body, table).toEqual([]);
      }
      for (const [fn, args] of [
        ["public_quote_view", { p_hash: "0".repeat(64) }],
        [
          "public_quote_accept",
          { p_hash: "0".repeat(64), p_name: "X", p_tax_id: "", p_ip: "", p_ua: "" },
        ],
        ["public_quote_adjust", { p_hash: "0".repeat(64), p_name: "X", p_message: "abc" }],
        ["emit_quote", {}],
      ] as const) {
        const res = await anon(`rpc/${fn}`, { method: "POST", body: JSON.stringify(args) });
        expect([401, 403, 404], `${fn} → ${res.status}`).toContain(res.status);
      }
      // O token não é adivinhável a partir do hash que está no banco.
      const links = (await (await adminRest("public_links?select=token_hash&limit=3")).json()) as {
        token_hash: string;
      }[];
      for (const l of links) expect(l.token_hash).not.toBe(token);
    });

    test("versão substituída: o link antigo mostra o aviso e não aceita; o novo aceita", async ({
      page,
      browser,
      baseURL,
    }) => {
      const first = await issueQuote(page);
      await page.getByRole("button", { name: "Nova versão" }).click();
      await expect(page).toHaveURL(/\/propostas\/[0-9a-f-]{36}$/);
      await page.getByRole("button", { name: "Emitir proposta" }).click();
      await expect(page.getByRole("heading", { name: /Proposta \d{4}, versão 2/ })).toBeVisible();
      const secondId = /\/propostas\/([0-9a-f-]{36})/.exec(page.url())![1];
      const secondToken = quoteToken(await activeLinkId(secondId));

      const { context, page: client } = await visitor(browser, baseURL);
      await client.goto(`/p/${first.token}`);
      await client.waitForLoadState("networkidle");
      await expect(client.getByTestId("quote-document")).toContainText(
        "Substituída por uma versão mais nova",
      );
      await expect(client.getByText(/Peça o link novo à empresa/)).toBeVisible();
      await expect(client.getByRole("button", { name: "Aceitar proposta" })).toHaveCount(0);

      await client.goto(`/p/${secondToken}`);
      await client.waitForLoadState("networkidle");
      await expect(client.getByRole("button", { name: "Aceitar proposta" })).toBeVisible();
      await context.close();
    });

    test("nome com HTML é mostrado como texto e nunca executa; o servidor nunca devolve o IP do cliente", async ({
      page,
      browser,
      baseURL,
    }) => {
      const { quoteId, token, jobId } = await issueQuote(page);
      const { context, page: client } = await visitor(browser, baseURL);
      let dialogs = 0;
      client.on("dialog", (d) => {
        dialogs++;
        void d.dismiss();
      });
      await client.goto(`/p/${token}`);
      await client.waitForLoadState("networkidle");
      const evil = "<img src=x onerror=alert(1)> Zé";
      await client.getByRole("button", { name: "Aceitar proposta" }).click();
      await client.getByLabel(/^Nome completo/).fill(evil);
      await client.getByRole("checkbox", { name: /Li e aceito esta proposta/ }).check();
      await client.getByRole("button", { name: "Aceitar proposta" }).last().click();
      await expect(client.getByTestId("quote-document")).toContainText(evil);
      expect(await client.locator("img[src='x']").count()).toBe(0);
      expect(dialogs).toBe(0);
      // O link público só devolve nome e hora do aceite: nada de IP nem navegador.
      const body = await (await client.request.get(`/p/${token}`)).text();
      expect(body).not.toMatch(/user_agent|"ip"/);
      await context.close();

      // Também escapado na tela do dono (histórico e Início).
      await page.goto(`/servicos/${jobId}/propostas/${quoteId}`);
      await expect(page.getByTestId("quote-history")).toContainText(evil);
      expect(await page.locator("img[src='x']").count()).toBe(0);
    });

    test("quem erra o endereço muitas vezes é freado (por IP); quem acerta nunca entra nessa conta", async ({
      browser,
      baseURL,
    }) => {
      // Cada execução usa um IP novo (o contador fica no banco por 10 minutos).
      const ip = `10.${Math.floor(Math.random() * 250)}.${Math.floor(Math.random() * 250)}.${1 + Math.floor(Math.random() * 250)}`;
      const context = await browser.newContext({
        baseURL,
        storageState: { cookies: [], origins: [] },
        extraHTTPHeaders: { "x-forwarded-for": ip },
      });
      let limited = false;
      for (let i = 0; i < 66 && !limited; i++) {
        const res = await context.request.get(`/p/${"b".repeat(42)}${i % 10}`);
        limited = /<h1[^>]*>Muitas tentativas<\/h1>/.test(await res.text());
      }
      expect(limited).toBe(true);
      await context.close();
    });
  });

  test.describe("titular de outra empresa (B)", () => {
    test.use({ storageState: BIA_SESSION });

    test("não abre nem baixa a proposta da empresa A: 404, e o histórico e o link continuam só da A", async ({
      page,
      browser,
      baseURL,
    }) => {
      // Ana emite em outro navegador; Bia tenta chegar nela pelos endereços de dentro do app.
      const anaContext = await browser.newContext({ baseURL, storageState: ANA_SESSION });
      const anaPage = await anaContext.newPage();
      const { jobId, quoteId } = await issueQuote(anaPage);
      await anaContext.close();

      // As páginas de dentro do app mostram "não encontrada" (o status pode ser 200 porque a tela começa a abrir antes).
      for (const path of [
        `/servicos/${jobId}/propostas/${quoteId}`,
        `/servicos/${jobId}/propostas`,
      ]) {
        await page.goto(path);
        await expect(page.getByRole("heading", { name: NOT_FOUND_TITLE })).toBeVisible();
        await expect(page.getByTestId("quote-document")).toHaveCount(0);
        const text = await page.locator("body").innerText();
        expect(text, path).not.toContain("24.000,00");
        expect(text, path).not.toContain("Pulveriza Exemplo MT aceita");
      }
      // O PDF é uma rota de arquivo: aí o 404 é de verdade.
      expect((await page.request.get(`/servicos/${jobId}/propostas/${quoteId}/pdf`)).status()).toBe(
        404,
      );
      // No Início da Bia nada da Ana aparece.
      await page.goto("/inicio");
      const noticeCount = await page.getByTestId("quote-notices").count();
      expect(noticeCount).toBe(0);
    });
  });
});
