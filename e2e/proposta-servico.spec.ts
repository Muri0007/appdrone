import { expect, test, type Page } from "@playwright/test";
import {
  adminRest,
  ANA,
  giveJobClient,
  saveSession,
  seedCadastros,
  updateSettings,
} from "./helpers";

/*
 * F6 T6.4 – Proposta do serviço: "Fazer proposta" no Resumo, "Antes de emitir" (valor de exemplo bloqueia), prévia que é
 * o mesmo documento do cliente, emissão (número, link, serviço vira Orçado), proposta congelada e nova versão.
 * Banco local. O serviço de exemplo da planilha (200 ha, R$ 120,00/ha) dá R$ 24.000,00.
 */
const SESSION = "test-results/.auth/ana-proposta-servico.json";
test.use({ viewport: { width: 1280, height: 900 } });

async function createJob(page: Page) {
  await page.goto("/servicos");
  await page.getByRole("link", { name: "Novo serviço" }).first().click();
  await page.getByLabel("Cultura").fill("soja");
  await page.getByRole("button", { name: "Criar serviço" }).click();
  await expect(page).toHaveURL(/\/servicos\/[0-9a-f-]+\/editar\/antes/);
}

async function fillExample(page: Page) {
  await page.getByLabel(/^Área a aplicar/).fill("200");
  await page.getByLabel(/^Distância da base até a propriedade/).fill("45");
  await page
    .getByRole("radiogroup", { name: /fornecer os produtos/ })
    .getByText("Não", { exact: true })
    .click();
  await expect(page.getByRole("banner")).toContainText("Salvo");
}

const jobIdOf = (page: Page) => /\/servicos\/([0-9a-f-]{36})/.exec(page.url())![1];
const doc = (page: Page) => page.getByTestId("quote-document");

/** Serviço de exemplo pronto, com cliente e propriedade, aberto no Resumo. Devolve o id do serviço. */
async function readyJob(page: Page): Promise<string> {
  await createJob(page);
  await fillExample(page);
  const id = jobIdOf(page);
  await giveJobClient(ANA.orgId, id);
  await page.goto(`/servicos/${id}/resultado`);
  // Em desenvolvimento a página hidrata depois de carregar: clicar antes não faz nada.
  await page.waitForLoadState("networkidle");
  return id;
}

async function quotesOf(jobId: string) {
  const res = await adminRest(
    `quotes?job_id=eq.${jobId}&select=id,number,version,status,snapshot,valid_until&order=created_at`,
  );
  return (await res.json()) as {
    id: string;
    number: number | null;
    version: number | null;
    status: string;
    snapshot: Record<string, unknown> | null;
    valid_until: string | null;
  }[];
}

