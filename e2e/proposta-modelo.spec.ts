import { expect, test } from "@playwright/test";
import { adminRest, ANA, createMember, saveSession } from "./helpers";

/*
 * F6 T6.3 – Modelo da proposta (/mais/proposta): termos-modelo marcados, salvar contato/cor/termos, trocar e tirar o
 * logotipo, e tela só de leitura para quem não é titular/admin. Banco local, nada na nuvem.
 */
const SESSION = "test-results/.auth/ana-proposta-modelo.json";
// PNG de 1 pixel (os primeiros bytes são a assinatura que o servidor confere).
const PNG = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==",
  "base64",
);

test.beforeEach(async () => {
  const res = await adminRest(`quote_settings?organization_id=eq.${ANA.orgId}`, {
    method: "DELETE",
  });
  if (!res.ok) throw new Error(`Limpar quote_settings falhou: ${res.status}`);
  await adminRest(`organizations?id=eq.${ANA.orgId}`, {
    method: "PATCH",
    body: JSON.stringify({ logo_path: null }),
  });
});

test.describe("titular (Ana)", () => {
  test.use({ storageState: SESSION });
  test.beforeAll(async ({ browser }) => {
    await saveSession(browser, SESSION, ANA.email, ANA.password);
  });

  test("aparece em Mais, começa com os termos da planilha marcados como texto-modelo", async ({
    page,
  }) => {
    await page.goto("/mais");
    await page.getByRole("link", { name: /Modelo da proposta/ }).click();
    await expect(page).toHaveURL(/\/mais\/proposta$/);
    await expect(page.getByRole("heading", { name: "Modelo da proposta", level: 1 })).toBeVisible();
    await expect(page.getByText(/Texto-modelo, revise\./)).toBeVisible();
    await expect(page.getByLabel(/Validade/)).toHaveValue("7");
    await expect(page.getByLabel("Título do termo")).toHaveCount(4);
    await expect(page.getByRole("button", { name: "Salvar modelo" })).toHaveCount(0);
    await page.screenshot({ path: "test-results/proposta-modelo-360.png", fullPage: true });
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.screenshot({ path: "test-results/proposta-modelo-1280.png", fullPage: true });
  });

  test("salva contato, cor, validade e termos; ao recarregar continua igual", async ({ page }) => {
    await page.goto("/mais/proposta");
    await page.getByLabel(/Telefone ou WhatsApp/).fill("(66) 99999-0000");
    await page.getByLabel("E-mail de contato").fill("contato@exemplo.com.br");
    await page.getByRole("radio", { name: "Azul" }).check({ force: true });
    await page.getByLabel(/Validade/).fill("10");
    await page.getByLabel("Forma de pagamento").fill("Pix ou boleto");
    await page.getByLabel("Rodapé").fill("Pulveriza Exemplo · Sorriso, MT");
    await page.getByRole("button", { name: "Adicionar termo" }).click();
    await page.getByLabel("Título do termo").last().fill("Reaplicação");
    await page
      .getByLabel("Texto do termo")
      .last()
      .fill("Reaplicação por chuva é combinada à parte.");
    await page.getByRole("checkbox", { name: /Já revisei estes termos/ }).check();
    await page.getByRole("button", { name: "Salvar modelo" }).click();
    await expect(page.getByText("Modelo da proposta salvo.").first()).toBeVisible();

    await page.reload();
    await expect(page.getByLabel(/Telefone ou WhatsApp/)).toHaveValue("(66) 99999-0000");
    await expect(page.getByRole("radio", { name: "Azul" })).toBeChecked();
    await expect(page.getByLabel(/Validade/)).toHaveValue("10");
    await expect(page.getByLabel("Título do termo")).toHaveCount(5);
    await expect(page.getByText(/Texto-modelo, revise\./)).toHaveCount(0);

    const rows = await (
      await adminRest(`quote_settings?organization_id=eq.${ANA.orgId}&select=data`)
    ).json();
    expect(rows).toHaveLength(1);
    expect(rows[0].data).toMatchObject({
      brandColor: "#1B4F8A",
      validityDays: 10,
      termsReviewed: true,
      contactEmail: "contato@exemplo.com.br",
    });
  });

  test("recusa validade fora de 1 a 90 dias e e-mail inválido sem salvar nada", async ({
    page,
  }) => {
    await page.goto("/mais/proposta");
    await page.getByLabel(/Validade/).fill("0");
    await page.getByLabel("E-mail de contato").fill("sem-arroba");
    await page.getByRole("button", { name: "Salvar modelo" }).click();
    await expect(page.getByText("Use pelo menos 1 dia.")).toBeVisible();
    await expect(page.getByText(/E-mail inválido/)).toBeVisible();
    const rows = await (
      await adminRest(`quote_settings?organization_id=eq.${ANA.orgId}&select=data`)
    ).json();
    expect(rows).toHaveLength(0);
  });

  test("envia o logotipo (PNG) e depois o remove", async ({ page }) => {
    await page.goto("/mais/proposta");
    await expect(page.getByText(/Sem logotipo\./)).toBeVisible();
    await page
      .getByLabel("Escolher logotipo")
      .setInputFiles({ name: "logo.png", mimeType: "image/png", buffer: PNG });
    await expect(page.getByText("Logotipo atualizado.").first()).toBeVisible();
    await expect(page.getByRole("button", { name: "Remover logotipo" })).toBeVisible();
    const org = await (await adminRest(`organizations?id=eq.${ANA.orgId}&select=logo_path`)).json();
    expect(org[0].logo_path).toBe(`${ANA.orgId}/logo.png`);

    await page.getByRole("button", { name: "Remover logotipo" }).click();
    await expect(page.getByText("Logotipo removido.").first()).toBeVisible();
    await expect(page.getByText(/Sem logotipo\./)).toBeVisible();
    const after = await (
      await adminRest(`organizations?id=eq.${ANA.orgId}&select=logo_path`)
    ).json();
    expect(after[0].logo_path).toBeNull();
  });

  test("arquivo que não é imagem é recusado pelo servidor, mesmo com nome .png", async ({
    page,
  }) => {
    await page.goto("/mais/proposta");
    await page.getByLabel("Escolher logotipo").setInputFiles({
      name: "logo.png",
      mimeType: "image/png",
      buffer: Buffer.from("isto não é uma imagem de verdade"),
    });
    await expect(page.getByText("Use uma imagem PNG, JPG ou WebP.")).toBeVisible();
    const org = await (await adminRest(`organizations?id=eq.${ANA.orgId}&select=logo_path`)).json();
    expect(org[0].logo_path).toBeNull();
  });
});

test.describe("quem não é titular nem administrador", () => {
  test("membro só vê: campos travados e sem botão de salvar", async ({ page, browser }) => {
    const member = await createMember(ANA.orgId, "member");
    const file = "test-results/.auth/membro-proposta-modelo.json";
    await saveSession(browser, file, member.email, member.password);
    const context = await browser.newContext({ storageState: file });
    const memberPage = await context.newPage();
    await memberPage.goto("/mais/proposta");
    await expect(
      memberPage.getByText(/Só o titular e os administradores mudam estes valores/),
    ).toBeVisible();
    await expect(memberPage.getByLabel(/Telefone ou WhatsApp/)).toBeDisabled();
    await expect(memberPage.getByRole("button", { name: "Salvar modelo" })).toHaveCount(0);
    await expect(memberPage.getByLabel("Escolher logotipo")).toHaveCount(0);
    await context.close();
    void page;
  });
});
