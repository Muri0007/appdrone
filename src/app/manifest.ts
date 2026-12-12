import type { MetadataRoute } from "next";
import { getTranslations } from "next-intl/server";

/** Manifest do app instalável. Os ícones definitivos entram na T7.7. */
export default async function manifest(): Promise<MetadataRoute.Manifest> {
  const t = await getTranslations("app");
  return {
    name: t("name"),
    short_name: t("name"),
    description: t("description"),
    start_url: "/campo",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#1f5c3a",
    icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml" }],
  };
}
