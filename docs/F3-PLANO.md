# F3 – Plano do motor de cálculo (aprovado em 11/12/2026: "seguir com as recomendações")

Data: 11/12/2026. Branch `f3-motor`, que entra na `main` por pull request com o CI verde.
A F3 não tem tela, então não passa pela revisão de design (CLAUDE.md §7.2). A primeira tela que usa o motor é a da F5.

## 0. O ponto de partida (conferido hoje)
- **Interpretador de referência (oráculo):** recalculei a planilha inteira com o interpretador e comparei com os valores que o
  Excel salvou no arquivo. As **1.060 fórmulas** das 12 abas do Excel v3 que têm fórmula batem, com **0 divergências** e tolerância de 1e-9.
- **Abas novas:** Dados do app, Relatório final e Relatório interno vieram do protótipo e não têm valor salvo pelo Excel. Para
  essas 3 abas, o interpretador é a única referência (ADR-0004).
- **O que cada aba tem:**

| Aba | Fórmulas | O que é |
|---|---|---|
| Parâmetros, Equipamentos | 8 + 61 | custos unitários (depreciação, capital, bateria por ciclo, energia, gerador, veículo, EPIs) |
| 1-ANTES, Compras, 2-DURANTE, 3-APÓS | 75 + 59 + 130 + 30 | produtividade, dias, matriz de custos por etapa, 32 linhas de compras |
| Resultado | 125 | custo direto, contingência, divisor, preço, lucro, margem, 22 categorias |
| Cenários | 178 | motor reduzido `eng(área, distância, vento, margem)` e 3 grades |
| Diário de campo, Imprevistos, Dados do app | 10 + 8 + 45 | somas do realizado: 20 dias, 60 imprevistos, 15 aplicações |
| Previsto x Realizado | 360 | fatores, compras reais, imprevistos, dias a mais, lucro real |
| Orçamento, Relatório final, Relatório interno | 16 + 154 + 199 | quase tudo é **cópia** de valores de outras abas ou montagem de texto; poucas contas novas (ex.: litros de calda = área × taxa) |

## 1. Decisões (alternativas + recomendação)

| # | Decisão | A | B | C | Recomendo |
|---|---|---|---|---|---|
| 1 | Como o motor calcula | **Funções TypeScript tipadas**, um módulo por etapa (já aceito no ADR-0004) | Interpretador de fórmulas rodando no produto | – | **A**, ver a comparação abaixo. |
| 2 | Formato das listas | Igual à planilha: posições fixas (3 drones, 32 compras, 60 imprevistos, 20 dias, 15 aplicações) | **Listas de tamanho livre**, com limite só onde a planilha tem regra: drones de 1 a 3, pilotos 1 ou 2, auxiliares 0 a 2 | Tudo livre, inclusive mais de 3 drones | **B**. O app não fica preso a 20 dias de diário ou 32 compras, e o MODELO-DADOS já prevê "até 3 drones". As somas da planilha (`SUMIF`) valem igual para listas de qualquer tamanho. Nos testes de ouro, as linhas da planilha viram itens da lista. C muda a regra de divisão da área e pede ADR. |
| 3 | Até onde vai o motor | **Todo número do produto**: as 12 abas de cálculo mais as poucas contas novas dos documentos | Só as 12 abas de cálculo; as contas dos documentos ficam para F6/F8 | – | **A**. O objetivo da fase é que **nenhum número dependa de tela**. A montagem de texto dos documentos ("Incluso no valor", "Voos: 12 · 3,4 h de voo") fica para F6/F8, que testam contra os mesmos casos de ouro. |
| 4 | Casos de ouro | **Gerados uma vez e guardados no git** (`src/engine/__fixtures__/*.json`, ~1,5 MB). `pnpm gen:golden` refaz os arquivos e o CI confere se nada mudou | O interpretador roda dentro de cada teste | – | **A**. O teste fica rápido e não depende da pasta `reference/` em tempo de execução, e toda mudança de caso aparece no pull request. |
| 5 | Quais casos (mínimo 40) | Escolhidos à mão | **Combinação por pares** das opções (base do piloto, nº de drones, pilotos, auxiliares, mapeamento, visita, volta diária) + valores numéricos sorteados com **semente fixa** + casos de previsto × realizado | Sorteio novo a cada execução | **B**. Com cerca de 15 casos, toda dupla de opções aparece pelo menos uma vez. A semente fixa torna o sorteio reproduzível. Total previsto: 1 padrão + ~15 por pares + ~24 sorteados + ~8 de fechamento, **cerca de 48 casos**. C não é reproduzível. |
| 6 | "Por que este valor?" (`explain`) | Texto pronto em português dentro do motor | **Dados estruturados no motor** (fórmula, termos, valores e unidades); o texto fica no catálogo `messages/pt-BR.json` | Rastro gravado durante todo cálculo | **B**. Segue a regra de não ter texto solto (next-intl) e serve direto à tela da F5. É calculado **só quando pedido**, então não pesa nos 5 ms. Um teste monta o texto em português para eu revisar. C deixa todo cálculo mais lento. |
| 7 | Testes de propriedade | **`fast-check`** (só no desenvolvimento; nada vai para o app) | Laços aleatórios escritos à mão | – | **A**. Biblioteca padrão para isso e citada na fase. Quando um teste falha, ela reduz a entrada ao menor caso que ainda falha, o que ajuda muito a achar o bug. **É dependência nova: preciso do seu ok.** |
| 8 | Onde ficam os tipos e o Zod | **O motor define seus próprios tipos**, sem depender de nada. Os schemas Zod ficam em `src/domain`, e o TypeScript confere que eles produzem exatamente esses tipos | Zod dentro do motor | O motor importa os tipos de `src/domain` | **A**. A fase exige "zero dependências externas no `engine`", e a regra de lint já impede B e C. Unidade, mínimo, máximo, padrão e exemplo de cada campo ficam em `src/domain`; o texto de ajuda (nota da coluna D da planilha) vai para `messages/pt-BR.json`. |
| 9 | Nomes no código | **Inglês** (ADR-0003): `computeJob(input, settings, equipment)` e `CompanySettings`, com `docs/GLOSSARIO.md` (que o ADR-0003 marcou para a F3) | Português, como no exemplo do CLAUDE.md §5 (`calcularServico`, `ConfigEmpresa`) | – | **A**. O CLAUDE.md manda escolher o idioma uma vez, em ADR, e o ADR-0003 escolheu inglês. O exemplo do §5 é ilustrativo. O `docs/MOTOR.md` mostra o nome em português ao lado de cada função. |

