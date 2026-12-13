import { createSerwistRoute } from "@serwist/turbopack";

/** Gera /serwist/sw.js no build (F7, decisão 2). */
export const { dynamic, dynamicParams, revalidate, generateStaticParams, GET } = createSerwistRoute(
  {
    swSrc: "src/app/sw.ts",
    useNativeEsbuild: true,
  },
);
