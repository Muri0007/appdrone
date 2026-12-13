# ADR-0019: estilo "Talhão vivo"

- **Data:** 12/12/2026 · **Situação:** aceita (o dono escolheu a opção A entre três maquetes).

## Contexto
O `DESIGN.md` pedia um visual contido (sem sombra, sem gradiente, sem animação de entrada). Ao ver o app, o dono achou feio,
sem cor e sem movimento.

## Decisão
Adotar o estilo "Talhão vivo" (`DESIGN.md` §10): três cores novas em `src/styles/tokens.css` (`--field`, `--sprout`,
`--press`), botão principal amarelo em relevo, blocos arredondados e o mapa do talhão animado como régua do serviço.
Documentos para o cliente final não mudam.

## Consequências
- Os pares novos entram em `scripts/contrast-pairs.json` e passam no contraste.
- O amarelo deixa de ser só "você preenche aqui": também marca o botão principal das telas convertidas.
- As demais telas convivem com o estilo antigo até serem convertidas.
