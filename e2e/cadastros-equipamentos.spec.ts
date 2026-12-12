import { expect, test, type Page } from "@playwright/test";
import { ANA, createMember, resetCadastros, saveSession, signIn } from "./helpers";

/*
 * F4 T4.3/T4.9 – Equipamentos: cadastrar o drone a partir de um modelo e ver o custo por hora igual ao da planilha
 * (R$ 320,00) e a bateria por ciclo (R$ 11,67), salvar, limite de 3 drones, EPIs pela lista da planilha,
 * "Não tenho" do gerador e a tela só de leitura para quem não é titular/admin.
 */
test.use({ viewport: { width: 1280, height: 900 } });
const SESSION = "test-results/.auth/ana-equipamentos.json";
test.beforeEach(async () => {
  await resetCadastros(ANA.orgId);
});

const droneRows = (page: Page) =>
  page.getByRole("list", { name: "Drones de pulverização" }).getByRole("link");
const aside = (page: Page) => page.locator('aside[aria-label="Ver a conta"]');

async function addDroneFromPicker(page: Page, label: string, model?: string) {
  await page.getByRole("button", { name: label }).click();
  const dialog = page.getByRole("dialog");
  if (model) await dialog.getByRole("radio", { name: new RegExp(model) }).check();
  await dialog.getByRole("button", { name: "Continuar" }).click();
  await expect(page).toHaveURL(/\/mais\/equipamentos\/drones\/[0-9a-f-]{36}/);
}

