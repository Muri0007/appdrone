import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

export default defineConfig({
  plugins: [react()],
  resolve: { tsconfigPaths: true },
  test: {
    environment: "happy-dom",
    setupFiles: ["./vitest.setup.ts"],
    include: ["src/**/*.test.{ts,tsx}", "scripts/**/*.test.{ts,mjs}"],
    coverage: {
      provider: "v8",
      include: ["src/**/*.{ts,tsx}"],
      exclude: ["src/**/*.test.{ts,tsx}", "src/app/**", "src/**/__fixtures__/**"],
      // F3: o motor de cálculo tem cobertura mínima de 95% (docs/F3-PLANO.md).
      thresholds: {
        "src/engine/**": { statements: 95, branches: 95, functions: 95, lines: 95 },
      },
    },
  },
});
