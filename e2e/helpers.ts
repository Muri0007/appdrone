import { execFileSync } from "node:child_process";
import { type Browser, expect, type Page, test } from "@playwright/test";

/** Contas e empresas do `supabase/seed.sql` (só existem no banco local). */
export const ANA = {
  email: "ana@exemplo.local",
  password: "senha-local-ana",
  org: "Pulveriza Exemplo MT",
  orgId: "a0000000-0000-4000-8000-0000000000aa",
};
export const BIA = {
  email: "bia@exemplo.local",
  password: "senha-local-bia",
  org: "Drone Exemplo GO",
  orgId: "b0000000-0000-4000-8000-0000000000bb",
};

export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "http://127.0.0.1:54321";
export const PUBLISHABLE_KEY = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? "";
const MAILPIT_URL = process.env.MAILPIT_URL ?? "http://127.0.0.1:54324";

/** E-mail único por execução (o banco local não é limpo entre execuções). */
export function uniqueEmail(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.floor(Math.random() * 1e4)}@exemplo.local`;
}

/** Espera o anti-robô (Turnstile de teste) entregar o token nos formulários da tela. */
export async function waitForCaptcha(page: Page): Promise<void> {
  await page.waitForFunction(() => {
    const inputs = [...document.querySelectorAll<HTMLInputElement>('input[name="captchaToken"]')];
    return inputs.length === 0 || inputs.every((i) => i.value.length > 0);
  });
}

export async function signIn(page: Page, email: string, password: string): Promise<void> {
  await page.goto("/entrar");
  await page.getByLabel("E-mail").fill(email);
  await page.getByLabel("Senha", { exact: true }).fill(password);
  await waitForCaptcha(page);
  await page.getByRole("button", { name: "Entrar", exact: true }).click();
}

export async function signOut(page: Page): Promise<void> {
  await page.goto("/mais");
  await page.getByRole("button", { name: "Sair da conta" }).click();
  await expect(page).toHaveURL(/\/entrar\?motivo=saiu/);
}

type MailSummary = { ID: string; Subject: string };

/** Último e-mail para `to` com `subject` no assunto, lido pela API do Mailpit (nada é enviado de verdade). */
export async function waitForMail(to: string, subject: string, text?: string): Promise<string> {
  // `text` (opcional) é um trecho do corpo que só este e-mail tem (ex.: o id da proposta), para não pegar um antigo.
  const query = encodeURIComponent(`to:"${to}" subject:"${subject}"${text ? ` "${text}"` : ""}`);
  let found: MailSummary | undefined;
  await expect
    .poll(
      async () => {
        const res = await fetch(`${MAILPIT_URL}/api/v1/search?query=${query}`);
        const body = (await res.json()) as { messages?: MailSummary[] };
        found = body.messages?.[0];
        return Boolean(found);
      },
      { timeout: 30_000, message: `e-mail "${subject}" para ${to}` },
    )
    .toBe(true);
  const res = await fetch(`${MAILPIT_URL}/api/v1/message/${found!.ID}`);
  const message = (await res.json()) as { HTML: string };
  return message.HTML;
}

/** Link de confirmação (/auth/confirmar…) dentro do HTML do e-mail, já sem os `&amp;`. */
export function confirmLink(html: string): string {
  const match = /href="([^"]*\/auth\/confirmar\?[^"]*)"/.exec(html);
  if (!match) throw new Error("Link /auth/confirmar não encontrado no e-mail");
  return match[1].replaceAll("&amp;", "&");
}

/**
 * Token de acesso de uma conta, pedido direto ao Supabase Auth (só para testar a API sem passar pelo app).
 * O anti-robô local usa a chave secreta de teste da Cloudflare, que aceita qualquer token.
 */
export async function accessToken(email: string, password: string): Promise<string> {
  const res = await fetch(`${SUPABASE_URL}/auth/v1/token?grant_type=password`, {
    method: "POST",
    headers: { apikey: PUBLISHABLE_KEY, "Content-Type": "application/json" },
    body: JSON.stringify({
      email,
      password,
      gotrue_meta_security: { captcha_token: "XXXX.DUMMY.TOKEN.XXXX" },
    }),
  });
  const body = (await res.json()) as { access_token?: string; msg?: string };
  if (!body.access_token) throw new Error(`Login na API falhou: ${res.status} ${body.msg ?? ""}`);
  return body.access_token;
}

/** Chamada à API de dados (PostgREST) como a pessoa dona do token. */
export async function rest(token: string, path: string, init: RequestInit = {}) {
  return fetch(`${SUPABASE_URL}/rest/v1/${path}`, {
    ...init,
    headers: {
      apikey: PUBLISHABLE_KEY,
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
      ...init.headers,
    },
  });
}

// ───────────────────────── Apoio dos testes de cadastros (F4) ─────────────────────────
const SECRET_KEY = process.env.SUPABASE_SECRET_KEY ?? "";

/** Chamada à API de dados com a chave secreta (ignora a RLS): só para preparar e limpar dados de teste. */
export async function adminRest(path: string, init: RequestInit = {}) {
  return fetch(`${SUPABASE_URL}/rest/v1/${path}`, {
    ...init,
    headers: {
      apikey: SECRET_KEY,
      Authorization: `Bearer ${SECRET_KEY}`,
      "Content-Type": "application/json",
      Prefer: "return=representation",
      ...init.headers,
    },
  });
}

/** Apaga tudo que a empresa cadastrou (parâmetros, equipamentos, clientes), para o teste partir do zero. */
export async function resetCadastros(orgId: string): Promise<void> {
  // Serviço (e a proposta dele) aponta para cliente, propriedade e equipamento: sai antes, senão o banco recusa.
  await resetServicos(orgId);
  for (const table of [
    "properties",
    "clients",
    "support_gear",
    "ppe_items",
    "mapping_drones",
    "vehicles",
    "generators",
    "batteries",
    "drones",
    "org_settings",
  ]) {
    const res = await adminRest(`${table}?organization_id=eq.${orgId}`, { method: "DELETE" });
    if (!res.ok) throw new Error(`Limpar ${table} falhou: ${res.status} ${await res.text()}`);
  }
}

/** Cria uma pessoa (confirmada) e a coloca na empresa com o papel dado. Devolve e-mail e senha. */
export async function createMember(orgId: string, role: "admin" | "member") {
  const email = uniqueEmail(role);
  const password = "senha-de-teste-forte-123";
  const res = await fetch(`${SUPABASE_URL}/auth/v1/admin/users`, {
    method: "POST",
    headers: {
      apikey: SECRET_KEY,
      Authorization: `Bearer ${SECRET_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ email, password, email_confirm: true }),
  });
  const user = (await res.json()) as { id?: string; msg?: string };
  if (!user.id) throw new Error(`Criar usuário falhou: ${res.status} ${user.msg ?? ""}`);
  const link = await adminRest("memberships", {
    method: "POST",
    body: JSON.stringify({ organization_id: orgId, user_id: user.id, role }),
  });
  if (!link.ok) throw new Error(`Vincular à empresa falhou: ${link.status} ${await link.text()}`);
  return { email, password, id: user.id };
}

