import { expect, test, type Page } from "@playwright/test";
import { adminRest, ANA, createMember, resetCadastros, saveSession, signIn } from "./helpers";

/*
 * F4 T4.5/T4.9 – Clientes e propriedades: cadastro só com o nome, busca no servidor sem diferença de acento e de
 * maiúscula, "Cadastrar “busca”" já com o nome, propriedade com localização do aparelho e link `geo:`,
 * remover com desfazer, e qualquer membro cadastra.
 */
test.use({ viewport: { width: 1280, height: 900 } });
const SESSION = "test-results/.auth/ana-clientes.json";
test.beforeEach(async () => {
  await resetCadastros(ANA.orgId);
});

async function seedClients() {
  const res = await adminRest("clients", {
    method: "POST",
    body: JSON.stringify([
      { organization_id: ANA.orgId, name: "João Pereira", city: "Sorriso", state: "MT" },
      {
        organization_id: ANA.orgId,
        name: "Agropecuária Boa Vista Ltda.",
        city: "Lucas do Rio Verde",
        state: "MT",
      },
      { organization_id: ANA.orgId, name: "Maria Souza", city: "Sinop", state: "MT" },
    ]),
  });
  if (!res.ok) throw new Error(`Criar clientes falhou: ${res.status} ${await res.text()}`);
}

const rows = (page: Page) => page.getByRole("list", { name: "Clientes" }).getByRole("link");

