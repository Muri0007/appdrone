import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    rules: {
      "@typescript-eslint/no-explicit-any": "error",
      "@typescript-eslint/ban-ts-comment": ["error", { "ts-ignore": true, "ts-nocheck": true }],
    },
  },
  {
    // ADR-0002: o motor de cálculo é puro e isolado. Nada de fora de src/engine.
    files: ["src/engine/**/*.ts"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: ["@/*", "!@/engine", "!@/engine/*"],
              message: "src/engine não pode importar de fora do motor (ADR-0002).",
            },
            { group: ["../*"], message: "Use @/engine/... dentro do motor." },
            {
              group: ["react", "react-dom", "next", "next/*", "@supabase/*", "zod"],
              message: "O motor é TypeScript puro (CLAUDE.md §4).",
            },
          ],
        },
      ],
      "no-restricted-properties": [
        "error",
        { object: "Date", property: "now", message: "O motor não usa relógio (CLAUDE.md §4)." },
        {
          object: "Math",
          property: "random",
          message: "O motor não usa aleatoriedade (CLAUDE.md §4).",
        },
      ],
      "no-restricted-globals": ["error", "fetch", "window", "document", "localStorage"],
    },
  },
  {
    // O motor roda no navegador: nada de disco ou rede. Só os testes e os casos de ouro leem arquivos.
    files: ["src/engine/**/*.ts"],
    ignores: ["src/engine/**/*.test.ts", "src/engine/__fixtures__/**"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: ["@/*", "!@/engine", "!@/engine/*"],
              message: "src/engine não pode importar de fora do motor (ADR-0002).",
            },
            { group: ["../*"], message: "Use @/engine/... dentro do motor." },
            {
              group: [
                "react",
                "react-dom",
                "next",
                "next/*",
                "@supabase/*",
                "zod",
                "node:*",
                "fs",
                "path",
              ],
              message: "O motor é TypeScript puro (CLAUDE.md §4).",
            },
            { group: ["@/engine/__fixtures__/*"], message: "Casos de ouro são só para testes." },
          ],
        },
      ],
    },
  },
  {
    // ADR-0016: a chave secreta (ignora a RLS) só pode ser usada dentro de src/server.
    files: ["src/**/*.{ts,tsx}"],
    ignores: ["src/server/**", "src/engine/**"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: ["@/server/supabase/admin", "@/server/env"],
              message: "Chave secreta só dentro de src/server (ADR-0016).",
            },
          ],
        },
      ],
    },
  },
  {
    // Componentes de interface não acessam dados direto: recebem por props ou chamam server actions.
    files: ["src/components/**/*.{ts,tsx}"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: ["@/server/*", "!@/server/actions", "!@/server/actions/*"],
              message: "Componentes não importam src/server (só server actions).",
            },
          ],
        },
      ],
    },
  },
  globalIgnores([".next/**", "out/**", "build/**", "next-env.d.ts", "reference/**", "coverage/**"]),
]);

export default eslintConfig;
