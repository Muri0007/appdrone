# Motor de cálculo

O motor (`src/engine`) refaz, em TypeScript puro, todas as contas da planilha de custos de pulverização com drone
(`reference/modelo-excel.json`). Ele roda no navegador a cada tecla e no servidor ao emitir documentos, com o mesmo
código. Decisões: ADR-0002 (motor isolado), ADR-0004 (estratégia), ADR-0017 (plano da F3) e ADR-0018 (correções).

Documentos gerados e conferidos pelo CI:

- [Relatório dos testes de ouro](motor/relatorio-ouro.md): os 59 casos, o resultado de cada um e as correções.
- [Mapa das células](motor/mapa-celulas.md): cada uma das 1.458 células de fórmula e o valor do motor que a
  reproduz, ou o motivo de ficar fora.

## Como usar

```ts
import { computeJob, explainCosts } from "@/engine";

// As entradas passam antes pelos schemas de src/domain/calc (o motor não valida).
const result = computeJob({ job, scenarios, closing }, settings, equipment);
result.pricing.adoptedPricePerHa; // preço por hectare
result.quote.total; // valor da proposta
const why = explainCosts(job, settings, equipment, result); // "Por que este valor?"
```

`scenarios` e `closing` são opcionais: sem eles, o resultado não traz `scenarios`, `closing` nem `finalReport`.

## Funções

Os nomes do código são em inglês (ADR-0003). O glossário completo está em `docs/GLOSSARIO.md`.

| Função | Em português | Abas da planilha | O que devolve |
| --- | --- | --- | --- |
| `computeJob` | calcular o serviço | todas | `JobResult`, com tudo abaixo |
| `computeSettingsDerived` | derivados dos parâmetros | Parâmetros | custo fixo mensal e por hora de campo, custo financeiro, deduções |
| `computeEquipmentCosts` | custos dos equipamentos | Equipamentos | custo por hora de voo de cada drone, gerador, veículo por km, EPIs e apoio por dia |
| `computeProductivity` | produtividade | 2-DURANTE (rendimento) | hectares por hora, voos, horas e dias de campo, energia, conferência do gerador |
| `computeStages` | custos das etapas | 1-ANTES, 2-DURANTE, 3-APÓS, Compras | as 43 linhas de custo, separadas pelo que as faz crescer |
| `computePricing` | preço | Resultado | custo total, preço mínimo e sugerido, preço adotado, lucro do dono, piloto, categorias |
| `computeQuote` | números da proposta | Orçamento | área, taxa, prazo, valor por hectare e total |
| `computeScenarios` | cenários | Cenários | cenário personalizado e as grades área × distância, clima e preço de mercado |
| `computeClosing` | fechamento | Diário de campo, Dados do app, Imprevistos, Compras, Previsto x Realizado, Relatório interno | realizado × previsto da operação, custos e resultado financeiro |
| `computeFinalReport` | números do relatório final | Relatório final | resumo da operação, aplicações e valores para o cliente |
| `explainCosts` | explicar os custos | – | a receita de cada linha de custo, em dados (o texto fica no catálogo `calcExplain`) |

## Ordem do cálculo

1. Parâmetros e equipamentos: custos por hora, por km e por dia.
2. Produtividade: hectares por hora de campo, horas e dias de campo.
3. Etapas: as 43 linhas de custo de antes, durante e depois do serviço.
4. Preço: custo direto, contingência, custo total, preço e resultado do dono.
5. Proposta: os números do Orçamento.
6. Cenários (opcional): recalcula o custo para outra área, distância, clima ou preço, sem refazer o serviço inteiro.
   Isso é possível porque cada custo é separado pelo que o faz crescer (por hectare, hora de campo, dia de campo,
   viagem, km, fixo e viagens extras).
7. Fechamento (opcional): compara o previsto com o que aconteceu e monta os números do Relatório final.

## Regras da planilha que o motor reproduz

- **Arredondamento.** `ROUNDUP` e `ROUND` com tolerância de 1e-9 para ruído de ponto flutuante, como o
  interpretador. Nunca devolvem −0.
- **Divisão protegida.** `IF(b>0; a/b; 0)` vira `divIfPositive`.
- **Células em branco.** `AVERAGE` ignora células vazias. `N()` transforma vazio em 0.
- **Preço "por dentro".** O preço sugerido é o custo total dividido por
  `1 − deduções − parte do piloto no preço − margem desejada`.
  - O divisor nunca fica abaixo de 0,05.
  - A soma das porcentagens dos pilotos para em 90%.
- **Preço adotado.** Sem preço de mercado, é o preço sugerido por hectare arredondado para cima, em reais inteiros
  (ADR-0010).
- **Situação do preço.**
  - Prejuízo quando o lucro do dono é negativo.
  - Abaixo da margem quando a margem fica mais de 0,01 ponto percentual abaixo da desejada.
- **Área obrigatória.** Área 0 dá erro na planilha. O formulário não aceita área 0 (ADR-0011).

## Onde o motor difere da planilha (ADR-0018)

Decidido com o dono do produto durante a F3. O relatório de ouro lista cada caso afetado.

1. **Grade D dos Cenários**, com o piloto ganhando sobre o lucro e prejuízo.
   - A planilha dividia o prejuízo com o piloto.
   - O motor segue a aba Resultado: com prejuízo, o piloto não recebe a porcentagem.
