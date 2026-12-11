import { expect, test, type Page } from "@playwright/test";
import { ANA, createMember, resetCadastros, saveSession, signIn } from "./helpers";

/*
 * F4 T4.6/T4.9 – Checklist de configuração no Início: conta os passos que faltam, cada linha leva ao lugar certo, um passo
 * só fica pronto sem nenhum valor de exemplo, e com tudo revisado vira "Cadastros completos". A tela Mais mostra o mesmo.
 */
test.use({ viewport: { width: 1280, height: 900 } });
const SESSION = "test-results/.auth/ana-checklist.json";
test.beforeEach(async () => {
  await resetCadastros(ANA.orgId);
});

const steps = (page: Page) => page.getByRole("list", { name: "Passos de configuração" });

/** Confirma todos os valores de exemplo da tela ("Manter este valor"), um a um. */
async function keepAllExamples(page: Page) {
  const keep = page.getByRole("button", { name: /^Manter estes? valor(es)?$/ });
  // Espera a tela carregar (sem isto o laço acha 0 botões e sai antes da hora).
  await expect(keep.first()).toBeVisible();
  while ((await keep.count()) > 0) await keep.first().click();
}

test.describe("titular (Ana)", () => {
  test.use({ storageState: SESSION });
  test.beforeAll(async ({ browser }) => {
    await saveSession(browser, SESSION, ANA.email, ANA.password);
  });

  test("empresa nova: faltam 4 passos, cada um com o seu estado, e a linha leva ao lugar certo", async ({
    page,
  }) => {
    await page.goto("/inicio");
    await expect(
      page.getByRole("heading", { name: "Faltam 4 passos para orçar com precisão" }),
    ).toBeVisible();
    await expect(steps(page).getByRole("listitem")).toHaveCount(4);
    await expect(steps(page).getByRole("listitem").nth(0)).toContainText("Parâmetros da empresa");
    await expect(steps(page).getByRole("listitem").nth(0)).toContainText("16 valores de exemplo");
    for (const i of [1, 2, 3]) {
      await expect(steps(page).getByRole("listitem").nth(i)).toContainText("Nada cadastrado");
    }
    // A empresa da Ana só faz pulverização: não aparece o passo do drone de mapeamento.
    await expect(steps(page)).not.toContainText("Drone de mapeamento");

    await steps(page)
      .getByRole("link", { name: /Drones e baterias/ })
      .click();
    await expect(page).toHaveURL(/\/mais\/equipamentos\/drones$/);
  });

  test("do zero ao completo: cada passo só fecha sem valor de exemplo", async ({ page }) => {
    // 1. Parâmetros: confirma os 16 e salva.
    await page.goto("/mais/parametros");
    await keepAllExamples(page);
    await page.getByRole("button", { name: "Salvar parâmetros" }).click();
    await expect(page.getByText("Parâmetros salvos.")).toBeVisible();
    await page.goto("/inicio");
    await expect(page.getByRole("heading", { name: /Faltam 3 passos/ })).toBeVisible();
    await expect(steps(page).getByRole("listitem").nth(0)).toContainText("Tudo revisado");

    // Mais mostra o mesmo.
    await page.goto("/mais");
    await expect(page.getByRole("link", { name: /Parâmetros da empresa/ })).toContainText(
      "Tudo revisado",
    );
    await expect(page.getByRole("link", { name: /Equipamentos/ })).toContainText(
      "3 passos pendentes",
    );

    // 2. Drone (outro modelo): com os exemplos ainda aparece pendente; confirma o drone e o kit.
    await page.goto("/mais/equipamentos/drones");
    await page.getByRole("button", { name: "Cadastrar drone" }).click();
    await page
      .getByRole("dialog")
      .getByRole("radio", { name: /Outro modelo/ })
      .check();
    await page.getByRole("dialog").getByRole("button", { name: "Continuar" }).click();
    await expect(page).toHaveURL(/\/mais\/equipamentos\/drones\/[0-9a-f-]{36}/);
    await page.goto("/inicio");
    await expect(steps(page).getByRole("listitem").nth(1)).toContainText("valores de exemplo");
    await page.goBack();
    await keepAllExamples(page);
    await page.getByRole("button", { name: "Salvar drone" }).click();
    await expect(page.getByText("Drone salvo.")).toBeVisible();
    await page.getByRole("link", { name: "Editar o kit de baterias" }).click();
    await keepAllExamples(page);
    await page.getByRole("button", { name: "Salvar kit" }).click();
    await expect(page.getByText("Kit salvo.")).toBeVisible();

    // 3. Gerador "Não tenho" e veículo confirmado.
    await page.goto("/mais/equipamentos/gerador");
    await page.getByRole("button", { name: "Não tenho gerador" }).click();
    await expect(page.getByText("Você marcou que não tem gerador")).toBeVisible();
    await page.goto("/mais/equipamentos/veiculo");
    await keepAllExamples(page);
    await page.getByRole("button", { name: "Salvar", exact: true }).click();
    await expect(page.getByText("Equipamento salvo.")).toBeVisible();

    // 4. Um EPI com os valores da própria empresa (o apoio pode ficar vazio).
    await page.goto("/mais/equipamentos/epis");
    await page.getByRole("button", { name: "Adicionar EPI" }).click();
    const dialog = page.getByRole("dialog");
    await dialog.getByLabel(/^Nome/).fill("Macacão hidrorrepelente");
    await dialog.locator("#item-price").fill("180");
    await dialog.locator("#item-lifeDays").fill("120");
    await dialog.getByRole("button", { name: "Salvar item" }).click();
    await expect(page.getByText("Item salvo.")).toBeVisible();

    await page.goto("/inicio");
    await expect(page.getByText("Cadastros completos")).toBeVisible();
    await expect(page.getByText("Revise quando o diesel ou o imposto mudar.")).toBeVisible();
    await expect(steps(page)).toHaveCount(0);

    await page.goto("/mais");
    await expect(page.getByRole("link", { name: /Equipamentos/ })).toContainText("Tudo revisado");
  });
});

test.describe("membro comum", () => {
  test("vê o checklist e a explicação de que só o titular e os administradores mudam os valores", async ({
    page,
  }) => {
    const member = await createMember(ANA.orgId, "member");
    await signIn(page, member.email, member.password);
    await expect(page).toHaveURL(/\/inicio/);
    await expect(page.getByRole("heading", { name: /Faltam 4 passos/ })).toBeVisible();
    await expect(page.getByText(/Só o titular e os administradores mudam/)).toBeVisible();
  });
});
