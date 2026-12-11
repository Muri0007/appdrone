# ADR-0018 – Duas correções na aba Cenários e taxa zero quando falta a base
Status: Aceita · 11/12/2026. O dono escolheu "Corrigir" nas duas divergências.

## Contexto
O motor reproduz a planilha célula a célula (ADR-0004, ADR-0017). Ao montar os Cenários (T3.6), duas fórmulas deram um
número diferente da aba Resultado para a mesma situação. A regra da F3 é parar e perguntar ao dono.

1. **Grade D (margem do dono × preço de mercado), base do piloto "Lucro", com prejuízo.**
   - A planilha calcula `(1 − parte dos pilotos) × (1 − deduções − custo ÷ receita)` mesmo quando o valor é negativo:
     é como se o piloto dividisse o prejuízo.
   - No Resultado (B28), o piloto recebe `MAX(0, …)`: com prejuízo, ele não recebe e a perda é toda do dono.
   - Exemplo, 200 ha a R$ 50/ha: o Resultado dá −17,6% e a grade dá −14,1%. A grade mostrava um prejuízo menor que o
     real.
2. **Cenário personalizado, "Lucro líquido do dono" (B15).**
   - A planilha usa `preço × margem desejada`. Isso só vale enquanto o divisor do preço não bate no piso de 5%.
   - Exemplo, margem de 90%: a planilha mostra R$ 285.893, mas o lucro nesse preço é R$ 207.044.
   - Com margem de 60% ou menos (valores de exemplo), os dois dão igual.

Além disso, a planilha dá `#DIV/0!` nos Cenários quando a área do serviço é 0 (89 células). Com o mesmo erro, a grade D
mostra margem 0%, porque o `IFERROR` esconde o erro.

## Decisões
1. A grade D usa a regra do Resultado: com a base "Lucro", a margem é `(1 − parte dos pilotos) × m` quando `m ≥ 0`, e `m`
   quando há prejuízo. As bases "Receita bruta" e "Receita sem impostos" não mudam.
2. O lucro do cenário personalizado é o lucro real no preço calculado: `preço − deduções − piloto − custo total`, com o
   piloto pela mesma regra do Resultado.
3. Quando falta a base de uma taxa do motor de cenários, a taxa é 0, em vez de erro. Isso acontece com área 0, que o
   formulário bloqueia (ADR-0011), ou com zero horas ou zero dias de campo. O motor nunca devolve NaN nem infinito.

## Consequências
- No teste de ouro, as 41 células afetadas (Cenários!D47:H54 e B15) são comparadas com o valor corrigido.
  - O teste refaz esse valor a partir das outras células da própria planilha.
  - Fora das situações corrigidas, o valor continua igual ao da planilha.
  - Um teste confere que cada correção aparece em pelo menos um caso de ouro.
- No caso `area-zero`, as 40 células da grade D ficam fora da comparação. A planilha esconde o erro nelas; o motor usa
  taxa 0.
- A planilha em `reference/` não muda. O relatório de ouro (T3.12) lista estas correções.
