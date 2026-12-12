import path from "node:path";
import { Font } from "@react-pdf/renderer";

/** Famílias registradas no react-pdf (arquivos em `src/assets/fonts`, licença OFL; veja o LEIA-ME de lá). */
export const PDF_TEXT = "Atkinson";
export const PDF_DISPLAY = "Bricolage";

let registered = false;

/**
 * Registra as fontes uma vez por processo. O react-pdf só lê `.woff`/`.ttf` (não `.woff2`) e embute no PDF só os
 * caracteres usados. Sem hifenização: palavra que não cabe vai inteira para a linha de baixo.
 */
export function registerPdfFonts(): void {
  if (registered) return;
  const dir = path.join(process.cwd(), "src", "assets", "fonts");
  Font.register({
    family: PDF_TEXT,
    fonts: [
      { src: path.join(dir, "AtkinsonHyperlegible-Regular.woff"), fontWeight: 400 },
      { src: path.join(dir, "AtkinsonHyperlegible-Bold.woff"), fontWeight: 700 },
    ],
  });
  Font.register({
    family: PDF_DISPLAY,
    fonts: [
      { src: path.join(dir, "BricolageGrotesque-Medium.woff"), fontWeight: 500 },
      { src: path.join(dir, "BricolageGrotesque-Bold.woff"), fontWeight: 700 },
    ],
  });
  Font.registerHyphenationCallback((word) => [word]);
  registered = true;
}
