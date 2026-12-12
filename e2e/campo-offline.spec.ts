import { expect, test } from "@playwright/test";
import { ANA, signIn } from "./helpers";

/*
 * T7.0: o service worker só existe no build de produção. Local: `pnpm build && pnpm start -p 3100` e
 * `E2E_PORT=3100 E2E_PROD=1 pnpm e2e campo-offline`. Na CI o app já é o de produção.
 */
test.skip(!process.env.CI && !process.env.E2E_PROD, "precisa do build de produção");

test("o campo abre sem internet depois de visitado pelo menu", async ({ page, context }) => {
  await signIn(page, ANA.email, ANA.password);
  await expect(page).toHaveURL(/\/inicio/);
  // Pelo menu (navegação sem recarregar a página), como a pessoa faz.
  await page.getByRole("link", { name: "Campo", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Campo" })).toBeVisible();
  await expect
    .poll(() =>
      page.evaluate(
        async () =>
          Boolean(navigator.serviceWorker.controller) && Boolean(await caches.match("/campo")),
      ),
    )
    .toBe(true);
  const html = await page.evaluate(async () => (await caches.match("/campo"))!.text());
  expect(html).not.toContain(ANA.email);
  expect(html).not.toContain(ANA.org);

  await context.setOffline(true);
  // Garantia de que o corte vale também para o service worker: uma página que ele não guarda falha.
  await expect(page.evaluate(() => fetch("/termos").then((r) => r.status))).rejects.toThrow();
  await page.reload();
  await expect(page.getByRole("heading", { name: "Campo" })).toBeVisible();
  // A tela não é só a casca: o código roda e lê o aparelho.
  await expect(page.getByRole("status")).toContainText("Sem internet. Pode continuar lançando.");
  await page.goto("/campo?s=qualquer");
  await expect(page.getByRole("heading", { name: "Campo" })).toBeVisible();
});