2. **Lucro do dono no cenário personalizado** quando o divisor do preço para no piso de 0,05.
   - A planilha mostrava preço × margem desejada.
   - O motor mostra o lucro de verdade nesse preço.
3. **Taxa sem base.** Quando falta a base de uma taxa do motor de cenários (área, horas ou dias zero), a taxa é 0. O
   motor nunca devolve NaN nem infinito.

## Os 70 IFERROR da planilha

| Células | Quantas | O que protege | No motor |
| --- | ---: | --- | --- |
| Cenários B9, B24:B31, B47:B54 | 17 | Horas de campo: divisão por (1 − perda por clima) | Perda de 100% dá 0 hora. O formulário só aceita perda abaixo de 100%. |
| Cenários B36:B42 | 7 | Horas de campo da grade de clima: divisão por (1 − perda por clima da linha) | Mesma regra. As perdas da grade também ficam abaixo de 100% no formulário. |
| Cenários D47:H54 | 40 | Margem do dono na grade D: divisões pela área do serviço | Taxas com `divIfPositive` (ADR-0018 §3). Com área 0, bloqueada no formulário, a planilha mostra 0% e o motor não dá erro. |
| Dados do app F21 | 1 | Taxa média de calda ponderada pela área, sem área lançada | `null` (vazio) quando não há área com calda. |
| Dados do app L21:P21 | 5 | Médias de altura, velocidade, faixa, temperatura e umidade sem nenhum valor | `null` (vazio) quando a coluna está vazia. |

## O que fica fora do motor

- **Texto de documento.** São 100 células que só montam texto: nomes digitados, frases com prazo e validade, o que
  está incluso, data, talhão e produto, rótulos repetidos. A montagem desse texto fica para a F6 (orçamento) e a F8
  (relatórios). Cada célula está listada no relatório de ouro, com o motivo.
- **Cálculo no banco de dados.** Nenhum. O servidor recalcula com o mesmo motor ao emitir um documento e grava o
  resultado com `ENGINE_VERSION`.

## Como o motor é testado

| Teste | O que garante |
| --- | --- |
| `golden.test.ts` | As 1.358 células comparadas batem com a planilha nos 59 casos (tolerância 1e-9). Toda célula de fórmula está no mapa ou na lista de texto. |
| `properties.test.ts` | 10 regras, cada uma com 200 entradas sorteadas dentro dos limites do formulário. Exemplos: nenhum NaN; as contas fecham; o preço cobre o custo; os dias cobrem as horas. |
| `explain.test.ts` | As parcelas de cada explicação refazem o total da linha, nos 59 casos e em entradas sorteadas. |
| `performance.test.ts` | Cálculo completo abaixo de 5 ms no Node. |
| `version.test.ts` | Os resultados não mudam sem a versão subir. |
| `motor-docs.test.ts` | O relatório de ouro e o mapa das células estão em dia. |
| Testes de cada módulo | Casos pequenos feitos à mão, inclusive os de borda que a planilha não cobre. |

Cobertura mínima de 95% no `src/engine`, conferida pelo CI. Hoje está em 100% das linhas.

O motor só importa do próprio motor. Ele não usa relógio, aleatoriedade, disco, rede, React nem Zod. O ESLint
confere isso (ADR-0002).

## Desempenho

Cálculo completo, com cenários e fechamento. A medição usa a mediana de 60 lotes de 20 cálculos. O caso máximo tem 3
drones e todas as listas no limite do formulário. `pnpm bench:engine` refaz a medição.

| Onde | CPU | Caso padrão | Caso máximo |
| --- | --- | ---: | ---: |
| Node 24 | normal | 0,22 ms | 0,38 ms |
| Edge 158 | normal | 0,21 ms | 0,36 ms |
| Edge 158 | 4× mais lenta | 0,98 ms | 1,79 ms |
| Edge 158 | 6× mais lenta (celular fraco) | 1,35 ms | 2,88 ms |

O limite é 5 ms. O pior lote medido foi 3,1 ms, no caso máximo com a CPU 6× mais lenta.

## Versão e como mudar uma regra

`ENGINE_VERSION` está em 1.1.0 (1.1.0: `explainEquipment`, só leitura, sem mudar nenhum valor) e é gravada junto de todo resultado salvo.

| Mudança | Versão |
| --- | --- |
| Muda algum valor calculado para a mesma entrada | MAJOR |
| Saída nova ou entrada nova opcional, sem mudar valor existente | MINOR |
| Arrumação ou desempenho, com os mesmos resultados | PATCH |

Para mudar uma regra de cálculo:

1. Escreva um ADR com a regra antiga, a nova e um exemplo com números.
2. Mude o motor e cubra a regra nova com casos de ouro. Se a planilha continuar com a regra antiga, registre a
   correção em `CORRECTED` (`src/engine/__fixtures__/cell-map.ts`), como no ADR-0018.
3. Suba `ENGINE_VERSION` e grave a impressão digital nova em `src/engine/__fixtures__/engine-versions.json`. O
   `version.test.ts` mostra o valor.
4. Regrave os documentos com `pnpm vitest run src/engine/motor-docs.test.ts -u` e confira o que mudou no relatório.
5. Registre no `CHANGELOG.md`.