test.describe("titular (Ana)", () => {
  test.use({ storageState: SESSION });
  test.beforeAll(async ({ browser }) => {
    await saveSession(browser, SESSION, ANA.email, ANA.password);
  });

  test("lista vazia convida a cadastrar; só o nome basta e abre a página do cliente", async ({
    page,
  }) => {
    await page.goto("/clientes");
    await expect(page.getByText("Nenhum cliente ainda")).toBeVisible();
    await page.getByRole("button", { name: "Cadastrar cliente" }).click();
    const dialog = page.getByRole("dialog");
    await dialog.getByRole("button", { name: "Cadastrar cliente" }).click();
    await expect(dialog.getByText("Informe o nome.")).toBeVisible();
    await dialog.getByLabel(/^Nome/).fill("Maria Souza");
    await dialog.getByRole("button", { name: "Cadastrar cliente" }).click();
    await expect(page).toHaveURL(/\/clientes\/[0-9a-f-]{36}$/);
    await expect(page.getByRole("heading", { level: 1, name: "Maria Souza" })).toBeVisible();
    await expect(page.getByText("Nenhuma propriedade")).toBeVisible();
    await expect(page.getByText("Nenhum serviço ainda")).toBeVisible();
  });

  test("busca sem acento e sem maiúscula, por nome ou cidade; sem resultado oferece cadastrar", async ({
    page,
  }) => {
    await seedClients();
    await page.goto("/clientes");
    await expect(rows(page)).toHaveCount(3);
    await expect(rows(page).first()).toContainText("nenhuma propriedade");

    await page.getByLabel("Buscar cliente").fill("joao");
    await expect(rows(page)).toHaveCount(1);
    await expect(rows(page).first()).toContainText("João Pereira");
    await expect(rows(page).first()).toContainText("Sorriso/MT");
    await expect(page).toHaveURL(/\?q=joao/);

    await page.getByLabel("Buscar cliente").fill("AGROPECUARIA boa");
    await expect(rows(page)).toHaveCount(1);
    await expect(rows(page).first()).toContainText("Agropecuária Boa Vista");

    await page.getByLabel("Buscar cliente").fill("lucas");
    await expect(rows(page)).toHaveCount(1);
    await expect(rows(page).first()).toContainText("Lucas do Rio Verde/MT");

    await page.getByLabel("Buscar cliente").fill("zzz");
    await expect(page.getByText("Nenhum cliente com “zzz”")).toBeVisible();
    await page.getByRole("button", { name: "Cadastrar “zzz”" }).click();
    await expect(page.getByRole("dialog").getByLabel(/^Nome/)).toHaveValue("zzz");
    await page.keyboard.press("Escape");

    await page.getByRole("button", { name: "Limpar a busca" }).click();
    await expect(rows(page)).toHaveCount(3);
  });

  test("propriedade com a localização do aparelho mostra 'Ver no mapa' (link geo:)", async ({
    page,
    context,
  }) => {
    await seedClients();
    // O GPS do computador de teste não é confiável: simula o que o aparelho responderia.
    await context.addInitScript(() => {
      Object.defineProperty(navigator, "geolocation", {
        configurable: true,
        value: {
          getCurrentPosition: (ok: (p: unknown) => void) =>
            ok({ coords: { latitude: -12.543211, longitude: -55.721122 } }),
        },
      });
    });
    await page.goto("/clientes");
    await rows(page).filter({ hasText: "João Pereira" }).click();
    await expect(page.getByRole("heading", { level: 1, name: "João Pereira" })).toBeVisible();

    await page.getByRole("button", { name: "Adicionar propriedade" }).click();
    const dialog = page.getByRole("dialog");
    // Município e UF vêm do cliente.
    await expect(dialog.getByLabel("Município")).toHaveValue("Sorriso");
    await dialog.getByLabel(/^Nome da propriedade/).fill("Fazenda Boa Vista");
    await dialog.getByLabel("Área").fill("1200");
    await dialog.getByRole("button", { name: "Usar minha localização" }).click();
    await expect(dialog.getByText("Localização preenchida.")).toBeVisible();
    await expect(dialog.getByLabel("Latitude")).toHaveValue("-12,543211");
    await dialog.getByRole("button", { name: "Salvar propriedade" }).click();
    await expect(page.getByText("Propriedade salva.")).toBeVisible();

    const property = page.getByRole("list", { name: "Propriedades" });
    await expect(property).toContainText("Fazenda Boa Vista");
    await expect(property).toContainText("Sorriso/MT, 1.200 ha");
    const map = property.getByRole("link", { name: /Ver Fazenda Boa Vista no mapa/ });
    await expect(map).toHaveAttribute("href", /^geo:-12\.543211,-55\.721122/);

    // A lista de clientes passa a mostrar "1 propriedade".
    await page.goto("/clientes");
    await expect(rows(page).filter({ hasText: "João Pereira" })).toContainText("1 propriedade");
  });

  test("sem permissão de localização: explica e deixa digitar as coordenadas", async ({ page }) => {
    await seedClients();
    await page.goto("/clientes");
    await rows(page).filter({ hasText: "Maria Souza" }).click();
    await page.getByRole("button", { name: "Adicionar propriedade" }).click();
    const dialog = page.getByRole("dialog");
    await dialog.getByRole("button", { name: "Usar minha localização" }).click();
    await expect(dialog.getByText(/Não deu para pegar a localização/)).toBeVisible();
    await dialog.getByLabel("Latitude").fill("-11,86");
    await expect(dialog.getByLabel("Latitude")).toHaveValue("-11,86");
  });

  test("editar dados do cliente e remover com desfazer", async ({ page }) => {
    await seedClients();
    await page.goto("/clientes");
    await rows(page).filter({ hasText: "Maria Souza" }).click();
    await page.getByRole("button", { name: "Editar" }).click();
    const dialog = page.getByRole("dialog");
    await dialog.getByLabel("Telefone").fill("(66) 99999-1234");
    await dialog.getByLabel("CPF ou CNPJ").fill("529.982.247-25");
    await dialog.getByRole("button", { name: "Salvar cliente" }).click();
    await expect(page.getByText("Cliente salvo.")).toBeVisible();
    await expect(page.getByRole("link", { name: "(66) 99999-1234" })).toHaveAttribute(
      "href",
      "tel:66999991234",
    );
    await expect(page.getByText("529.982.247-25")).toBeVisible();

    await page.getByRole("button", { name: "Remover cliente" }).click();
    await page.getByRole("dialog").getByRole("button", { name: "Remover", exact: true }).click();
    await expect(page).toHaveURL(/\/clientes$/);
    await expect(rows(page)).toHaveCount(2);
    await page.getByRole("button", { name: "Desfazer" }).click();
    await expect(page.getByText("Cliente de volta.")).toBeVisible();
    await page.reload();
    await expect(rows(page)).toHaveCount(3);
  });
});

test.describe("membro comum", () => {
  test("também cadastra cliente (só Parâmetros e Equipamentos são do titular/admin)", async ({
    page,
  }) => {
    const member = await createMember(ANA.orgId, "member");
    await signIn(page, member.email, member.password);
    await expect(page).toHaveURL(/\/inicio/);
    await page.goto("/clientes");
    await page.getByRole("button", { name: "Cadastrar cliente" }).click();
    await page.getByRole("dialog").getByLabel(/^Nome/).fill("Cliente do piloto");
    await page.getByRole("dialog").getByRole("button", { name: "Cadastrar cliente" }).click();
    await expect(page).toHaveURL(/\/clientes\/[0-9a-f-]{36}$/);
    await expect(page.getByRole("heading", { level: 1, name: "Cliente do piloto" })).toBeVisible();
  });
});
