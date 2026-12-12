import { expect, test, type Page } from "@playwright/test";
import { ANA, giveJobClient, saveSession, seedCadastros, updateSettings } from "./helpers";

/*
 * F5 T5.11 – Serviço: assistente Antes/Durante/Após, conta ao vivo e salvamento automático.
 * O serviço de exemplo da planilha (200 ha, 45 km, 1 drone) tem de dar os mesmos números do motor (F3).
 */
const SESSION = "test-results/.auth/ana-servicos.json";
test.use({ viewport: { width: 1280, height: 900 } });

const panel = (page: Page) => page.getByRole("complementary", { name: "Resultado" });

async function createJob(page: Page, crop = "soja") {
  await page.goto("/servicos");
  await page.getByRole("link", { name: "Novo serviço" }).first().click();
  await page.getByLabel("Cultura").fill(crop);
  await page.getByRole("button", { name: "Criar serviço" }).click();
  await expect(page).toHaveURL(/\/servicos\/[0-9a-f-]+\/editar\/antes/);
}

/** Preenche o que a planilha de exemplo traz e o primeiro serviço deixa vazio: área, distância e produtos. */
async function fillExample(page: Page) {
  await page.getByLabel(/^Área a aplicar/).fill("200");
  await page.getByLabel(/^Distância da base até a propriedade/).fill("45");
  await page
    .getByRole("radiogroup", { name: /fornecer os produtos/ })
    .getByText("Não", { exact: true })
    .click();
}

const jobId = (page: Page) => /\/servicos\/([0-9a-f-]{36})/.exec(page.url())![1];
/** Espera a tela recarregar com a situação nova (o toast aparece antes do recarregamento). */
/** Muda a situação pelo "Mais ações" (no Resumo, o botão principal é "Fazer proposta"). */
async function moveVia(page: Page, label: string) {
  await page.getByRole("button", { name: "Mais ações" }).click();
  await page.getByRole("dialog").getByRole("button", { name: label }).click();
}

const expectStatus = (page: Page, label: string) =>
  expect(page.getByRole("heading", { level: 1 }).locator("..")).toContainText(label);
const moreActions = (page: Page) => page.getByRole("button", { name: "Mais ações" });

