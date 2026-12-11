/** Logotipo da empresa: PNG, JPG ou WebP até 2 MB (sem SVG, que pode carregar script). */
export const LOGO_MAX_BYTES = 2 * 1024 * 1024;
export const LOGO_TYPES = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/webp": "webp",
} as const;
export type LogoMime = keyof typeof LOGO_TYPES;

/** Descobre o tipo pelos primeiros bytes do arquivo (não confia na extensão nem no que o navegador diz). */
export function sniffLogoType(bytes: Uint8Array): LogoMime | null {
  const b = bytes;
  if (
    b.length >= 8 &&
    b[0] === 0x89 &&
    b[1] === 0x50 &&
    b[2] === 0x4e &&
    b[3] === 0x47 &&
    b[4] === 0x0d &&
    b[5] === 0x0a &&
    b[6] === 0x1a &&
    b[7] === 0x0a
  ) {
    return "image/png";
  }
  if (b.length >= 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return "image/jpeg";
  if (
    b.length >= 12 &&
    String.fromCharCode(b[0], b[1], b[2], b[3]) === "RIFF" &&
    String.fromCharCode(b[8], b[9], b[10], b[11]) === "WEBP"
  ) {
    return "image/webp";
  }
  return null;
}

export type LogoProblem = "logoType" | "logoSize";

export function logoProblem(bytes: Uint8Array): LogoProblem | null {
  if (bytes.length === 0 || bytes.length > LOGO_MAX_BYTES)
    return bytes.length === 0 ? "logoType" : "logoSize";
  return sniffLogoType(bytes) ? null : "logoType";
}
