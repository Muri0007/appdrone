// Capturas da F2 para a revisão de design (CLAUDE.md §7.2): cada tela em 360, 768 e 1280 px e o erro mais comum de
// cada formulário em 360 px. Precisa do banco local (`pnpm db:reset` antes, para zerar os limites de tentativa) e do
// app rodando (de preferência `pnpm build && pnpm start -p 3100`, sem o selo do modo de desenvolvimento).
// Uso: node scripts/capturas-f2.mjs http://localhost:3100 docs/capturas/F2      (usa o Edge instalado)
import { chromium } from "@playwright/test";
import { existsSync, mkdirSync } from "node:fs";

if (existsSync(".env.local")) process.loadEnvFile(".env.local");
const [base, out] = process.argv.slice(2);
if (!base || !out) throw new Error("Uso: node scripts/capturas-f2.mjs <baseUrl> <pastaSaida>");
mkdirSync(out, { recursive: true });
const MAILPIT = process.env.MAILPIT_URL ?? "http://127.0.0.1:54324";
const ANA = { email: "ana@exemplo.local", password: "senha-local-ana" };

const browser = await chromium.launch({ channel: "msedge" });

async function settle(page) {
  await page.waitForLoadState("load");
  await page.waitForLoadState("networkidle", { timeout: 5000 }).catch(() => {});
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(400);
}

async function shot(page, name, width, { full = true } = {}) {
  await settle(page);
  await page.screenshot({ path: `${out}/${name}-${width}.png`, fullPage: full });
  console.log("ok", `${name}-${width}`);
}

async function captcha(page) {
  await page.waitForFunction(() =>
    [...document.querySelectorAll('input[name="captchaToken"]')].every((i) => i.value.length > 0),
  );
}

async function mail(to, subject) {
  const q = encodeURIComponent(`to:"${to}" subject:"${subject}"`);
  for (let i = 0; i < 60; i++) {
    const body = await (await fetch(`${MAILPIT}/api/v1/search?query=${q}`)).json();
    if (body.messages?.[0]) {
      const msg = await (await fetch(`${MAILPIT}/api/v1/message/${body.messages[0].ID}`)).json();
      const href = /href="([^"]*\/auth\/confirmar\?[^"]*)"/
        .exec(msg.HTML)[1]
        .replaceAll("&amp;", "&");
      const url = new URL(href);
      return base + url.pathname + url.search; // o e-mail aponta para o site_url (3000); usa o app desta captura
    }
    await new Promise((r) => setTimeout(r, 500));
  }
  throw new Error(`e-mail "${subject}" para ${to} não chegou`);
}

async function signIn(page, email, password) {
  await page.goto(base + "/entrar");
  await page.getByLabel("E-mail").fill(email);
  await page.getByLabel("Senha", { exact: true }).fill(password);
  await captcha(page);
  await page.getByRole("button", { name: "Entrar", exact: true }).click();
  await page.waitForURL(/\/inicio/);
}

