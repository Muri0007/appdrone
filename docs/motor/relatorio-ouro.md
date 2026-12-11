# Relatório dos testes de ouro do motor

Gerado por `src/engine/motor-docs.test.ts`. O CI confere que este arquivo está em dia com o motor e a planilha.

## Resumo

- Motor: versão 1.0.0.
- Oráculo: a planilha (`reference/modelo-excel.json`), recalculada pelo interpretador de fórmulas. O interpretador foi conferido com o próprio Excel nas 1.060 fórmulas das abas originais.
- Casos de ouro: 59.
- Células de fórmula da planilha: 1.458.
  - 1.358 são comparadas com o motor em todo caso.
  - 100 só montam texto de documento (F6/F8) e estão listadas no fim, com o motivo.
- Comparações feitas: 79.993. **Todas batem.**
  - 79.250 são idênticas.
  - As outras diferem no máximo 2,2e-16 (diferença relativa). A tolerância é 1e-9, com piso 1 para valores perto de zero.
- Células em branco das tabelas de etapas que o motor tem de dar 0: 252 por caso, todas 0.
- Correções de propósito (ADR-0018): 498 valores em 15 casos. Estão detalhadas abaixo.

## Casos

| Caso | O que testa | Comparadas | Idênticas | Maior diferença | Corrigidas (ADR-0018) | Puladas |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| padrao | Valores de exemplo da planilha | 1.358 | 1.325 | 1,6e-16 | 0 | 0 |
| pares-01 | Combinação por pares das opções; área, distância e vento sorteados | 1.358 | 1.349 | 2,0e-16 | 0 | 0 |
| pares-02 | Combinação por pares das opções; área, distância e vento sorteados | 1.358 | 1.353 | 2,1e-16 | 0 | 0 |
| pares-03 | Combinação por pares das opções; área, distância e vento sorteados | 1.358 | 1.358 | 0 | 22 | 0 |
| pares-04 | Combinação por pares das opções; área, distância e vento sorteados | 1.358 | 1.348 | 2,2e-16 | 0 | 0 |
| pares-05 | Combinação por pares das opções; área, distância e vento sorteados | 1.358 | 1.349 | 2,0e-16 | 0 | 0 |
| pares-06 | Combinação por pares das opções; área, distância e vento sorteados | 1.358 | 1.354 | 1,3e-16 | 40 | 0 |
| pares-07 | Combinação por pares das opções; área, distância e vento sorteados | 1.358 | 1.354 | 1,3e-16 | 32 | 0 |
| pares-08 | Combinação por pares das opções; área, distância e vento sorteados | 1.358 | 1.333 | 2,0e-16 | 0 | 0 |
| pares-09 | Combinação por pares das opções; área, distância e vento sorteados | 1.358 | 1.351 | 1,9e-16 | 0 | 0 |
| pares-10 | Combinação por pares das opções; área, distância e vento sorteados | 1.358 | 1.350 | 1,5e-16 | 0 | 0 |
| pares-11 | Combinação por pares das opções; área, distância e vento sorteados | 1.358 | 1.355 | 2,2e-16 | 0 | 0 |
| pares-12 | Combinação por pares das opções; área, distância e vento sorteados | 1.358 | 1.352 | 2,0e-16 | 0 | 0 |
| pares-13 | Combinação por pares das opções; área, distância e vento sorteados | 1.358 | 1.351 | 1,7e-16 | 0 | 0 |
| pares-14 | Combinação por pares das opções; área, distância e vento sorteados | 1.358 | 1.346 | 2,0e-16 | 0 | 0 |
| pares-15 | Combinação por pares das opções; área, distância e vento sorteados | 1.358 | 1.351 | 1,7e-16 | 40 | 0 |
| pares-16 | Combinação por pares das opções; área, distância e vento sorteados | 1.358 | 1.351 | 1,7e-16 | 40 | 0 |
| extremo-menor-servico | Limites de área (5 a 5.000 ha), distância (0 a 600 km) e vento (0 a 40%) | 1.358 | 1.324 | 1,1e-16 | 0 | 0 |
| extremo-maior-servico | Limites de área (5 a 5.000 ha), distância (0 a 600 km) e vento (0 a 40%) | 1.358 | 1.350 | 1,9e-16 | 0 | 0 |
| extremo-pequeno-e-longe | Limites de área (5 a 5.000 ha), distância (0 a 600 km) e vento (0 a 40%) | 1.358 | 1.350 | 1,9e-16 | 0 | 0 |
| extremo-grande-e-perto | Limites de área (5 a 5.000 ha), distância (0 a 600 km) e vento (0 a 40%) | 1.358 | 1.325 | 1,1e-16 | 0 | 0 |
| sorteio-01 | Opções e quase todos os números sorteados (semente fixa) | 1.358 | 1.349 | 2,1e-16 | 0 | 0 |
| sorteio-02 | Opções e quase todos os números sorteados (semente fixa) | 1.358 | 1.350 | 1,9e-16 | 0 | 0 |
| sorteio-03 | Opções e quase todos os números sorteados (semente fixa) | 1.358 | 1.345 | 2,1e-16 | 0 | 0 |
| sorteio-04 | Opções e quase todos os números sorteados (semente fixa) | 1.358 | 1.352 | 1,8e-16 | 0 | 0 |
| sorteio-05 | Opções e quase todos os números sorteados (semente fixa) | 1.358 | 1.356 | 1,9e-16 | 0 | 0 |
| sorteio-06 | Opções e quase todos os números sorteados (semente fixa) | 1.358 | 1.358 | 0 | 0 | 0 |
| sorteio-07 | Opções e quase todos os números sorteados (semente fixa) | 1.358 | 1.358 | 0 | 0 | 0 |
| sorteio-08 | Opções e quase todos os números sorteados (semente fixa) | 1.358 | 1.352 | 1,3e-16 | 40 | 0 |
| sorteio-09 | Opções e quase todos os números sorteados (semente fixa) | 1.358 | 1.340 | 2,0e-16 | 0 | 0 |
| sorteio-10 | Opções e quase todos os números sorteados (semente fixa) | 1.358 | 1.356 | 1,7e-16 | 0 | 0 |
| sorteio-11 | Opções e quase todos os números sorteados (semente fixa) | 1.358 | 1.341 | 2,0e-16 | 0 | 0 |
| sorteio-12 | Opções e quase todos os números sorteados (semente fixa) | 1.358 | 1.351 | 1,5e-16 | 40 | 0 |
| sorteio-13 | Opções e quase todos os números sorteados (semente fixa) | 1.358 | 1.356 | 1,7e-16 | 40 | 0 |
| sorteio-14 | Opções e quase todos os números sorteados (semente fixa) | 1.358 | 1.350 | 1,7e-16 | 40 | 0 |
| sorteio-15 | Opções e quase todos os números sorteados (semente fixa) | 1.358 | 1.355 | 2,2e-16 | 0 | 0 |
| sorteio-16 | Opções e quase todos os números sorteados (semente fixa) | 1.358 | 1.354 | 1,6e-16 | 0 | 0 |
| sorteio-17 | Opções e quase todos os números sorteados (semente fixa) | 1.358 | 1.351 | 1,6e-16 | 40 | 0 |
| sorteio-18 | Opções e quase todos os números sorteados (semente fixa) | 1.358 | 1.341 | 2,1e-16 | 0 | 0 |
| sorteio-19 | Opções e quase todos os números sorteados (semente fixa) | 1.358 | 1.351 | 1,9e-16 | 0 | 0 |
| sorteio-20 | Opções e quase todos os números sorteados (semente fixa) | 1.358 | 1.358 | 0 | 28 | 0 |
| sorteio-21 | Opções e quase todos os números sorteados (semente fixa) | 1.358 | 1.354 | 1,2e-16 | 36 | 0 |
| sorteio-22 | Opções e quase todos os números sorteados (semente fixa) | 1.358 | 1.351 | 1,7e-16 | 0 | 0 |
| sorteio-23 | Opções e quase todos os números sorteados (semente fixa) | 1.358 | 1.357 | 1,7e-16 | 0 | 0 |
| sorteio-24 | Opções e quase todos os números sorteados (semente fixa) | 1.358 | 1.353 | 1,3e-16 | 40 | 0 |
| borda-tanque-limita | Taxa de aplicação alta: o tanque acaba antes da bateria | 1.358 | 1.329 | 5,6e-17 | 0 | 0 |
| borda-abaixo-da-margem | Preço praticado com lucro, mas abaixo da margem desejada | 1.358 | 1.325 | 1,6e-16 | 0 | 0 |
| borda-divisor-minimo | Dois pilotos com 45% cada: a parte dos pilotos para em 90% e o divisor do preço para em 0,05 | 1.358 | 1.358 | 0 | 1 | 0 |
| borda-zero-baterias | Kit sem baterias informadas | 1.358 | 1.325 | 1,6e-16 | 0 | 0 |
| borda-sem-drone-ativo | Nenhum drone marcado para o serviço (bloqueado no produto) | 1.358 | 1.337 | 1,1e-16 | 0 | 0 |
| fechamento-01-igual-ao-previsto | Diário com os mesmos dias, hectares e horas do previsto | 1.358 | 1.325 | 1,6e-16 | 0 | 0 |
| fechamento-02-dias-a-mais | Dois dias de campo a mais por chuva, com dois dias de viagem | 1.358 | 1.326 | 1,4e-16 | 0 | 0 |
| fechamento-03-compras-reais | Compras reais diferentes do previsto, inclusive diesel, EPIs e água da calda | 1.358 | 1.325 | 1,6e-16 | 0 | 0 |
| fechamento-04-imprevistos | Imprevistos em todas as categorias e um lançamento sem categoria | 1.358 | 1.325 | 1,6e-16 | 0 | 0 |
| fechamento-05-valor-faturado | Valor realmente faturado informado e menos hectares aplicados | 1.358 | 1.325 | 1,6e-16 | 0 | 0 |
| fechamento-06-dados-do-app | Aplicações do app do drone lançadas, com e sem dose | 1.358 | 1.325 | 1,6e-16 | 0 | 0 |
| fechamento-07-tudo-junto-lucro | Dois drones, dorme na fazenda, piloto sobre o lucro: diário, compras, imprevistos e app | 1.358 | 1.350 | 1,2e-16 | 19 | 0 |
| fechamento-08-tudo-junto-sem-impostos | Piloto sobre a receita sem impostos, sem mapeamento, faturado informado e muitos dias | 1.358 | 1.328 | 1,1e-16 | 0 | 0 |
| area-zero | Área 0 (ADR-0011): bloqueada no produto; documenta o que a planilha faz | 1.229 | 1.229 | 0 | 0 | 129 |

