import { expect, test } from "@playwright/test";
import { confirmLink, signIn, signOut, uniqueEmail, waitForCaptcha, waitForMail } from "./helpers";

/*
 * T2.10 – a jornada completa de uma conta nova, como a pessoa faz no celular:
 * cadastro → confirmação pelo e-mail → onboarding → sair → entrar → recuperar senha → entrar com a senha nova.
 */
test("cadastro, onboarding, sair, entrar e recuperar senha", async ({ page }) => {
  const email = uniqueEmail("jornada");
  const password = "trator verde no talhao 42";
  const newPassword = "drone amarelo na chuva 17";
  const company = `Teste E2E ${Date.now()}`;

  await test.step("criar conta", async () => {
    await page.goto("/criar-conta");
    await page.getByLabel("E-mail").fill(email);
    await page.getByLabel("Senha", { exact: true }).fill(password);
    await page.getByRole("checkbox").check();
    await waitForCaptcha(page);
    await page.getByRole("button", { name: "Criar conta", exact: true }).click();
    await expect(page).toHaveURL(/\/verifique-seu-email/);
    await expect(page.getByRole("heading", { name: "Confira seu e-mail" })).toBeVisible();
  });

  await test.step("confirmar o e-mail pelo link (Mailpit)", async () => {
    const html = await waitForMail(email, "Confirme seu e-mail");
    await page.goto(confirmLink(html));
    await page.getByRole("button", { name: "Confirmar e-mail" }).click();
    await expect(page).toHaveURL(/\/boas-vindas/);
  });

  await test.step("onboarding em 3 passos", async () => {
    await page.getByLabel("Nome da empresa").fill(company);
    await page.getByRole("button", { name: "Continuar" }).click();
    await page.getByLabel("Estado principal").selectOption("MT");
    await page.getByRole("button", { name: "Continuar" }).click();
    await page.getByLabel("Pulverização").check();
    await page.getByRole("button", { name: "Criar empresa" }).click();
    await expect(page).toHaveURL(/\/inicio/);
    await expect(page.getByText(company).filter({ visible: true }).first()).toBeVisible();
  });

  await test.step("sair e entrar de novo", async () => {
    await signOut(page);
    await signIn(page, email, password);
    await expect(page).toHaveURL(/\/inicio/);
    await expect(page.getByText(company).filter({ visible: true }).first()).toBeVisible();
    await signOut(page);
  });

  await test.step("recuperar a senha pelo e-mail", async () => {
    await page.goto("/recuperar-senha");
    await page.getByLabel("E-mail").fill(email);
    await waitForCaptcha(page);
    await page.getByRole("button", { name: "Mandar link" }).click();
    await expect(page.getByText(/o link chega em alguns minutos/)).toBeVisible();

    const html = await waitForMail(email, "Criar senha nova");
    await page.goto(confirmLink(html));
    await page.getByRole("button", { name: "Continuar" }).click();
    await expect(page).toHaveURL(/\/nova-senha/);
    await page.getByLabel("Senha nova").fill(newPassword);
    await page.getByRole("button", { name: "Salvar nova senha" }).click();
    await expect(page).toHaveURL(/\/inicio\?aviso=senha/);
    await expect(page.getByText("Senha trocada.")).toBeVisible();
  });

  await test.step("a senha antiga não entra mais; a nova entra", async () => {
    await signOut(page);
    await signIn(page, email, password);
    await expect(page.getByText(/E-mail ou senha não conferem/)).toBeVisible();
    await signIn(page, email, newPassword);
    await expect(page).toHaveURL(/\/inicio/);
  });
});

test("sem login, as telas do app levam para Entrar e voltam depois", async ({ page }) => {
  for (const path of ["/inicio", "/mais/equipe", "/mais/conta", "/boas-vindas"]) {
    await page.goto(path);
    await expect(page).toHaveURL(new RegExp(`/entrar\\?next=${encodeURIComponent(path)}`));
  }
});
