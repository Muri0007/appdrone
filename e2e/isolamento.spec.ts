import { expect, test } from "@playwright/test";
import { accessToken, ANA, BIA, rest, signIn } from "./helpers";

/*
 * T2.10 – isolamento entre empresas visto de fora: pelo app (cookie de empresa adulterado, telas) e pela API de dados
 * com o token da Ana. A prova tabela por tabela fica nos testes pgTAP (supabase/tests).
 */
test.describe("Ana nunca vê nem mexe na empresa da Bia", () => {
  test("pelo app: trocar o cookie da empresa para a da Bia não dá acesso", async ({
    page,
    context,
  }) => {
    await signIn(page, ANA.email, ANA.password);
    await expect(page).toHaveURL(/\/inicio/);

    // Ataque: forçar a empresa ativa para a da Bia (o cookie é httpOnly, mas quem controla o navegador pode trocá-lo).
    await context.addCookies([
      { name: "agc_org", value: BIA.orgId, domain: "localhost", path: "/", httpOnly: true },
    ]);
    await page.goto("/inicio");
    await expect(page.getByText(ANA.org).filter({ visible: true }).first()).toBeVisible();
    await expect(page.getByText(BIA.org)).toHaveCount(0);

    await page.goto("/mais/equipe");
    await expect(page.getByText(ANA.email).filter({ visible: true }).first()).toBeVisible();
    await expect(page.getByText(BIA.email)).toHaveCount(0);
  });

  test("pela API: nada da Bia aparece e nada da Bia muda", async () => {
    const token = await accessToken(ANA.email, ANA.password);

    const orgs = (await (await rest(token, "organizations?select=id,name")).json()) as {
      id: string;
    }[];
    expect(orgs.map((o) => o.id)).toEqual([ANA.orgId]);

    for (const table of ["memberships", "invitations", "audit_log"]) {
      const res = await rest(token, `${table}?select=*&organization_id=eq.${BIA.orgId}`);
      expect(res.status, table).toBe(200);
      expect(await res.json(), table).toEqual([]);
    }

    // Tentar renomear a empresa da Bia: a RLS filtra a linha, nada é alterado.
    const patch = await rest(token, `organizations?id=eq.${BIA.orgId}`, {
      method: "PATCH",
      headers: { Prefer: "return=representation" },
      body: JSON.stringify({ name: "Invadida" }),
    });
    expect(await patch.json()).toEqual([]);

    // Tentar se colocar como dona da empresa da Bia: recusado.
    const insert = await rest(token, "memberships", {
      method: "POST",
      body: JSON.stringify({
        organization_id: BIA.orgId,
        user_id: "00000000-0000-0000-0000-000000000000",
        role: "owner",
      }),
    });
    expect(insert.ok).toBe(false);

    // E com o token da Bia, o nome continua o original.
    const biaToken = await accessToken(BIA.email, BIA.password);
    const biaOrgs = (await (await rest(biaToken, "organizations?select=name")).json()) as {
      name: string;
    }[];
    expect(biaOrgs.map((o) => o.name)).toEqual([BIA.org]);
  });
});