for (const width of [360, 768, 1280]) {
  const mobile = width === 360;
  const viewport = { width, height: width < 768 ? 780 : 900 };

  // ───────────── Sem login ─────────────
  {
    const ctx = await browser.newContext({ viewport, locale: "pt-BR" });
    const page = await ctx.newPage();

    await page.goto(base + "/entrar");
    await shot(page, "entrar", width);
    if (mobile) {
      await page.getByLabel("E-mail").fill(ANA.email);
      await page.getByLabel("Senha", { exact: true }).fill("senha-errada-123");
      await captcha(page);
      await page.getByRole("button", { name: "Entrar", exact: true }).click();
      await page.getByText(/não conferem/).waitFor();
      await shot(page, "entrar-erro", width, { full: false });
    }

    await page.goto(base + "/entrar/codigo");
    await shot(page, "codigo-pedir", width);
    // E-mail sem conta: a tela segue igual (não revela quem tem conta) e nada é enviado.
    await page.getByLabel("E-mail").fill(`sem-conta-${width}@exemplo.local`);
    await captcha(page);
    await page.getByRole("button", { name: "Mandar código" }).click();
    await page.getByLabel("Código").waitFor();
    await shot(page, "codigo-digitar", width);
    if (mobile) {
      await page.getByLabel("Código").fill("000000");
      await page.getByRole("button", { name: "Entrar", exact: true }).click();
      await page.getByRole("alert").waitFor();
      await shot(page, "codigo-erro", width, { full: false });
    }

    await page.goto(base + "/criar-conta");
    await shot(page, "criar-conta", width);
    if (mobile) {
      await page.getByLabel("E-mail").fill("maria@exemplo.local");
      await page.getByLabel("Senha", { exact: true }).fill("123456");
      await page.getByRole("button", { name: "Criar conta", exact: true }).click();
      await page.waitForTimeout(600);
      await shot(page, "criar-conta-erro", width);
    }

    await page.goto(base + "/recuperar-senha");
    await shot(page, "recuperar-senha", width);
    if (mobile) {
      await page.getByLabel("E-mail").fill("maria@");
      await page.getByRole("button", { name: "Mandar link" }).click();
      await page.waitForTimeout(600);
      await shot(page, "recuperar-senha-erro", width, { full: false });
    }

    await page.goto(base + "/auth/link-vencido");
    await shot(page, "link-vencido", width);
    await page.goto(base + "/auth/confirmar?token_hash=exemplo&type=email&fluxo=cadastro");
    await shot(page, "confirmar-link", width);
    await page.goto(base + "/convite/token-que-nao-existe");
    await shot(page, "convite-invalido", width);
    await page.goto(base + "/termos");
    await shot(page, "termos", width);
    await ctx.close();
  }

  // ───────────── Conta nova: confira seu e-mail → onboarding → início → senha nova ─────────────
  {
    const ctx = await browser.newContext({ viewport, locale: "pt-BR" });
    const page = await ctx.newPage();
    const email = `captura-${width}-${Date.now()}@exemplo.local`;
    await page.goto(base + "/criar-conta");
    await page.getByLabel("E-mail").fill(email);
    await page.getByLabel("Senha", { exact: true }).fill("trator verde no talhao 42");
    await page.getByRole("checkbox").check();
    await captcha(page);
    await page.getByRole("button", { name: "Criar conta", exact: true }).click();
    await page.waitForURL(/verifique-seu-email/);
    await shot(page, "verifique-seu-email", width);

    await page.goto(await mail(email, "Confirme seu e-mail"));
    await page.getByRole("button", { name: "Confirmar e-mail" }).click();
    await page.waitForURL(/boas-vindas/);
    await shot(page, "onboarding-1-empresa", width);
    if (mobile) {
      await page.getByRole("button", { name: "Continuar" }).click();
      await page.waitForTimeout(600);
      await shot(page, "onboarding-1-erro", width, { full: false });
    }
    await page.getByLabel("Nome da empresa").fill("Pulveriza Cerrado");
    await page.getByRole("button", { name: "Continuar" }).click();
    await page.getByLabel("Estado principal").waitFor();
    await shot(page, "onboarding-2-estado", width);
    await page.getByLabel("Estado principal").selectOption("MT");
    await page.getByRole("button", { name: "Continuar" }).click();
    await page.getByLabel("Pulverização").waitFor();
    await shot(page, "onboarding-3-servicos", width);
    await page.getByLabel("Pulverização").check();
    await page.getByRole("button", { name: "Criar empresa" }).click();
    await page.waitForURL(/inicio/);
    await shot(page, "inicio", width);

    await page.goto(base + "/nova-senha");
    await shot(page, "nova-senha", width);
    if (mobile) {
      await page.getByLabel("Senha nova").fill("12345678");
      await page.getByRole("button", { name: "Salvar nova senha" }).click();
      await page.waitForTimeout(600);
      await shot(page, "nova-senha-erro", width, { full: false });
    }
    await ctx.close();
  }

  // ───────────── Titular com empresa: Mais, Equipe, convite, Minha conta ─────────────
  let inviteLink;
  {
    const ctx = await browser.newContext({ viewport, locale: "pt-BR" });
    const page = await ctx.newPage();
    await signIn(page, ANA.email, ANA.password);

    await page.goto(base + "/mais");
    await shot(page, "mais", width);
    await page.goto(base + "/mais/equipe");
    await shot(page, "equipe", width);

    await page.getByRole("button", { name: "Convidar pessoa" }).click();
    await page.getByLabel("E-mail da pessoa").waitFor();
    await shot(page, "convite-criar", width, { full: false });
    if (mobile) {
      await page.getByLabel("E-mail da pessoa").fill("joao@");
      await page.getByRole("button", { name: "Criar convite" }).click();
      await page.waitForTimeout(600);
      await shot(page, "convite-criar-erro", width, { full: false });
    }
    await page.getByLabel("E-mail da pessoa").fill(`joao-${width}@exemplo.local`);
    await page.getByRole("button", { name: "Criar convite" }).click();
    await page.getByLabel("Link do convite").waitFor();
    inviteLink = await page.getByLabel("Link do convite").inputValue();
    await shot(page, "convite-criado", width, { full: false });
    await page.getByRole("button", { name: "Pronto" }).click();
    await shot(page, "equipe-com-convite", width);

    await page.goto(base + "/mais/conta");
    await shot(page, "conta", width);
    await page.getByRole("button", { name: "Excluir conta" }).click();
    await page.getByLabel(/Para confirmar/).waitFor();
    if (mobile) {
      await page.getByLabel(/Para confirmar/).fill("outro@exemplo.local");
      await page.getByRole("button", { name: "Excluir minha conta" }).click();
      await page.getByText("O e-mail digitado não é o da sua conta.").waitFor();
      await shot(page, "conta-excluir-erro", width, { full: false });
    } else {
      await shot(page, "conta-excluir", width, { full: false });
    }
    await ctx.close();
  }

  // ───────────── Convite aberto por quem ainda não tem conta ─────────────
  {
    const ctx = await browser.newContext({ viewport, locale: "pt-BR" });
    const page = await ctx.newPage();
    const url = new URL(inviteLink);
    await page.goto(base + url.pathname + url.search);
    await shot(page, "convite-aceitar", width);
    await ctx.close();
  }
}
await browser.close();