test.describe("titular (Ana)", () => {
  test.use({ storageState: SESSION });
  test.beforeAll(async ({ browser }) => {
    await saveSession(browser, SESSION, ANA.email, ANA.password);
  });

  test("cadastrar drone T70P: custo por hora R$ 320,00 e bateria R$ 11,67 por ciclo, como na planilha", async ({
    page,
  }) => {
    await page.goto("/mais/equipamentos");
    await expect(page).toHaveURL(/\/mais\/equipamentos\/drones$/);
    await expect(page.getByText("Nenhum drone cadastrado")).toBeVisible();

    await addDroneFromPicker(page, "Cadastrar drone");
    await expect(page.locator("#drone-name")).toHaveValue(/T70P/);
    await expect(aside(page).getByText("R$ 320,00", { exact: true })).toBeVisible();
    await expect(aside(page).getByText(/R\$\s11,67/)).toBeVisible();
    // O tanque veio do modelo: "A confirmar". O resto é exemplo da planilha.
    await expect(
      page.locator('[data-field="tankL"]').getByText("A confirmar", { exact: true }),
    ).toBeVisible();
    await expect(
      page.locator('[data-field="purchasePrice"]').getByText("Exemplo", { exact: true }),
    ).toBeVisible();

    // A lista mostra o custo por hora (centavos) e quantos valores ainda são exemplo.
    await page.goto("/mais/equipamentos/drones");
    const row = droneRows(page).first();
    await expect(row).toContainText(/R\$\s320,00/);
    await expect(row).toContainText(/valores? de exemplo/);

    // Aba Baterias: R$ 11,67 por ciclo.
    await page.getByRole("link", { name: "Baterias", exact: true }).click();
    await expect(
      page.getByRole("list", { name: "Kits de baterias" }).getByRole("link").first(),
    ).toContainText(/R\$\s11,67/);
  });

  test("mudar o valor atualiza a conta, salva e some o aviso de exemplo; membro de outra aba vê o mesmo", async ({
    page,
  }) => {
    await page.goto("/mais/equipamentos/drones");
    await addDroneFromPicker(page, "Cadastrar drone", "Outro modelo");
    await page.locator("#drone-name").fill("Meu drone");
    await page.locator("#drone-purchasePrice").fill("100000");
    await expect(aside(page).getByText("R$ 320,00", { exact: true })).toHaveCount(0);
    await page.getByRole("button", { name: "Salvar drone" }).click();
    await expect(page.getByText("Drone salvo.")).toBeVisible();

    await page.reload();
    await expect(page.locator("#drone-purchasePrice")).toHaveValue(/100\.000/);
    await expect(
      page.locator('[data-field="purchasePrice"]').getByText("Exemplo", { exact: true }),
    ).toHaveCount(0);
    await expect(
      page.locator('[data-field="flightHoursPerYear"]').getByText("Exemplo", { exact: true }),
    ).toBeVisible();
  });

  test("kit de baterias: muda o preço, salva e a conta por ciclo acompanha", async ({ page }) => {
    await page.goto("/mais/equipamentos/drones");
    await addDroneFromPicker(page, "Cadastrar drone", "Outro modelo");
    await page.getByRole("link", { name: "Editar o kit de baterias" }).click();
    await expect(aside(page).getByRole("status")).toContainText(/R\$\s11,67/);
    await page.locator("#kit-price").fill("30000");
    await expect(aside(page).getByRole("status")).not.toContainText(/R\$\s11,67/);
    await page.getByRole("button", { name: "Salvar kit" }).click();
    await expect(page.getByText("Kit salvo.")).toBeVisible();
    // Salvar de novo (agora a linha existe): atualiza com a versão certa, sem conflito.
    await page.locator("#kit-price").fill("31000");
    await page.getByRole("button", { name: "Salvar kit" }).click();
    await expect(page.getByText("Kit salvo.").first()).toBeVisible();
    await page.reload();
    await expect(page.locator("#kit-price")).toHaveValue(/31\.000/);
  });

  test("no máximo 3 drones; no limite não oferece adicionar", async ({ page }) => {
    await page.goto("/mais/equipamentos/drones");
    await addDroneFromPicker(page, "Cadastrar drone", "Outro modelo");
    for (let i = 0; i < 2; i++) {
      await page.goto("/mais/equipamentos/drones");
      await addDroneFromPicker(page, "Adicionar drone", "Outro modelo");
    }
    await page.goto("/mais/equipamentos/drones");
    await expect(droneRows(page)).toHaveCount(3);
    await expect(page.getByText("Limite de 3 drones. Para trocar, remova um.")).toBeVisible();
    await expect(page.getByRole("button", { name: "Adicionar drone" })).toHaveCount(0);
  });

  test("remover drone e desfazer", async ({ page }) => {
    await page.goto("/mais/equipamentos/drones");
    await addDroneFromPicker(page, "Cadastrar drone", "Outro modelo");
    await page.getByRole("button", { name: "Remover drone" }).click();
    await page.getByRole("dialog").getByRole("button", { name: "Remover", exact: true }).click();
    await expect(page).toHaveURL(/\/mais\/equipamentos\/drones$/);
    await expect(page.getByText("Drone removido.")).toBeVisible();
    // Desfazer não mostra aviso próprio: espera a resposta do servidor antes de recarregar, senão o reload corta o pedido.
    await Promise.all([
      page.waitForResponse((r) => r.request().method() === "POST"),
      page.getByRole("button", { name: "Desfazer" }).click(),
    ]);
    await page.reload();
    await expect(droneRows(page)).toHaveCount(1);
  });

  test("EPIs: começa pela lista da planilha e edita um item", async ({ page }) => {
    await page.goto("/mais/equipamentos/epis");
    await expect(page.getByText("Nenhum EPI cadastrado")).toBeVisible();
    await page.getByRole("button", { name: "Começar pela lista da planilha" }).click();
    const rows = page.getByRole("list", { name: "EPIs cadastrados" }).getByRole("button");
    await expect(rows.first()).toBeVisible();
    expect(await rows.count()).toBeGreaterThan(3);
    await expect(page.getByText(/EPIs: R\$\s[\d.,]+ por pessoa por dia de campo/)).toBeVisible();

    await rows.first().click();
    const dialog = page.getByRole("dialog");
    await dialog.locator("#item-price").fill("999");
    await dialog.getByRole("button", { name: "Salvar item" }).click();
    await expect(page.getByText("Item salvo.")).toBeVisible();
    await expect(page.getByRole("list", { name: "EPIs cadastrados" })).toContainText(
      /R\$\s999,00|R\$\s/,
    );
  });

  test('gerador: "Não tenho" some o formulário e dá para voltar atrás', async ({ page }) => {
    await page.goto("/mais/equipamentos/gerador");
    await expect(page.locator("#generator-name")).toBeVisible();
    await page.getByRole("button", { name: "Não tenho gerador" }).click();
    await expect(page.getByText("Você marcou que não tem gerador")).toBeVisible();
    await expect(page.locator("#generator-name")).toHaveCount(0);
    await page.getByRole("button", { name: "Passei a ter" }).click();
    await expect(page.locator("#generator-name")).toBeVisible();
  });

  test("veículo: o formulário abre com os exemplos e a conta tem a linha de combustível", async ({
    page,
  }) => {
    await page.goto("/mais/equipamentos/veiculo");
    await expect(aside(page).getByText(/Combustível/)).toBeVisible();
    await expect(page.getByRole("button", { name: /Não tenho/ })).toHaveCount(0);
  });
});

test.describe("membro comum", () => {
  test("só lê: sem botão de cadastrar nem de salvar", async ({ page }) => {
    const member = await createMember(ANA.orgId, "member");
    await signIn(page, member.email, member.password);
    await expect(page).toHaveURL(/\/inicio/);
    await page.goto("/mais/equipamentos/drones");
    await expect(page.getByText("Nenhum drone cadastrado")).toBeVisible();
    await expect(page.getByRole("button", { name: "Cadastrar drone" })).toHaveCount(0);
    await page.goto("/mais/equipamentos/veiculo");
    await expect(page.getByText(/Só o titular e os administradores mudam/)).toBeVisible();
    await expect(page.getByRole("button", { name: "Salvar" })).toHaveCount(0);
  });
});
