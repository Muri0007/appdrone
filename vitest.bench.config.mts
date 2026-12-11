import { defineConfig } from "vitest/config";

/** Medição de tempo do motor no Node e no Edge (T3.11): `pnpm bench:engine`. Fica fora do `pnpm test`. */
export default defineConfig({
  resolve: { tsconfigPaths: true },
  test: {
    environment: "node",
    include: ["scripts/bench-engine.run.ts"],
    testTimeout: 300_000,
  },
});
