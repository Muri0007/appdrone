import { Atkinson_Hyperlegible, Bricolage_Grotesque } from "next/font/google";

/** next/font baixa as fontes no build e serve do próprio domínio: nenhuma chamada ao Google em tempo de execução. */
export const bricolage = Bricolage_Grotesque({
  subsets: ["latin", "latin-ext"],
  weight: ["500", "700"],
  variable: "--font-bricolage",
  display: "swap",
});

export const atkinson = Atkinson_Hyperlegible({
  subsets: ["latin", "latin-ext"],
  weight: ["400", "700"],
  variable: "--font-atkinson",
  display: "swap",
});
