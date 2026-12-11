# ADR-0003 – Idioma do código
Status: Aceita · 10/12/2026

## Alternativas
- **A. Inglês** em código, tabelas, colunas e commits. Prós: padrão do ecossistema, bibliotecas e IA; evita acentos em identificadores. Contras: tradução de termos de domínio.
- **B. Português.** Prós: casa com a planilha. Contras: mistura com APIs em inglês, acentos proibidos geram nomes estranhos.

## Decisão
**A. Inglês**, com **glossário obrigatório** em `docs/GLOSSARIO.md` (criado na F3), por exemplo:
`job` = serviço, `sortie` = voo/sortie, `helper` = auxiliar, `pilot` = piloto, `field_day` = dia de campo,
`unexpected_expense` = imprevisto, `purchase` = compra, `daily_log` = diário de campo, `app_record` = dados do app,
`closing` = fechamento, `proposal` = orçamento/proposta.
- Interface e textos: pt-BR via catálogo de mensagens (next-intl).
- Commits: Conventional Commits **em inglês**.
- Exceção: documentos em `docs/` ficam em português (são para o dono).
