"use server";

import { headers } from "next/headers";
import { z } from "zod";
import {
  checkAccept,
  checkAdjust,
  QUOTE_TOKEN_RE,
  type PublicFieldErrors,
} from "@/domain/quotes/public";
import { notifyQuoteOwners } from "@/server/quotes/mail";
import { hashLinkToken } from "@/server/quotes/token";
import { clientIp } from "@/server/request";
import { checkRateLimit } from "@/server/security/rate-limit";
import { createAdminClient } from "@/server/supabase/admin";

/**
 * Ações do CLIENTE na página pública da proposta (F6, T6.6). Não há login: quem chama é qualquer pessoa com o link. Por
 * isso estas ações ficam em `PUBLIC_ACTIONS` (permissions.test.ts) e se protegem de outro jeito: o token precisa ser o
 * certo (hash conferido no banco), há limite de tentativas por IP e por link, os dados são validados aqui e de novo no
 * banco, e só a chave secreta do servidor executa as funções `public_quote_*`.
 */
export type PublicQuoteError =
  "notFound" | "revoked" | "expired" | "superseded" | "closed" | "tooMany" | "generic";

export type AcceptQuoteResult =
  | { status: "success"; name: string; at: string }
  | { status: "already"; name: string; at: string }
  | { status: "invalid"; fields: PublicFieldErrors }
  | { status: "error"; error: PublicQuoteError };

export type AdjustQuoteResult =
  | { status: "success" }
  | { status: "invalid"; fields: PublicFieldErrors }
  | { status: "error"; error: PublicQuoteError };

const tokenSchema = z.string().regex(QUOTE_TOKEN_RE);
const acceptInput = z.object({
  token: tokenSchema,
  name: z.string().max(400),
  taxId: z.string().max(40),
  agree: z.boolean(),
});
const adjustInput = z.object({
  token: tokenSchema,
  name: z.string().max(400),
  message: z.string().max(2000),
});

const RESULT_ERRORS: Record<string, PublicQuoteError> = {
  not_found: "notFound",
  revoked: "revoked",
  expired: "expired",
  superseded: "superseded",
  closed: "closed",
};

const HINT_FIELDS: Record<string, keyof PublicFieldErrors> = {
  invalid_name: "name",
  invalid_tax_id: "taxId",
  invalid_message: "message",
};

const resultOf = (data: unknown): { result: string; name?: string; at?: string } | null => {
  if (!data || typeof data !== "object" || !("result" in data)) return null;
  const r = data as { result: unknown; name?: unknown; at?: unknown };
  return typeof r.result === "string"
    ? {
        result: r.result,
        name: typeof r.name === "string" ? r.name : undefined,
        at: typeof r.at === "string" ? r.at : undefined,
      }
    : null;
};

async function who() {
  const h = await headers();
  return { ip: clientIp(h), ua: h.get("user-agent") };
}

/** O cliente aceita a proposta: nome, CPF/CNPJ opcional e a caixa "Li e aceito". Guarda IP e navegador como comprovante. */
export async function acceptQuoteAction(input: unknown): Promise<AcceptQuoteResult> {
  const request = acceptInput.safeParse(input);
  if (!request.success) return { status: "error", error: "notFound" };
  const { token, ...form } = request.data;
  const checked = checkAccept(form);
  if (!checked.ok) return { status: "invalid", fields: checked.fields };

  const hash = hashLinkToken(token);
  const { ip, ua } = await who();
  if (!(await checkRateLimit("quote-accept", { ip, link: hash }))) {
    return { status: "error", error: "tooMany" };
  }
  const { data, error } = await createAdminClient().rpc("public_quote_accept", {
    p_hash: hash,
    p_name: checked.value.name,
    p_tax_id: checked.value.taxId ?? "",
    p_ip: ip ?? "",
    p_ua: ua ?? "",
  });
  if (error) {
    const field = HINT_FIELDS[error.hint ?? ""];
    if (field) return { status: "invalid", fields: { [field]: "invalid" } };
    console.error(JSON.stringify({ level: "error", msg: "quote_accept_failed", code: error.code }));
    return { status: "error", error: "generic" };
  }
  const r = resultOf(data);
  if (r?.result === "ok" && r.name && r.at) {
    await notifyQuoteOwners({ tokenHash: hash, kind: "accepted", actorName: r.name, at: r.at });
  }
  if ((r?.result === "ok" || r?.result === "already") && r.name && r.at) {
    return { status: r.result === "ok" ? "success" : "already", name: r.name, at: r.at };
  }
  return { status: "error", error: RESULT_ERRORS[r?.result ?? ""] ?? "generic" };
}

/** O cliente pede ajuste: escreve o que precisa mudar. Não muda a situação; a empresa responde com uma versão nova. */
export async function requestQuoteAdjustAction(input: unknown): Promise<AdjustQuoteResult> {
  const request = adjustInput.safeParse(input);
  if (!request.success) return { status: "error", error: "notFound" };
  const { token, ...form } = request.data;
  const checked = checkAdjust(form);
  if (!checked.ok) return { status: "invalid", fields: checked.fields };

  const hash = hashLinkToken(token);
  const { ip } = await who();
  if (!(await checkRateLimit("quote-adjust", { ip, link: hash }))) {
    return { status: "error", error: "tooMany" };
  }
  const { data, error } = await createAdminClient().rpc("public_quote_adjust", {
    p_hash: hash,
    p_name: checked.value.name,
    p_message: checked.value.message,
  });
  if (error) {
    const field = HINT_FIELDS[error.hint ?? ""];
    if (field) return { status: "invalid", fields: { [field]: "invalid" } };
    console.error(JSON.stringify({ level: "error", msg: "quote_adjust_failed", code: error.code }));
    return { status: "error", error: "generic" };
  }
  const r = resultOf(data);
  if (r?.result === "ok") {
    await notifyQuoteOwners({
      tokenHash: hash,
      kind: "adjust_requested",
      actorName: checked.value.name,
      message: checked.value.message,
    });
    return { status: "success" };
  }
  return { status: "error", error: RESULT_ERRORS[r?.result ?? ""] ?? "generic" };
}
