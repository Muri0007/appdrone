import { existsSync } from "node:fs";
import { defineConfig } from "@playwright/test";

// Mesmas variáveis do app (URL e chave pública do Supabase local, Mailpit).
if (existsSync(".env.local")) process.loadEnvFile(".env.local");

/*
 * E2E (T2.10). Rodam contra o banco local (`pnpm db:start`), com os e-mails caindo no Mailpit e o anti-robô com as
 * chaves de teste. Local: usa o Edge instalado e reaproveita um `pnpm dev` aberto. CI: Chromium do Playwright e
 * `pnpm start` (build de produção feito antes).
 */
const PORT = Number(process.env.E2E_PORT ?? 3000);
const CI = Boolean(process.env.CI);

export default defineConfig({
  testDir: "e2e",
  timeout: 120_000,
  expect: { timeout: 15_000 },
  // Os testes usam o mesmo banco e as mesmas contas de exemplo: um de cada vez.
  workers: 1,
  fullyParallel: false,
  retries: CI ? 1 : 0,
  forbidOnly: CI,
  reporter: CI ? [["github"], ["html", { open: "never" }]] : "list",
  use: {
    baseURL: `http://localhost:${PORT}`,
    channel: CI ? undefined : "msedge",
    locale: "pt-BR",
    timezoneId: "America/Sao_Paulo",
    viewport: { width: 360, height: 780 },
    trace: "retain-on-failure",
  },
  webServer: {
    command: CI ? `pnpm start -p ${PORT}` : `pnpm dev -p ${PORT}`,
    url: `http://localhost:${PORT}/entrar`,
    reuseExistingServer: !CI,
    timeout: 180_000,
  },
});