test.describe("titular (Ana)", () => {
  test.use({ storageState: SESSION });
  test.beforeAll(async ({ browser }) => {
    await saveSession(browser, SESSION, ANA.email, ANA.password);
  });
  test.beforeEach(async () => {
    await seedCadastros(ANA.orgId);
  });

  test("lista vazia convida a criar o primeiro serviço", async ({ page }) => {
    await page.goto("/servicos");
    await expect(page.getByRole("heading", { name: "Nenhum serviço ainda" })).toBeVisible();
    await expect(page.getByRole("link", { name: "Novo serviço" }).first()).toBeEnabled();
  });

  test("serviço de exemplo: sem preço enquanto faltam campos, depois R$ 119,32/ha e R$ 120,00", async ({
    page,
  }) => {
    await createJob(page);
    await expect(panel(page)).toContainText("Faltam 3 campos");
    await expect(panel(page)).not.toContainText("NaN");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("soja");

    await fillExample(page);
    // Os números do motor (F3): etapas, custo total, sugerido, adotado, lucro e margem.
    await expect(panel(page)).toContainText("R$ 120,00");
    await expect(panel(page)).toContainText("R$ 119,32");
    await expect(panel(page)).toContainText("R$ 76,81");
    await expect(panel(page)).toContainText("R$ 10.780,94");
    await expect(panel(page)).toContainText("R$ 2.281,92");
    await expect(panel(page)).toContainText("R$ 6.061,80");
    await expect(panel(page)).toContainText("25,26%");
    await expect(panel(page)).toContainText("R$ 3.421,61");
    await expect(panel(page)).toContainText("R$ 5.546,35");
    await expect(panel(page)).toContainText("R$ 1.299,60");
    // O topo mostra o preço por hectare sempre.
    await expect(page.getByRole("banner")).toContainText("R$ 120,00");
  });

  test("salva sozinho: recarregar a página mantém o que foi digitado", async ({ page }) => {
    await createJob(page);
    await fillExample(page);
    await expect(page.getByRole("banner")).toContainText("Salvo");
    await page.reload();
    await expect(page.getByLabel(/^Área a aplicar/)).toHaveValue("200");
    await expect(page.getByLabel(/^Distância da base até a propriedade/)).toHaveValue("45");
    await expect(panel(page)).toContainText("R$ 120,00");
    // A lista mostra o preço guardado.
    await page.goto("/servicos");
    await expect(page.getByRole("link", { name: /soja/ })).toContainText("R$ 119,32 por ha");
  });

  test("mudar o veículo nos cadastros muda o preço do serviço aberto (avisa e atualiza)", async ({
    page,
  }) => {
    await createJob(page);
    await fillExample(page);
    await expect(panel(page)).toContainText("R$ 119,32");
    await expect(page.getByRole("banner")).toContainText("Salvo");
    // Combustível do veículo mais caro nos Parâmetros.
    await updateSettings(ANA.orgId, { vehicleFuelPrice: 12.8 });
    await page.reload();
    await expect(panel(page)).not.toContainText("R$ 119,32");
    await expect(page.locator("main")).toContainText("O preço mudou de R$ 119,32 para");
    await page.getByRole("button", { name: "Atualizar" }).click();
    await expect(page.getByText(/O preço mudou/)).toBeHidden();
  });

  test("compras: mudar o preço de um item muda o total e o preço por hectare", async ({ page }) => {
    await createJob(page);
    await fillExample(page);
    await page.getByRole("link", { name: /Compras/ }).click();
    await expect(page.getByText("Total previsto")).toBeVisible();
    const before = await panel(page).innerText();
    await page.getByLabel("Preço unitário").first().fill("450");
    await expect(page.getByRole("banner")).toContainText("Salvo");
    expect(await panel(page).innerText()).not.toBe(before);
    // Item novo sem nome não é salvo; com nome entra na lista.
    await page.getByRole("button", { name: "Adicionar item" }).click();
    await page.getByLabel("Item", { exact: true }).last().fill("Pilha extra");
    await expect(page.getByRole("banner")).toContainText("Salvo");
    await page.reload();
    await expect(page.getByLabel("Item", { exact: true }).last()).toHaveValue("Pilha extra");
  });

  test("resumo: régua com as 3 marcas, partes que fecham com o preço e preço a praticar", async ({
    page,
  }) => {
    await createJob(page);
    await fillExample(page);
    await page.getByRole("link", { name: "Resumo" }).click();
    const ruler = page.getByTestId("price-ruler");
    await expect(ruler).toContainText("Mínimo");
    await expect(ruler).toContainText("R$ 76,81");
    await expect(ruler).toContainText("Sugerido");
    await expect(ruler).toContainText("R$ 119,32");
    await expect(ruler).toContainText("Você cobra");
    await expect(ruler).toContainText("R$ 120,00");
    await expect(page.getByText("Automático: R$ 120,00 por hectare")).toBeVisible();
    await expect(page.locator('[data-part="profit"]')).toContainText("R$ 30,31");

    // Cobrar menos que o sugerido: alerta de margem.
    await page.getByLabel(/^Preço a praticar/).fill("100");
    await expect(page.getByText("abaixo da margem pedida").first()).toBeVisible();
    await expect(ruler).toContainText("R$ 100,00");
    // Por que este valor?
    await page.getByRole("button", { name: /Por que este valor\? Planejamento/ }).click();
    await expect(page.getByRole("dialog")).toContainText("horas de planejamento");
  });

  test("situação: orçar pede cliente; aprovar, começar e concluir travam o previsto; histórico guarda tudo", async ({
    page,
  }) => {
    await createJob(page);
    await fillExample(page);
    await expect(page.getByRole("banner")).toContainText("Salvo");
    await page.getByRole("link", { name: "Resumo" }).click();

    // Sem cliente e propriedade, não dá para orçar: o aviso leva à escolha.
    // (O botão principal do Resumo é "Fazer proposta"; orçar e aprovar ficam em "Mais ações".)
    await moveVia(page, "Marcar como orçado");
    await expect(page.getByRole("alert").filter({ hasText: /cliente/i })).toBeVisible();
    await expect(page.getByRole("link", { name: "Escolher cliente e propriedade" })).toBeVisible();

    await giveJobClient(ANA.orgId, jobId(page));
    await page.reload();
    await moveVia(page, "Marcar como orçado");
    await expect(page.getByText("Situação mudada para Orçado.")).toBeVisible();
    await expectStatus(page, "Orçado");

    await moveVia(page, "Aprovar o serviço");
    await expect(page.getByText("Situação mudada para Aprovado.")).toBeVisible();
    await expectStatus(page, "Aprovado");
    await page.getByRole("button", { name: "Começar o serviço" }).click();
    await page.getByRole("dialog").getByRole("button", { name: "Confirmar" }).click();
    await expect(page.getByText("Situação mudada para Em andamento.")).toBeVisible();
    await expectStatus(page, "Em andamento");

    // Em andamento: o previsto fica travado.
    await page.getByRole("link", { name: /Antes/ }).first().click();
    await expect(page.getByLabel(/^Área a aplicar/)).toBeDisabled();

    await page.getByRole("link", { name: "Resumo" }).click();
    await page.getByRole("button", { name: "Concluir o serviço" }).click();
    await page.getByRole("dialog").getByRole("button", { name: "Confirmar" }).click();
    await expect(page.getByText("Situação mudada para Concluído.")).toBeVisible();
    await expectStatus(page, "Concluído");

    // O preço do serviço concluído é o da foto da aprovação.
    await expect(panel(page)).toContainText("R$ 120,00");

    // Voltar pede motivo.
    await moreActions(page).click();
    await page.getByRole("button", { name: "Voltar para em andamento" }).click();
    const confirm = page.getByRole("button", { name: "Confirmar" });
    await expect(confirm).toBeDisabled();
    await page.getByLabel("Motivo").fill("Faltou lançar o combustível");
    await confirm.click();
    await expect(page.getByText("Situação mudada para Em andamento.")).toBeVisible();
    await expectStatus(page, "Em andamento");

    await moreActions(page).click();
    await page.getByRole("link", { name: "Ver o histórico" }).click();
    const history = page.getByRole("region", { name: "Histórico" });
    await expect(history).toContainText("Mudou de Rascunho para Orçado");
    await expect(history).toContainText("Mudou de Concluído para Em andamento");
    await expect(history).toContainText("Motivo: Faltou lançar o combustível");
  });

  test("imprevistos: registrar, corrigir e excluir", async ({ page }) => {
    await createJob(page);
    await fillExample(page);
    await page.getByRole("link", { name: "Resumo" }).click();
    await page.getByRole("link", { name: "Imprevistos" }).click();
    await expect(page.getByText("Nenhum imprevisto registrado.")).toBeVisible();

    await page.getByRole("button", { name: "Registrar imprevisto" }).click();
    await page.getByRole("button", { name: "Salvar" }).click();
    await expect(page.getByText("Diga o que foi.")).toBeVisible();
    await page.getByLabel("O que foi").fill("Hélice quebrada");
    await page.getByLabel("Valor").fill("350");
    await page.getByRole("button", { name: "Salvar" }).click();
    await expect(page.getByText("Imprevisto salvo.")).toBeVisible();
    await expect(page.getByRole("button", { name: "Abrir Hélice quebrada" })).toContainText(
      "R$ 350,00",
    );
    await expect(page.getByText("Total de imprevistos").locator("..")).toContainText("R$ 350,00");

    await page.getByRole("button", { name: "Abrir Hélice quebrada" }).click();
    await page.getByLabel("Valor").fill("420");
    await page.getByRole("button", { name: "Salvar" }).click();
    await expect(page.getByText("Total de imprevistos").locator("..")).toContainText("R$ 420,00");

    await page.getByRole("button", { name: "Abrir Hélice quebrada" }).click();
    await page.getByRole("button", { name: "Excluir imprevisto" }).click();
    await page.getByRole("button", { name: "Excluir mesmo" }).click();
    await expect(page.getByText("Nenhum imprevisto registrado.")).toBeVisible();
  });

  test("cenários: grades com a célula do serviço, cenário guardado e conta do motor", async ({
    page,
  }) => {
    await createJob(page);
    await page.goto(page.url().replace(/\/editar\/antes.*/, "/cenarios"));
    await expect(page.getByText("Complete o serviço para ver os cenários.")).toBeVisible();

    await page.goBack();
    await fillExample(page);
    await expect(page.getByRole("banner")).toContainText("Salvo");
    await page.goto(page.url().replace(/\/editar\/antes.*/, "/cenarios"));

    // Começa pelos números do serviço: mesmo preço sugerido.
    const result = page.getByTestId("scenario-result");
    await expect(result).toContainText("R$ 119,32");
    await expect(result).toContainText("Igual ao preço sugerido do serviço");
    // A célula deste serviço existe em cada grade (200 ha × 45 km etc.).
    await expect(page.getByRole("cell", { name: /este serviço/ })).toHaveCount(3);
    await expect(page.getByRole("table", { name: "Quanto cobrar por hectare" })).toContainText(
      "R$ 119,32",
    );

    // Área maior dilui o custo fixo: o preço por hectare cai.
    await page.getByLabel(/^Área/).first().fill("1000");
    await expect(result).toContainText("a menos por hectare");
    await page.getByLabel("Nome do cenário").fill("Safra grande");
    await page.getByRole("button", { name: "Guardar este cenário" }).click();
    await expect(page.getByText("Cenário guardado.")).toBeVisible();
    await expect(page.getByRole("row", { name: /Safra grande/ })).toContainText("1.000 ha");

    await page.reload();
    await expect(page.getByRole("row", { name: /Safra grande/ })).toBeVisible();
    await expect(page.getByLabel(/^Área/).first()).toHaveValue("1.000");
    await page.getByRole("button", { name: "Voltar aos números do serviço" }).click();
    await expect(result).toContainText("Igual ao preço sugerido do serviço");
  });

  test("duplicar, arquivar e excluir rascunho", async ({ page }) => {
    await createJob(page);
    await fillExample(page);
    await expect(page.getByRole("banner")).toContainText("Salvo");

    await moreActions(page).click();
    await page.getByRole("button", { name: "Duplicar o serviço" }).click();
    await expect(page).toHaveURL(/\/editar\/antes/);
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Cópia de");
    // A cópia leva os números do original.
    await expect(page.getByLabel(/^Área a aplicar/)).toHaveValue("200");

    await moreActions(page).click();
    await page.getByRole("button", { name: "Arquivar" }).click();
    await expect(page.getByText("Serviço arquivado.")).toBeVisible();

    await page.goto("/servicos");
    await expect(page.getByRole("link", { name: /Cópia de/ })).toHaveCount(0);
    await page.getByLabel("Mostrar arquivados").click();
    await expect(page.getByRole("link", { name: /Cópia de/ })).toBeVisible();

    await page.getByRole("link", { name: /Cópia de/ }).click();
    await moreActions(page).click();
    await page.getByRole("button", { name: "Excluir rascunho" }).click();
    await page.getByRole("button", { name: "Excluir mesmo" }).click();
    await expect(page).toHaveURL(/\/servicos$/);
    await expect(page.getByRole("link", { name: /Cópia de/ })).toHaveCount(0);
  });
});
