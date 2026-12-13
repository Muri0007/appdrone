import { expect, test } from "@playwright/test";
import { ANA, signIn } from "./helpers";

/* T7.2: as rotas do campo contra o banco local (a regra da fila tem os testes em src/lib/campo). */
test("pacote e envio do campo: só com sessão e vindo do próprio app", async ({
  page,
  playwright,
  baseURL,
}) => {
  const anonymous = await playwright.request.newContext({ baseURL });
  expect((await anonymous.get("/api/campo/pacote")).status()).toBe(401);

  await signIn(page, ANA.email, ANA.password);
  await expect(page).toHaveURL(/\/inicio/);
  await page.goto("/campo");
  await expect(page.getByRole("status").filter({ hasText: "Tudo enviado" })).toBeVisible();

  const pkg = await (await page.request.get("/api/campo/pacote")).json();
  expect(pkg.userId).toBeTruthy();
  expect(JSON.stringify(pkg)).not.toMatch(/price|cost|tax_id|phone/i);

  const body = { ops: [{ opId: crypto.randomUUID() }] };
  const foreign = await page.request.post("/api/campo/sync", {
    data: body,
    headers: { origin: "http://outro.local" },
  });
  expect(foreign.status()).toBe(403);
  const own = await page.request.post("/api/campo/sync", {
    data: body,
    headers: { origin: baseURL! },
  });
  expect(await own.json()).toEqual({
    results: [{ opId: body.ops[0].opId, status: "rejected", reason: "invalid" }],
  });
});