/**
 * Zera só os contadores de tentativa de login no banco local. A suíte inteira entra mais de 8 vezes com a mesma conta em
 * poucos minutos (um login por arquivo de teste) e o limite do app, de propósito, barra isso; os testes que
 * conferem o limite não usam esta função.
 */
export function resetLoginLimits(): void {
  execFileSync("docker", [
    "exec",
    "supabase_db_agrocusto",
    "psql",
    "-U",
    "postgres",
    "-v",
    "ON_ERROR_STOP=1",
    "-c",
    "delete from private.rate_limits where key like 'login:%'",
  ]);
}

/**
 * Entra uma vez e guarda a sessão em `file`. Os testes do arquivo reaproveitam com `test.use({ storageState: file })`:
 * o login do app limita a 8 tentativas por e-mail a cada 15 minutos (ADR-0016), então um login por teste estoura.
 */
export async function saveSession(
  browser: Browser,
  file: string,
  email: string,
  password: string,
): Promise<void> {
  resetLoginLimits();
  // `storageState: undefined`: este contexto parte sem sessão (o describe do teste já aponta para o arquivo a criar).
  const context = await browser.newContext({
    baseURL: test.info().project.use.baseURL,
    storageState: undefined,
  });
  const page = await context.newPage();
  await signIn(page, email, password);
  await expect(page).toHaveURL(/\/inicio/);
  await context.storageState({ path: file });
  await context.close();
}

// ───────────────────────── Apoio dos testes de serviços (F5) ─────────────────────────
type Fixture = {
  settings: object;
  drone: object;
  battery: object;
  generator: object;
  vehicle: object;
  mapping: object;
  ppe: object[];
  support: object[];
};

async function insertAdmin(table: string, rows: object | object[]) {
  const res = await adminRest(table, { method: "POST", body: JSON.stringify(rows) });
  if (!res.ok) throw new Error(`Inserir em ${table} falhou: ${res.status} ${await res.text()}`);
  return (await res.json()) as { id: string }[];
}

