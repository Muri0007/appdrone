import "server-only";
import { createHash, createHmac } from "node:crypto";
import { QUOTE_TOKEN_RE } from "@/domain/quotes/public";
import { serverEnv } from "@/server/env";

/**
 * Token do link público da proposta (F6, docs/F6-PLANO.md decisão 8): HMAC-SHA256 do id do link com `QUOTE_LINK_SECRET`,
 * em base64url (43 caracteres). O banco guarda só o SHA-256 do token; quem tem o banco não consegue montar o link, e o
 * dono logado reabre o link sem que o token fique guardado em lugar nenhum (ele é refeito a partir do id do link).
 * Trocar a chave invalida todos os links já enviados.
 */
export { QUOTE_TOKEN_RE };

export function signLinkToken(linkId: string, secret: string): string {
  return createHmac("sha256", secret).update(linkId).digest("base64url");
}

/** Mesmo hash que as funções `public_quote_*` do banco procuram (sha256, hex). */
export const hashLinkToken = (token: string): string =>
  createHash("sha256").update(token).digest("hex");

/** Token e hash de um link (ou `null` se a chave não está configurada: o app nem deveria ter subido). */
export function linkCredentials(linkId: string): { token: string; hash: string } {
  const token = signLinkToken(linkId, serverEnv().QUOTE_LINK_SECRET);
  return { token, hash: hashLinkToken(token) };
}

/** Endereço público da proposta. */
export const publicQuoteUrl = (token: string): string =>
  `${serverEnv().NEXT_PUBLIC_SITE_URL.replace(/\/$/, "")}/p/${token}`;
