import type { MetadataRoute } from "next";

/** Até a página de venda (F13), nada é indexado. Na F13 a raiz "/" e as páginas públicas passam a ser liberadas. */
export default function robots(): MetadataRoute.Robots {
  return { rules: [{ userAgent: "*", disallow: ["/", "/p/"] }] };
}
