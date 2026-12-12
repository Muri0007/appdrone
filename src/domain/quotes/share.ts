/** Número da proposta, link de WhatsApp e robôs de pré-visualização (F6, decisões 4, 12 e T6.6). Sem cálculo. */

/** "0007". */
export const formatQuoteNumber = (n: number): string => String(n).padStart(4, "0");

/**
 * Telefone para o `wa.me`: só dígitos, com o 55 do Brasil. Aceita DDD + número (10 ou 11 dígitos) ou já com 55
 * (12 ou 13). Qualquer outra coisa devolve `null` (o WhatsApp abre sem destinatário e a pessoa escolhe).
 */
export function whatsappPhone(phone: string | null | undefined): string | null {
  const digits = (phone ?? "").replace(/\D/g, "").replace(/^0+/, "");
  if (digits.length === 10 || digits.length === 11) return `55${digits}`;
  if ((digits.length === 12 || digits.length === 13) && digits.startsWith("55")) return digits;
  return null;
}

/** Abre o WhatsApp **do dono** com a mensagem pronta; quem toca em enviar é ele. Nada é enviado pelo app. */
export function whatsappUrl(phone: string | null | undefined, text: string): string {
  const to = whatsappPhone(phone);
  return `https://wa.me/${to ?? ""}?text=${encodeURIComponent(text)}`;
}

const BOT =
  /(bot|crawl|spider|preview|slurp|facebookexternalhit|whatsapp|telegram|skype|embedly|quora|pinterest|vkshare|headless|curl|wget|python-requests)/i;
/**
 * Robô de pré-visualização (o WhatsApp abre o link sozinho quando a mensagem é montada). Não conta como "o cliente abriu".
 * Heurística. Sem identificação do navegador também conta como robô.
 */
export const isLikelyBot = (userAgent: string | null | undefined): boolean =>
  !userAgent || BOT.test(userAgent);
