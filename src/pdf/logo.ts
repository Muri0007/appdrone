import { sniffLogoType } from "@/domain/logo";

type Storage = { download: (path: string) => Promise<{ data: Blob | null; error: unknown }> };
export type PdfLogo = { data: Uint8Array; format: "png" | "jpg" };

/** Lê o logotipo copiado para a proposta. Só PNG e JPG entram no PDF (o react-pdf não lê WebP). */
export async function readPdfLogo(storage: Storage, path: string | null): Promise<PdfLogo | null> {
  if (!path) return null;
  const { data, error } = await storage.download(path);
  if (error || !data) return null;
  return pdfLogoOf(new Uint8Array(await data.arrayBuffer()));
}

/** PNG e JPG viram logotipo do PDF; qualquer outra coisa (WebP, arquivo estranho) vira `null`. */
export function pdfLogoOf(bytes: Uint8Array): PdfLogo | null {
  const type = sniffLogoType(bytes);
  if (type === "image/png") return { data: bytes, format: "png" };
  if (type === "image/jpeg") return { data: bytes, format: "jpg" };
  return null;
}
