# ADR-0015 – Repositório público no GitHub
Status: Aceita · 10/12/2026 (escolha do dono: opção C)

## Contexto
O repositório `Muri0007/appdrone` foi criado privado. No plano gratuito do GitHub, a proteção de branch (exigir o check "CI"
na `main`) só existe em repositório público. O repositório contém `reference/` (planilha original, fórmulas por aba, modelo JSON,
protótipo), que é a especificação do cálculo e o diferencial do produto.

## Alternativas
- A. Privado + GitHub Pro (pago) – código e planilha protegidos, proteção de branch disponível.
- B. Privado sem proteção de branch – grátis; nada impede push direto na `main`.
- **C. Público** – grátis, com proteção de branch; código e `reference/` ficam visíveis para qualquer pessoa.

## Decisão
**C**, escolhida pelo dono ciente de que a planilha e as fórmulas ficam públicas.

## Consequências
- Qualquer pessoa pode ler e copiar o código e a planilha; o conteúdo pode ser indexado mesmo que o repositório volte a ser privado.
- Segredos continuam só em variáveis de ambiente (`.env.local` está no `.gitignore`); nunca colocar chave real em código, issue ou log de CI.
- Antes do lançamento (F12), reavaliar se o repositório volta a ser privado (opção A).