Puladas: no caso `area-zero` a planilha dá erro (#DIV/0!), em parte escondido por IFERROR. O formulário não aceita área 0 (ADR-0011).

## Correções de propósito (ADR-0018)

Nestas células o motor dá outro valor de propósito, decidido com o dono do produto. O teste confere o valor refeito com a regra nova.

### ADR-0018 §1

Grade D dos Cenários (margem do dono para cada preço de mercado, D47:H54), com o piloto ganhando sobre o lucro e prejuízo: a planilha dividia o prejuízo com o piloto; o motor segue o Resultado, e a perda é toda do dono. Valores em fração (−0,5 = −50%).

| Caso | Células corrigidas | Exemplo | Planilha | Motor |
| --- | ---: | --- | ---: | ---: |
| pares-03 | 22 | Cenários!D47 | -9,114 | -11,3924 |
| pares-06 | 40 | Cenários!D47 | -3,9007 | -6,5012 |
| pares-07 | 32 | Cenários!D47 | -7,7422 | -12,9037 |
| pares-15 | 40 | Cenários!D47 | -10,7929 | -13,4912 |
| pares-16 | 40 | Cenários!D47 | -13,2098 | -16,5123 |
| sorteio-08 | 40 | Cenários!D47 | -12,5622 | -21,0282 |
| sorteio-12 | 40 | Cenários!D47 | -10,7576 | -13,8397 |
| sorteio-13 | 40 | Cenários!D47 | -6,5837 | -7,5097 |
| sorteio-14 | 40 | Cenários!D47 | -14,9629 | -19,4474 |
| sorteio-17 | 40 | Cenários!D47 | -14,3503 | -19,0626 |
| sorteio-20 | 28 | Cenários!D47 | -6,2968 | -7,1661 |
| sorteio-21 | 36 | Cenários!D47 | -8,9917 | -14,2499 |
| sorteio-24 | 40 | Cenários!D47 | -23,2789 | -31,3014 |
| fechamento-07-tudo-junto-lucro | 19 | Cenários!D47 | -3,1832 | -5,3053 |

### ADR-0018 §2

Lucro do dono no cenário personalizado (B15) quando o divisor do preço para no piso de 5%: a planilha mostrava preço × margem desejada; o motor mostra o lucro de verdade nesse preço.

| Caso | Células corrigidas | Exemplo | Planilha | Motor |
| --- | ---: | --- | ---: | ---: |
| borda-divisor-minimo | 1 | Cenários!B15 (Lucro líquido do dono) | 82.218,4317 | -15.858,0208 |

## Células que só montam texto de documento

Não entram no motor: a montagem do texto fica para a F6 (orçamento) e a F8 (relatórios).

- repete o nome do drone digitado em Equipamentos: 2-DURANTE B12, C12, D12.
- texto do documento (F6/F8): repete dado digitado do serviço ou da empresa: Orçamento C11, C12, C13; Relatório final C5, C6, C7, C11.
- texto do documento (F6): o que está incluso, pelas opções do serviço: Orçamento C21, C22, C23, C24.
- frase do documento (F6) com prazo de pagamento ou validade: Orçamento C28, C29.
- frase do documento (F8) com o prazo de pagamento: Relatório final C70.
- texto do documento (F8): data, talhão e produto digitados: Relatório final A33, B33, C33, A35, B35, C35, A37, B37, C37, A39, B39, C39, A41, B41, C41, A43, B43, C43, A45, B45, C45, A47, B47, C47, A49, B49, C49, A51, B51, C51, A53, B53, C53, A55, B55, C55, A57, B57, C57, A59, B59, C59, A61, B61, C61.
- texto do documento (F8): resumo da aplicação montado com os números do app: Relatório final A34, A36, A38, A40, A42, A44, A46, A48, A50, A52, A54, A56, A58, A60, A62.
- rótulo da categoria, texto fixo repetido do Previsto x Realizado: Relatório interno A32, A33, A34, A35, A36, A37, A38, A39, A40, A41, A42, A43, A44, A45, A46, A47, A48, A49, A50, A51, A52, A53, A54.
