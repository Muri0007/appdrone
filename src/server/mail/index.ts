import "server-only";

/*
 * Envio de e-mail do app (convites), atrás de uma interface (docs/F2-PLANO.md §3).
 * Motores: "local" (Mailpit, só fora de produção; não chega a ninguém) e "off" (padrão). Envio real (Resend) só com
 * liberação do dono – ainda não existe aqui de propósito.
 */
export type MailDriver = "local" | "off";
export type Mail = { to: string; subject: string; text: string; html: string };
export type MailResult = { sent: boolean; driver: MailDriver };

export function mailDriver(): MailDriver {
  if (process.env.NODE_ENV === "production") return "off";
  return process.env.MAIL_DRIVER === "local" ? "local" : "off";
}

export async function sendMail(mail: Mail): Promise<MailResult> {
  const driver = mailDriver();
  if (driver === "off") return { sent: false, driver };
  const base = process.env.MAILPIT_URL ?? "http://127.0.0.1:54324";
  try {
    const res = await fetch(`${base}/api/v1/send`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        From: { Email: "nao-responda@agrocusto.local", Name: "AgroCusto" },
        To: [{ Email: mail.to }],
        Subject: mail.subject,
        Text: mail.text,
        HTML: mail.html,
      }),
    });
    return { sent: res.ok, driver };
  } catch {
    return { sent: false, driver };
  }
}
