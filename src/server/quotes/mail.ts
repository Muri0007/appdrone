import "server-only";
import { getTranslations } from "next-intl/server";
import { formatIsoDate } from "@/domain/quotes/dates";
import { formatQuoteNumber } from "@/domain/quotes/share";
import { formatDateTime, formatMoney } from "@/lib/format";
import { serverEnv } from "@/server/env";
import { mailDriver, sendMail } from "@/server/mail";
import { createAdminClient } from "@/server/supabase/admin";
import { parseQuoteDocument } from "@/domain/quotes/document";

/*
 * E-mails da proposta (F6 T6.7). Só o modo "local" (Mailpit) envia alguma coisa; com o envio real desligado (padrão e
 * produção) nada sai. Nenhum e-mail real é enviado sem a liberação do dono do produto (CLAUDE.md).
 */

const escapeHtml = (text: string) =>
  text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** Texto puro para HTML simples (parágrafos e quebras de linha). */
export function textToHtml(text: string): string {
  return text
    .split(/\n{2,}/)
    .map((p) => `<p>${escapeHtml(p).replace(/\n/g, "<br>")}</p>`)
    .join("");
}

const siteUrl = () => serverEnv().NEXT_PUBLIC_SITE_URL.replace(/\/$/, "");

export type ClientMailResult = { sent: boolean; driver: "local" | "off" };

/** "Você recebeu uma proposta": o e-mail para o cliente, com o link. Com o envio real desligado, não sai nada. */
export async function sendClientQuoteMail(input: {
  to: string;
  clientName: string;
  company: string;
  number: number;
  total: number;
  validUntil: string;
  url: string;
  note: string | null;
}): Promise<ClientMailResult> {
  const t = await getTranslations("quotes.mail");
  const number = formatQuoteNumber(input.number);
  const body =
    t("clientBody", {
      client: input.clientName,
      company: input.company,
      number,
      total: formatMoney(input.total),
      validUntil: formatIsoDate(input.validUntil),
      url: input.url,
    }) + (input.note ? `\n\n${input.note}` : "");
  return sendMail({
    to: input.to,
    subject: t("clientSubject", { number, company: input.company }),
    text: body,
    html: textToHtml(body),
  });
}

/**
 * Avisa a equipe (titular e administradores) que o cliente aceitou ou pediu ajuste. Melhor esforço: nunca faz o aceite
 * do cliente falhar. Só envia no modo local; o aviso de verdade é o que aparece dentro do app (Início e lista).
 */
export async function notifyQuoteOwners(input: {
  tokenHash: string;
  kind: "accepted" | "adjust_requested";
  actorName: string;
  message?: string;
  at?: string;
}): Promise<void> {
  try {
    if (mailDriver() === "off") return;
    const admin = createAdminClient();
    const { data: link } = await admin
      .from("public_links")
      .select("quote_id")
      .eq("token_hash", input.tokenHash)
      .maybeSingle();
    if (!link) return;
    const { data: quote } = await admin
      .from("quotes")
      .select("id, organization_id, job_id, number, snapshot")
      .eq("id", link.quote_id)
      .maybeSingle();
    if (!quote || quote.number === null) return;
    const doc = parseQuoteDocument(quote.snapshot);
    const { data: members } = await admin
      .from("memberships")
      .select("user_id")
      .eq("organization_id", quote.organization_id)
      .in("role", ["owner", "admin"]);
    const t = await getTranslations("quotes.mail");
    const number = formatQuoteNumber(quote.number);
    const url = `${siteUrl()}/servicos/${quote.job_id}/propostas/${quote.id}`;
    const accepted = input.kind === "accepted";
    const body = accepted
      ? t("ownerAcceptedBody", {
          name: input.actorName,
          number,
          total: doc ? formatMoney(doc.total.amount) : "",
          date: formatDateTime(input.at ?? new Date().toISOString()),
          url,
        })
      : t("ownerAdjustBody", { name: input.actorName, message: input.message ?? "", url });
    const subject = accepted
      ? t("ownerAcceptedSubject", { name: input.actorName, number })
      : t("ownerAdjustSubject", { name: input.actorName, number });
    for (const m of members ?? []) {
      const { data } = await admin.auth.admin.getUserById(m.user_id);
      const to = data.user?.email;
      if (to) await sendMail({ to, subject, text: body, html: textToHtml(body) });
    }
  } catch (error) {
    console.error(
      JSON.stringify({
        level: "error",
        msg: "quote_owner_mail_failed",
        error: error instanceof Error ? error.message : "unknown",
      }),
    );
  }
}