/**
 * Cadastros de exemplo da planilha, já confirmados (sem marca de "exemplo"): parâmetros, 1 drone com kit de baterias,
 * gerador, veículo, drone de mapeamento, EPIs e apoio. Com isso o serviço de exemplo da planilha dá R$ 119,32/ha.
 * O arquivo vem de src/domain/cadastros/e2e-fixture.test.ts. Apaga os cadastros e os serviços da empresa antes.
 */
export async function seedCadastros(orgId: string, overrides: { settings?: object } = {}) {
  await resetServicos(orgId);
  await resetCadastros(orgId);
  const { default: fixture } = (await import("./fixtures/cadastros-exemplo.json", {
    with: { type: "json" },
  })) as { default: Fixture };
  const org = { organization_id: orgId };
  await insertAdmin("org_settings", {
    ...org,
    data: { ...fixture.settings, ...overrides.settings },
    example_flags: [],
    schema_version: 1,
  });
  const [drone] = await insertAdmin("drones", {
    ...org,
    ...fixture.drone,
    slot: 1,
    example_fields: [],
  });
  await insertAdmin("batteries", {
    ...org,
    ...fixture.battery,
    drone_id: drone.id,
    example_fields: [],
  });
  await insertAdmin("generators", { ...org, ...fixture.generator, example_fields: [] });
  await insertAdmin("vehicles", { ...org, ...fixture.vehicle, example_fields: [] });
  await insertAdmin("mapping_drones", { ...org, ...fixture.mapping, example_fields: [] });
  await insertAdmin(
    "ppe_items",
    fixture.ppe.map((p, i) => ({ ...org, ...p, sort_order: i + 1, example_fields: [] })),
  );
  await insertAdmin(
    "support_gear",
    fixture.support.map((p, i) => ({ ...org, ...p, sort_order: i + 1, example_fields: [] })),
  );
  return { droneId: drone.id };
}

/** Apaga os serviços da empresa (e o que depende deles), para o teste partir do zero. */
export async function resetServicos(orgId: string): Promise<void> {
  // Sem DELETE para o app (nem soft delete de serviço aprovado): só a chave secreta consegue, por isso a ordem manual.
  for (const table of [
    "job_events",
    "job_results",
    "job_extras",
    "job_purchases",
    "job_inputs",
    "jobs",
  ]) {
    const res = await adminRest(`${table}?organization_id=eq.${orgId}`, { method: "DELETE" });
    if (!res.ok) throw new Error(`Limpar ${table} falhou: ${res.status} ${await res.text()}`);
  }
  const res = await adminRest(`purchase_templates?organization_id=eq.${orgId}`, {
    method: "DELETE",
  });
  if (!res.ok)
    throw new Error(`Limpar purchase_templates falhou: ${res.status} ${await res.text()}`);
}

/** Muda alguns parâmetros da empresa sem mexer nos equipamentos nem nos serviços. */
export async function updateSettings(orgId: string, patch: object): Promise<void> {
  const read = await adminRest(`org_settings?organization_id=eq.${orgId}&select=data`);
  const [row] = (await read.json()) as { data: object }[];
  const res = await adminRest(`org_settings?organization_id=eq.${orgId}`, {
    method: "PATCH",
    body: JSON.stringify({ data: { ...row.data, ...patch } }),
  });
  if (!res.ok) throw new Error(`Mudar parâmetros falhou: ${res.status} ${await res.text()}`);
}

/** Dá um cliente e uma propriedade ao serviço (para poder marcar como orçado sem passar pela tela de cadastro). */
export async function giveJobClient(orgId: string, jobId: string): Promise<void> {
  const created = await adminRest("clients?select=id", {
    method: "POST",
    headers: { Prefer: "return=representation" },
    body: JSON.stringify({ organization_id: orgId, name: "João da Silva", city: "Sorriso" }),
  });
  if (!created.ok)
    throw new Error(`Criar cliente falhou: ${created.status} ${await created.text()}`);
  const [client] = (await created.json()) as { id: string }[];
  const prop = await adminRest("properties?select=id", {
    method: "POST",
    headers: { Prefer: "return=representation" },
    body: JSON.stringify({
      organization_id: orgId,
      client_id: client.id,
      name: "Fazenda Boa Vista",
      city: "Sorriso",
    }),
  });
  if (!prop.ok) throw new Error(`Criar propriedade falhou: ${prop.status} ${await prop.text()}`);
  const [property] = (await prop.json()) as { id: string }[];
  const res = await adminRest(`jobs?id=eq.${jobId}&organization_id=eq.${orgId}`, {
    method: "PATCH",
    body: JSON.stringify({ client_id: client.id, property_id: property.id }),
  });
  if (!res.ok)
    throw new Error(`Ligar cliente ao serviço falhou: ${res.status} ${await res.text()}`);
}