**Decisão 1 em detalhe (o que a fase pede para eu explicar):**
| | A. Funções tipadas | B. Interpretador no produto |
|---|---|---|
| Manutenção | Regras com nome ("custo da bateria por ciclo"), fáceis de ler e mudar com ADR | Endereços de célula viram a "API" (`'2-DURANTE'!B22`); mexer numa linha quebra outras |
| Desempenho | Bem abaixo de 5 ms | Ler as fórmulas e recalcular a planilha toda a cada tecla; tende a passar de 5 ms no celular |
| Testes | Testes por etapa + propriedades + ouro | Só testes de ouro; não dá para tipar as entradas |
| Risco de divergir da planilha | Existe na tradução; é controlado por ~48 casos de ouro, comparando célula a célula | Quase zero no começo, mas listas de tamanho livre não cabem numa grade fixa |

**Números:** `number` comum do JavaScript, como manda o CLAUDE.md §5. A planilha e o interpretador também calculam assim, por isso
uma biblioteca decimal faria o motor **divergir** da planilha.

**Comparação nos testes de ouro:** um número do motor bate com a planilha quando
`|motor − planilha| ≤ 1e-9 × max(1, |planilha|)`. O `max(1, …)` existe para valores perto de zero, como a diferença entre
previsto e realizado. Textos (OK/ALERTA, "Sim"/"Não") têm de ser idênticos. Se precisar da tolerância de 1e-6 em alguma soma
grande, cada caso fica listado e explicado no `docs/MOTOR.md`.

