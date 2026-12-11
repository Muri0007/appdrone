# ADR-0007 – E-mail transacional
Status: Aceita · 10/12/2026

## Alternativas
- **A. Resend.** Prós: API simples, React Email, plano gratuito inicial, bom com Vercel. Contras: empresa mais nova.
- **B. Amazon SES.** Prós: mais barato em volume. Contras: saída do sandbox, configuração e monitoramento mais trabalhosos.

## Decisão
**A. Resend**, atrás de uma interface `EmailSender` (troca sem refatorar). Subdomínio de envio `mail.<domínio>` com SPF, DKIM e DMARC
(`p=quarantine` após período de monitoramento). Em local/staging, e-mails vão para o Inbucket do Supabase CLI. **Nenhum e-mail real sem confirmação.**
