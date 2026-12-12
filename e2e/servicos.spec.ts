import { expect, test, type Page } from "@playwright/test";
import { ANA, saveSession, seedCadastros, updateSettings } from "./helpers";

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
});