## 2. Tarefas (uma por commit, nesta ordem)
| # | Tarefa | Pronto quando |
|---|---|---|
| T3.0 | ADR-0017 com as decisões acima e `docs/GLOSSARIO.md` (termo da planilha → nome no código) | ADR aceito |
| T3.8 | **Primeiro o oráculo:** `scripts/gen-golden` gera ~48 casos (entradas + valor de **toda** célula de fórmula) e `pnpm gen:golden --check` entra no CI | Rodar duas vezes dá arquivos idênticos |
| T3.1 | Tipos do motor + Zod em `src/domain`: `CompanySettings` (Parâmetros), `Equipment` (drones, baterias, gerador, veículo, drone de mapeamento, EPIs, apoio), `JobInput` (ANTES/DURANTE/APÓS, compras, imprevistos), `FieldLog` (diário), `FieldApplication` (dados do app), `Closing` (fechamento) | Cada campo tem unidade, mín./máx., padrão, exemplo e ajuda; testes dos limites da RISCOS-CALCULO §B |
| T3.2 | `engine/equipment` | Células de Parâmetros e Equipamentos batem em todos os casos |
| T3.3 | `engine/productivity` (tanque × bateria, ciclo, gargalo, ha/h, divisão entre drones, horas, dias, `hha`) | Células de produtividade da 2-DURANTE batem |
| T3.4 | `engine/stages` (matriz ANTES/DURANTE/APÓS + Compras, 22 categorias) | Células das 4 abas batem |
| T3.5 | `engine/pricing` (custo direto, contingência, divisor, piloto nas 3 bases, preço, lucro, margem, OK/ALERTA; preço adotado com `ceil` conforme ADR-0010) | Resultado bate inteiro |
| T3.6 | `engine/scenarios` (`eng()` + 3 grades) | Cenários batem; diferença para o custo direto = 0 |
| T3.7 | `engine/closing` (diário, imprevistos, dados do app, previsto × realizado) + as contas novas dos documentos | Todas as células numéricas batem |
| T3.9 | Propriedades (fast-check): sem `NaN`/`Infinity`; mais dias não baixa custo; mais margem não baixa preço; preço ≥ custo com margem ≥ 0; divisor ≥ 0,05; pilotos ≤ 90%; soma das categorias = custo direto; realizado = previsto sem lançamentos | Mil entradas sorteadas por propriedade |
| T3.10 | `explain()` com a receita de cada custo | Teste mostra o texto em português de todos os custos do caso padrão |
| T3.11 | Benchmark + `ENGINE_VERSION = 1.0.0` + regra de mudança (ADR + golden novo) | Cálculo completo **< 5 ms**: medido no Node e uma vez no Edge (Playwright), porque o celular é mais lento |
| T3.12 | `docs/MOTOR.md` (mapa célula → função, os 70 `IFERROR` e o que cada um vira) + relatório dos testes de ouro | Toda célula de fórmula está mapeada para uma função ou marcada como "texto de documento (F6/F8)", com motivo |

**Para nenhuma célula ficar de fora:** um teste lista todas as células de fórmula da planilha e falha se alguma não estiver
comparada com o motor nem marcada como "texto de documento". Assim o progresso é medido célula a célula, e o motor só fica pronto
quando todas estiverem cobertas.

**Cobertura:** ≥ 95% de linhas e ramos do `engine`. Este limite entra no CI.

## 3. Fora da F3
Telas, banco, PDF e a montagem do texto dos documentos (F6/F8). A importação do CSV da DJI fica para a F7.
O motor só recebe as aplicações já lidas.

## 4. Riscos
| Risco | Como trato |
|---|---|
| A tradução divergir num caso de borda (célula vazia vale 0 em soma e "" em texto, `IFERROR`, "Sim"/"Não") | Casos de ouro célula a célula + teste de cobertura das células + propriedades |
| Achar um erro **na planilha** | **Paro e te pergunto** (CLAUDE.md §5). Nada é "corrigido" em silêncio; correção só com ADR |
| Área 0: os dois motores divergem (ADR-0011) | O motor reproduz a planilha; a área > 0 é obrigatória no Zod; um teste documenta esse caso |
| A conta mudar de resultado por causa da ordem das operações | Sigo a mesma ordem da planilha; a tolerância de 1e-9 cobre o resto |
| 5 ms no celular | Medição no Edge; se passar, paro e te mostro os números antes de otimizar |

## 5. Para fechar a fase ("Pronto quando")
"Eu validei 2 cenários reais meus comparando com a planilha". Proposta:
- **(recomendado)** Você me manda **2 cópias da planilha preenchidas** com serviços reais seus. Eu leio as entradas e os valores
  que o Excel calculou e comparo com o motor, célula a célula. O resultado vai para o relatório.
- **Alternativa:** um comando que imprime os resultados principais (custo, preço/ha, preço/hora, lucro, margem) de um caso, para
  você comparar com o Excel aberto ao lado.

O tempo estimado no BACKLOG é de 10 a 14 dias de trabalho, o maior da obra.
