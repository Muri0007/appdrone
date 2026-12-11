import { expect, test } from "@playwright/test";
import { adminRest, ANA, createMember, resetCadastros, saveSession, signIn } from "./helpers";

/*
 * F4 T4.2/T4.9 – Parâmetros da empresa: exemplos marcados, conta que muda na hora (< 100 ms), salvar, validação,
 * conflito entre aparelhos, aviso ao sair sem salvar e tela só de leitura para quem não é titular/admin.
 */
test.use({ viewport: { width: 1280, height: 900 } });
const SESSION = "test-results/.auth/ana-parametros.json";
test.beforeEach(async () => {
  await resetCadastros(ANA.orgId);
});

const aside = (page: import("@playwright/test").Page) =>
  page.locator('aside[aria-label="Ver a conta"]');

test.describe("titular (Ana)", () => {
  test.use({ storageState: SESSION });
  test.beforeAll(async ({ browser }) => {
    await saveSession(browser, SESSION, ANA.email, ANA.password);
  });

  test("começa com os exemplos da planilha, atualiza a conta em menos de 100 ms e salva", async ({
    page,
    context,
  }) => {
    await page.goto("/mais/parametros");
    await expect(page.getByText("16 valores ainda são exemplo.")).toBeVisible();
    await expect(aside(page).getByText("R$ 47,00")).toBeVisible();
    await expect(aside(page).getByText("R$ 45,18", { exact: true })).toBeVisible();

    // Com a CPU 4 vezes mais lenta (celular simples), o derivado muda em menos de 100 ms.
    const cdp = await context.newCDPSession(page);
    await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
    // Dentro do navegador: do momento em que o campo recebe o texto até o painel mostrar o novo número.
    await page.evaluate(() => {
      const w = window as unknown as { __conta: { t0: number; t1: number } };
      w.__conta = { t0: 0, t1: 0 };
      const panel = document.querySelector('aside[aria-label="Ver a conta"]')!;
      document.addEventListener("input", () => (w.__conta.t0 ||= performance.now()), {
        capture: true,
      });
      new MutationObserver(() => {
        if (!w.__conta.t1 && panel.textContent?.replace(/\s/g, " ").includes("R$ 43,18")) {
          w.__conta.t1 = performance.now();
        }
      }).observe(panel, { subtree: true, childList: true, characterData: true });
    });
    await page.locator("#s-taxPct").fill("8");
    await expect(aside(page).getByText("R$ 43,18")).toBeVisible();
    const ms = await page.evaluate(() => {
      const c = (window as unknown as { __conta: { t0: number; t1: number } }).__conta;
      return c.t1 - c.t0;
    });
    await cdp.send("Emulation.setCPUThrottlingRate", { rate: 1 });
    expect(ms).toBeGreaterThan(0);
    test.info().annotations.push({
      type: "ms até a conta mudar (CPU 4x mais lenta)",
      description: ms.toFixed(1),
    });
    expect(ms).toBeLessThan(100);

    // Mudar o valor tira o "exemplo" daquele campo; "Manter este valor" tira de outro sem mudar o número.
    await expect(page.getByText("15 valores ainda são exemplo.")).toBeVisible();
    await page
      .locator('[data-field="vehicleFuelPrice"]')
      .getByRole("button", { name: "Manter este valor" })
      .click();
    await expect(page.getByText("14 valores ainda são exemplo.")).toBeVisible();
    await expect(page.getByText("2 mudanças não salvas")).toBeVisible();

    await page.getByRole("button", { name: "Salvar parâmetros" }).click();
    await expect(page.getByText("Parâmetros salvos.")).toBeVisible();
    await expect(page.getByText("mudanças não salvas")).toHaveCount(0);

    await page.reload();
    await expect(page.getByText("14 valores ainda são exemplo.")).toBeVisible();
    await expect(page.locator("#s-taxPct")).toHaveValue("8");
    await expect(aside(page).getByText("R$ 43,18")).toBeVisible();
  });

  test("recusa 0 hora faturada com custo fixo e só avisa quando são poucas horas", async ({
    page,
  }) => {
    await page.goto("/mais/parametros");

    await page.locator("#s-billableFieldHoursPerMonth").fill("0");
    await page.getByRole("button", { name: "Salvar parâmetros" }).click();
    const summary = page.getByRole("alert").filter({ hasText: "campo precisa de ajuste" });
    await expect(summary).toBeVisible();
    await expect(summary).toContainText("informe pelo menos 1 hora faturada por mês");
    expect(
      (await adminRest(`org_settings?organization_id=eq.${ANA.orgId}`).then((r) => r.json()))
        .length,
    ).toBe(0);

    await page.locator("#s-billableFieldHoursPerMonth").fill("8");
    await expect(
      page.getByText("Com 8 h por mês, cada hora de campo carrega R$ 293,75 de custo fixo."),
    ).toBeVisible();
    await page.getByRole("button", { name: "Salvar parâmetros" }).click();
    await expect(page.getByText("Parâmetros salvos.")).toBeVisible();
  });

  test("avisa antes de sair com mudanças não salvas", async ({ page }) => {
    await page.goto("/mais/parametros");
    await page.locator("#s-taxPct").fill("7");

    await page.getByRole("link", { name: "Início" }).first().click();
    const dialog = page.getByRole("dialog", { name: "Sair sem salvar?" });
    await expect(dialog).toBeVisible();
    await dialog.getByRole("button", { name: "Continuar editando" }).click();
    await expect(page).toHaveURL(/\/mais\/parametros/);

    await page.getByRole("link", { name: "Início" }).first().click();
    await page.getByRole("dialog").getByRole("button", { name: "Sair sem salvar" }).click();
    await expect(page).toHaveURL(/\/inicio/);
  });

  test("outro aparelho salvou antes: não apaga a mudança do outro e deixa escolher", async ({
    page,
  }) => {
    await page.goto("/mais/parametros");
    await page.locator("#s-taxPct").fill("9");

    // "Outro aparelho" grava os parâmetros enquanto esta tela está aberta.
    const other = await adminRest("org_settings", {
      method: "POST",
      body: JSON.stringify({ organization_id: ANA.orgId, data: { taxPct: 0.03 } }),
    });
    expect(other.ok).toBe(true);

    await page.getByRole("button", { name: "Salvar parâmetros" }).click();
    await expect(page.getByText("Este cadastro foi mudado em outro aparelho")).toBeVisible();
    await page.getByRole("button", { name: "Salvar as minhas por cima" }).click();
    await expect(page.getByText("Parâmetros salvos.")).toBeVisible();
    const rows = await adminRest(`org_settings?organization_id=eq.${ANA.orgId}&select=data`).then(
      (r) => r.json(),
    );
    expect(rows[0].data.taxPct).toBe(0.09);
  });
});

test("quem não é titular nem admin vê os valores, sem poder mudar", async ({ page }) => {
  const member = await createMember(ANA.orgId, "member");
  await signIn(page, member.email, member.password);
  await expect(page).toHaveURL(/\/inicio/);
  await page.goto("/mais/parametros");
  await expect(
    page.getByText("Só o titular e os administradores mudam estes valores."),
  ).toBeVisible();
  await expect(page.locator("#s-taxPct")).toBeDisabled();
  await expect(page.getByRole("button", { name: "Salvar parâmetros" })).toHaveCount(0);
});