test.describe("titular (Ana)", () => {
  test.use({ storageState: SESSION });
  test.beforeAll(async ({ browser }) => {
    await saveSession(browser, SESSION, ANA.email, ANA.password);
  });
  test.beforeEach(async () => {
    await seedCadastros(ANA.orgId);
  });

  test("Resumo tem 'Fazer proposta' como botão principal; lista vazia convida a fazer a primeira", async ({
    page,
  }) => {
    const id = await readyJob(page);
    await expect(page.getByRole("button", { name: "Fazer proposta" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Marcar como orçado" })).toHaveCount(0);
    await page.getByRole("link", { name: "Propostas deste serviço" }).click();
    await expect(page).toHaveURL(new RegExp(`/servicos/${id}/propostas$`));
    await expect(page.getByText(/Nenhuma proposta deste serviço/)).toBeVisible();
    // "Marcar como orçado" continua disponível em "Mais ações".
    await page.goto(`/servicos/${id}/resultado`);
    await page.getByRole("button", { name: "Mais ações" }).click();
    await expect(
      page.getByRole("dialog").getByRole("button", { name: "Marcar como orçado" }),
    ).toBeVisible();
  });

  test("valor de exemplo em uso bloqueia a emissão e leva ao cadastro; confirmar libera", async ({
    page,
  }) => {
    await readyJob(page);
    await adminRest(`org_settings?organization_id=eq.${ANA.orgId}`, {
      method: "PATCH",
      body: JSON.stringify({ example_flags: ["taxPct", "badDebtPct"] }),
    });
    await page.getByRole("button", { name: "Fazer proposta" }).click();
    await expect(page).toHaveURL(/\/propostas\/[0-9a-f-]{36}$/);
    const blockers = page.getByTestId("before-blockers");
    await expect(blockers).toContainText(
      "2 valores de exemplo entram no preço: Parâmetros da empresa",
    );
    await expect(blockers.getByRole("link", { name: "Revisar" })).toHaveAttribute(
      "href",
      "/mais/parametros",
    );
    await expect(page.getByRole("button", { name: "Emitir proposta" })).toBeDisabled();
    // A prévia já mostra o documento (rascunho é livre).
    await expect(doc(page)).toContainText("R$ 24.000,00");

    await adminRest(`org_settings?organization_id=eq.${ANA.orgId}`, {
      method: "PATCH",
      body: JSON.stringify({ example_flags: [] }),
    });
    await page.reload();
    await expect(page.getByTestId("before-ok")).toBeVisible();
    await expect(page.getByRole("button", { name: "Emitir proposta" })).toBeEnabled();
  });

  test("monta, emite, congela e faz nova versão; o cliente nunca vê custo", async ({ page }) => {
    const id = await readyJob(page);
    await page.getByRole("button", { name: "Fazer proposta" }).click();
    await expect(page).toHaveURL(/\/propostas\/[0-9a-f-]{36}$/);

    // Prévia = documento do cliente: a conta à vista e nenhum número interno do caso de ouro.
    await expect(page.getByTestId("before-ok")).toBeVisible();
    await expect(doc(page)).toContainText("200 ha × R$ 120,00 por hectare");
    await expect(doc(page)).toContainText("= R$ 24.000,00");
    await expect(doc(page)).toContainText("Visita técnica prévia");
    const text = (await doc(page).innerText()).replace(/\s/g, " ");
    for (const internal of ["10.780,94", "6.061,80", "25,26", "76,81", "2.281,92"]) {
      expect(text, internal).not.toContain(internal);
    }
    await expect(doc(page)).toContainText("Prévia: ainda não emitida");

    // Escolhas do rascunho: esconder a visita técnica, validade de 10 dias.
    await page.getByRole("checkbox", { name: /Mostrar Visita técnica prévia/ }).uncheck();
    await expect(doc(page)).not.toContainText("Visita técnica prévia");
    await page.getByLabel(/^Validade/).fill("10");
    await expect(doc(page)).toContainText("Esta proposta vale por 10 dias.");
    await expect(page.getByRole("banner")).toContainText("Salvo");

    await page.getByRole("button", { name: "Emitir proposta" }).click();
    await expect(page.getByText(/Proposta \d{4} emitida\./).first()).toBeVisible();
    await expect(page.getByRole("heading", { name: /Proposta \d{4}, versão 1/ })).toBeVisible();
    await expect(doc(page)).toContainText("Válida até");
    await expect(page.getByText(/já foi emitida e não muda mais/)).toBeVisible();

    let rows = await quotesOf(id);
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({ status: "issued", version: 1 });
    expect(rows[0].number).toBeGreaterThan(0);
    const firstNumber = rows[0].number!;
    expect(JSON.stringify(rows[0].snapshot)).toContain("24000");
    expect(JSON.stringify(rows[0].snapshot)).not.toMatch(/10780|6061|25\.26/);
    // Serviço em Rascunho foi orçado junto com a emissão, e há um link ativo.
    const job = (await (await adminRest(`jobs?id=eq.${id}&select=status`)).json()) as {
      status: string;
    }[];
    expect(job[0].status).toBe("quoted");
    const links = (await (
      await adminRest(`public_links?quote_id=eq.${rows[0].id}&select=token_hash,revoked_at`)
    ).json()) as { token_hash: string; revoked_at: string | null }[];
    expect(links).toHaveLength(1);
    expect(links[0].token_hash).toMatch(/^[0-9a-f]{64}$/);

    // PDF A4: abre pelo botão, é um PDF de verdade e só entra quem está logado.
    const pdfLink = page.getByRole("link", { name: "Baixar PDF" });
    await expect(pdfLink).toHaveAttribute("href", new RegExp(`/propostas/${rows[0].id}/pdf$`));
    const pdf = await page.request.get(`/servicos/${id}/propostas/${rows[0].id}/pdf`);
    expect(pdf.status()).toBe(200);
    expect(pdf.headers()["content-type"]).toBe("application/pdf");
    expect(pdf.headers()["content-disposition"]).toContain(
      `proposta-${String(firstNumber).padStart(4, "0")}-v1.pdf`,
    );
    expect(pdf.headers()["cache-control"]).toContain("no-store");
    const pdfBytes = await pdf.body();
    expect(pdfBytes.subarray(0, 5).toString()).toBe("%PDF-");
    expect(pdfBytes.length).toBeGreaterThan(5000);
    const anon = await page
      .context()
      .browser()!
      .newContext({
        baseURL: page.url().split("/servicos")[0],
        storageState: { cookies: [], origins: [] }, // sem a sessão do teste
      });
    const denied = await anon.request.get(`/servicos/${id}/propostas/${rows[0].id}/pdf`, {
      maxRedirects: 0,
    });
    expect([302, 303, 307, 308]).toContain(denied.status());
    expect(denied.headers()["location"]).toContain("/entrar");
    await anon.close();

    // Congelada: mudar um parâmetro depois não muda a proposta emitida.
    await updateSettings(ANA.orgId, { taxPct: 0.2 });
    await page.reload();
    await expect(doc(page)).toContainText("= R$ 24.000,00");

    // Nova versão: mesmo número, versão 2; a primeira vira "Substituída".
    await page.getByRole("button", { name: "Nova versão" }).click();
    await expect(page).toHaveURL(/\/propostas\/[0-9a-f-]{36}$/);
    await expect(
      page.getByTestId("before-ok").or(page.getByTestId("before-blockers")),
    ).toBeVisible();
    await expect(
      page.getByRole("checkbox", { name: /Mostrar Visita técnica prévia/ }),
    ).not.toBeChecked();
    await page.getByRole("button", { name: "Emitir proposta" }).click();
    await expect(page.getByRole("heading", { name: /Proposta \d{4}, versão 2/ })).toBeVisible();
    rows = await quotesOf(id);
    expect(rows.map((r) => [r.number, r.version, r.status])).toEqual([
      [firstNumber, 1, "superseded"],
      [firstNumber, 2, "issued"],
    ]);

    await page.getByRole("link", { name: "Propostas deste serviço" }).click();
    const list = page.getByRole("list").filter({ hasText: "versão 2" });
    await expect(list).toContainText("Substituída");
    await expect(list).toContainText("Emitida");
  });

  test("no celular (360 px): abas Editar e Prévia, botão de emitir fixo e sem rolagem lateral", async ({
    page,
  }) => {
    await readyJob(page);
    await page.setViewportSize({ width: 360, height: 780 });
    await page.getByRole("button", { name: "Fazer proposta" }).click();
    await expect(page).toHaveURL(/\/propostas\/[0-9a-f-]{36}$/);
    await expect(page.getByRole("tab", { name: "Editar" })).toHaveAttribute(
      "aria-selected",
      "true",
    );
    await expect(doc(page)).toBeHidden();
    await expect(page.getByRole("button", { name: "Emitir proposta" })).toBeVisible();
    await page.getByRole("tab", { name: "Prévia" }).click();
    await expect(doc(page)).toBeVisible();
    await expect(page.getByRole("button", { name: "Emitir proposta" })).toBeVisible();
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
    await page.screenshot({ path: "test-results/proposta-editor-previa-360.png", fullPage: true });
    await page.getByRole("tab", { name: "Editar" }).click();
    await page.screenshot({ path: "test-results/proposta-editor-editar-360.png", fullPage: true });
  });
});
