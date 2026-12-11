import "server-only";
import type { Mail } from "./index";

const esc = (s: string) =>
  s.replace(
    /[&<>"']/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!,
  );

/** E-mail do convite (pt-BR), no mesmo visual dos e-mails do Supabase (supabase/templates). */
export function invitationEmail(p: {
  to: string;
  orgName: string;
  inviterName: string | null;
  roleLabel: string;
  link: string;
  expiresOn: string;
}): Mail {
  const who = p.inviterName ? `${p.inviterName} chamou você` : "Você foi chamado";
  const intro = `${who} para a equipe da ${p.orgName} na AgroCusto, como ${p.roleLabel.toLowerCase()}.`;
  const text = `${intro}\n\nPara entrar na equipe, abra o link (vale até ${p.expiresOn} e funciona uma vez):\n${p.link}\n\nSe você não esperava este convite, ignore este e-mail.`;
  const html = `<!doctype html><html lang="pt-BR"><body style="margin:0;padding:0;background:#F6F9F7;font-family:Arial,Helvetica,sans-serif;color:#10231A;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#F6F9F7;"><tr><td style="padding:24px 16px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;background:#FFFFFF;border:1px solid #D6E0DA;border-radius:2px;">
<tr><td style="padding:20px 24px;border-bottom:4px solid #1F5C3A;font-size:20px;font-weight:bold;color:#0F3D2A;">AgroCusto</td></tr>
<tr><td style="padding:24px;font-size:16px;line-height:1.5;">
<h1 style="margin:0 0 12px;font-size:22px;color:#0F3D2A;">Convite para a equipe</h1>
<p style="margin:0 0 20px;">${esc(intro)}</p>
<p style="margin:0 0 20px;"><a href="${esc(p.link)}" style="display:inline-block;background:#1F5C3A;color:#FFFFFF;text-decoration:none;font-weight:bold;padding:14px 20px;border-radius:4px;">Ver convite</a></p>
<p style="margin:0 0 20px;font-size:14px;">O link vale até ${esc(p.expiresOn)} e funciona uma vez.</p>
<p style="margin:0;font-size:14px;">Se você não esperava este convite, ignore este e-mail.</p>
</td></tr></table></td></tr></table></body></html>`;
  return { to: p.to, subject: `Convite para a equipe da ${p.orgName}`, text, html };
}
