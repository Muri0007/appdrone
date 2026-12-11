# Riscos de cálculo e premissas a expor ao usuário (T0.6)

Status: **proposta F0**. Fonte: `reference/formulas-por-aba.md` e `reference/modelo-excel.json`.
Verificação do oráculo (10/12/2026): o interpretador reproduz as **1.458 fórmulas** com **0 divergências** no cenário padrão.

## A. Conflitos planilha × CLAUDE.md (decididos em 10/12/2026: A1 → ADR-0010, A3 → ADR-0011, A2 conforme proposta)
| # | Ponto | Onde | Conflito | Proposta |
|---|---|---|---|---|
| A1 | **Preço por hectare adotado é arredondado para cima em R$ inteiros** quando você não informa um preço | `Resultado!B24 = ROUNDUP(B17,0)` | O CLAUDE.md §5 manda "arredondar só na apresentação", mas aqui o arredondamento **muda receita, lucro e margem** | Manter igual à planilha (é regra de negócio, não apresentação) e mostrar na tela "preço sugerido R$ 119,32 → adotado R$ 120,00 (arredondado para cima)" (valores do cenário padrão). Registrar em ADR. |
| A2 | **Conferências da planilha usam `ROUND(…, 2)`** (categorias × custo direto; cenários × resultado) | `Resultado!B80`, `Cenários!B19` | O CLAUDE.md pede diferença 0 com tolerância 1e-9 | Os testes do motor usam 1e-9 (mais rígido); a tela mostra a conferência com 2 casas como a planilha. |
| A3 | **Dias de campo**: `Resultado` dá 0 dias quando não há horas, mas `Cenários` usa `MAX(1, …)` (sempre ≥ 1 dia) | `2-DURANTE!B45` × `Cenários!B10` | Com área 0 os dois motores divergem; o invariante "cenários = custo direto" quebra nesse caso | Reproduzir a planilha e **bloquear área 0** como campo obrigatório (não é um serviço real). |

## B. Divisões sem proteção na planilha (viram validação de campo)
A planilha deixa estas contas darem erro; o produto deve impedir a entrada e explicar o motivo (F4 T4.8).
| Entrada | Fórmula afetada | Regra de validação proposta |
|---|---|---|
| Tempo de carga de uma bateria (`Equipamentos!B40`) | sorties/h que a recarga entrega (`2-DURANTE!B22`) | > 0 |
| Ciclos × aproveitamento e anos × ciclos/ano (`B32..B35`) | custo da bateria por ciclo (`B43`) | todos > 0 |
| Eficiência do carregador (`B39`) | energia por sortie (`B44`) | > 0 e ≤ 1 |
| Perda por vento/clima (`2-DURANTE!B6`) | horas com paradas `= horas / (1 − perda)` | 0 ≤ perda < 1 (sugerir máx. 0,6) |
| Vida útil em horas/anos/km, horas por ano (drones, gerador, veículo) | depreciação e capital por hora | > 0 |
| Produtividade do drone de mapeamento (`Equipamentos!B90`) com mapeamento = Sim | horas de campo por ha (`2-DURANTE!B40`) | > 0 quando mapeamento ligado |
| Horas úteis de voo por dia (`2-DURANTE!B5`) | dias de campo | > 0 |
| Taxa de aplicação L/ha (`1-ANTES!B9`) | ha por tanque (protegido com IF, mas resulta em 0 sorties) | > 0 |

## C. Premissas que pesam muito e devem aparecer como "premissa" (âmbar, editável, com ajuda)
1. **Eficiência de campo** (0,85 no exemplo): multiplica a capacidade teórica; 10 pontos mudam a produtividade em ~12%.
2. **Perda por vento, clima e paradas** (10%): entra dividindo (`÷ (1 − perda)`), então cresce rápido acima de 30%.
3. **Tempo em solo por sortie** (3,5 min) e **autonomia da bateria com tanque cheio** (9 min): definem ciclo e gargalo.
4. **Tempo de carga, nº de carregadores e nº de baterias**: definem o gargalo de recarga (alerta "ALERTA: RECARGA").
5. **Aproveitamento real dos ciclos de bateria** (80%) e ciclos nominais: custo por ciclo é um dos maiores itens.
6. **Horas de voo por ano** e **dias de campo por ano**: rateiam depreciação, capital e EPIs. Valores otimistas barateiam o serviço.
7. **Horas de campo faturadas por mês** (50 h): rateiam todos os custos fixos mensais.
8. **Custo de oportunidade do capital** (10% a.a.).
9. **Parte da energia vinda do gerador** (100%) e **consumo do gerador sob carga** (3,5 L/h).
10. **Base de cálculo do piloto** (Receita bruta / sem impostos / Lucro): muda o preço sensivelmente; mostrar comparação das 3 bases.
11. **Impostos, inadimplência, taxas e prazo de recebimento**: alíquota **nunca** tem padrão "oficial"; marcar "confirme com seu contador".
12. **Contingência** (5%) e **margem desejada** (25%).

## D. Textos da planilha específicos do dono (generalizar no produto)
Rótulos citam equipamentos do dono: "Diesel **Hilux**", "Lavagem do **T70P e do Mavic**", "Km rodados pela **Hilux**".
No produto, usar o nome cadastrado do veículo/drone ("Diesel do veículo (Hilux)"). Só muda o texto, não o cálculo.

## E. Riscos de implementação do motor
- Textos "Sim"/"Não" e listas (base do piloto, modo de EPIs) viram enums tipados; os golden tests cobrem cada valor.
- 70 `IFERROR` na planilha: cada um vira ramo explícito com teste (lista em `docs/MOTOR.md` na F3).
- Funções usadas: `SUMIF(S)`, `SUMPRODUCT`, `MIN/MAX`, `ROUNDUP`, `IF/AND`, `N()`: semântica de célula vazia do Excel (vazio = 0 em soma, "" em texto) deve ser reproduzida.
- O previsto × realizado reescala custos por fatores (`fa_ha`, `fa_h`, `fa_d`, `fa_v`) e soma imprevistos de "Sem categoria" como resíduo (`Previsto x Realizado!C66`): cobrir com golden.
