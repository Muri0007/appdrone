# ADR-0010 – Preço por hectare adotado arredondado para cima
Status: Aceita · 10/12/2026 (recomendação aprovada pelo dono)

## Contexto
`Resultado!B24 = IF(B23>0, B23, ROUNDUP(B17, 0))`: sem preço informado, o preço adotado é o sugerido arredondado para cima em R$ inteiros
(cenário padrão: R$ 119,32 → R$ 120,00). O CLAUDE.md §5 diz "arredondar só na apresentação".

## Decisão
Manter o comportamento da planilha: é **regra de negócio** (preço que será cobrado), não arredondamento de exibição.
O motor aplica `ceil` só neste ponto; todo o resto segue sem arredondamento. A tela mostra
"Preço sugerido R$ 119,32 → adotado R$ 120,00 (arredondado para cima)". Golden tests cobrem o caso.
