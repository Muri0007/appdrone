import { createHmac } from "node:crypto";
import { execFileSync } from "node:child_process";
import { expect, type Page } from "@playwright/test";
import { adminRest, ANA, giveJobClient } from "./helpers";

/** Ajudantes das E2E de proposta (F6): serviço de exemplo pronto, emitir pela tela, token do link, vencer uma proposta. */

export async function createJob(page: Page) {
  await page.goto("/servicos");
  await page.getByRole("link", { name: "Novo serviço" }).first().click();
  await page.getByLabel("Cultura").fill("soja");
  await page.getByRole("button", { name: "Criar serviço" }).click();
  await expect(page).toHaveURL(/\/servicos\/[0-9a-f-]+\/editar\/antes/);
}

export async function fillExample(page: Page) {
  await page.getByLabel(/^Área a aplicar/).fill("200");
  await page.getByLabel(/^Distância da base até a propriedade/).fill("45");
  await page
    .getByRole("radiogroup", { name: /fornecer os produtos/ })
    .getByText("Não", { exact: true })
    .click();
  await expect(page.getByRole("banner")).toContainText("Salvo");
}

export const jobIdOf = (page: Page) => /\/servicos\/([0-9a-f-]{36})/.exec(page.url())![1];
export const doc = (page: Page) => page.getByTestId("quote-document");

/** Serviço de exemplo pronto, com cliente e propriedade, aberto no Resumo. Devolve o id do serviço. */
export async function readyJob(page: Page): Promise<string> {
  await createJob(page);
  await fillExample(page);
  const id = jobIdOf(page);
  await giveJobClient(ANA.orgId, id);
  await page.goto(`/servicos/${id}/resultado`);
  // Em desenvolvimento a página hidrata depois de carregar: clicar antes não faz nada.
  await page.waitForLoadState("networkidle");
  return id;
}

/** Abre o rascunho pelo Resumo e emite. Devolve o serviço, a proposta, o id do link e o token (como o dono copiaria). */
export async function issueQuote(page: Page): Promise<{
  jobId: string;
  quoteId: string;
  linkId: string;
  token: string;
}> {
  const jobId = await readyJob(page);
  await page.getByRole("button", { name: "Fazer proposta" }).click();
  await expect(page).toHaveURL(/\/propostas\/[0-9a-f-]{36}$/);
  await page.getByRole("button", { name: "Emitir proposta" }).click();
  await expect(page.getByText(/Proposta \d{4} emitida\./).first()).toBeVisible();
  const quoteId = /\/propostas\/([0-9a-f-]{36})/.exec(page.url())![1];
  const linkId = await activeLinkId(quoteId);
  return { jobId, quoteId, linkId, token: quoteToken(linkId) };
}

export async function activeLinkId(quoteId: string): Promise<string> {
  const res = await adminRest(`public_links?quote_id=eq.${quoteId}&revoked_at=is.null&select=id`);
  const rows = (await res.json()) as { id: string }[];
  if (rows.length !== 1) throw new Error(`Link ativo esperado: 1, veio ${rows.length}`);
  return rows[0].id;
}

/** O mesmo token que o app calcula (HMAC-SHA256 do id do link com QUOTE_LINK_SECRET). */
export function quoteToken(linkId: string): string {
  const secret = process.env.QUOTE_LINK_SECRET;
  if (!secret) throw new Error("QUOTE_LINK_SECRET não está definida (.env.local)");
  return createHmac("sha256", secret).update(linkId).digest("base64url");
}

/**
 * Faz a proposta vencer (valid_until no passado). O banco não deixa mudar uma proposta emitida, então o gatilho é
 * desligado só dentro desta transação, no banco local de teste.
 */
export function expireQuote(quoteId: string): void {
  const sql = [
    "begin;",
    "alter table public.quotes disable trigger quotes_guard;",
    // A data também muda dentro do documento guardado, para a tela e o carimbo contarem a mesma história.
    `update public.quotes set valid_until = private.today_br() - 1, snapshot = jsonb_set(snapshot, '{conditions,validUntil}', to_jsonb((private.today_br() - 1)::text)) where id = '${quoteId}';`,
    "alter table public.quotes enable trigger quotes_guard;",
    "commit;",
  ].join(" ");
  execFileSync("docker", [
    "exec",
    "supabase_db_agrocusto",
    "psql",
    "-U",
    "postgres",
    "-v",
    "ON_ERROR_STOP=1",
    "-c",
    sql,
  ]);
}

/**
 * O e-mail do app só sai (para o Mailpit) no app de desenvolvimento; no build de produção, e na CI, fica desligado.
 * Abre a tela de e-mail da proposta emitida e diz em qual dos dois modos o app está.
 */
export async function mailMode(page: Page): Promise<"local" | "off"> {
  await page.getByRole("button", { name: "Enviar por e-mail" }).click();
  await page.getByRole("button", { name: "Enviar e-mail" }).waitFor();
  return (await page.getByText(/Ambiente de teste: o e-mail cai no Mailpit/).isVisible())
    ? "local"
    : "off";
}
