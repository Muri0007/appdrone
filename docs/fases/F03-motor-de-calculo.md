# F3 – Motor de cálculo (o coração do produto)

> Cole este arquivo no Claude Code. Antes: `/clear`, e diga "leia CLAUDE.md, docs/DOMINIO.md, docs/DESIGN.md e as fases anteriores concluídas". Comece em **modo de planejamento**, apresente alternativas e **aguarde minha escolha** antes de implementar. Se surgir problema, pare e pergunte.

## Objetivo
Reproduzir **exatamente** a planilha em TypeScript puro, com testes de ouro, propriedades e documentação, para que nenhum número do produto dependa de tela ou banco.

## Leia antes
`docs/DOMINIO.md`, `reference/formulas-por-aba.md`, `reference/modelo-excel.json`, `reference/interpretador-de-formulas.js`.

## Alternativas a me apresentar
(A) Funções tipadas por etapa (recomendado). (B) Interpretador genérico de fórmulas em produção. Explique manutenção, desempenho, testabilidade e risco de divergência.

## Tarefas
- **T3.1** Tipos e schemas Zod em `src/domain`: `ConfigEmpresa` (aba Parâmetros), `Equipamentos`, `ServicoInput` (1-ANTES, 2-DURANTE, 3-APÓS, Compras, Imprevistos), `Diario`, `DadosApp`, `Fechamento`. Cada campo com unidade, mínimo/máximo, padrão e texto de ajuda (herdar notas da planilha).
- **T3.2** `engine/equipamentos`: custo por hora de cada drone, custo da bateria por ciclo, energia por sortie, gerador por hora, veículo por km, EPIs por dia, apoio.
- **T3.3** `engine/produtividade`: tanque × bateria, ciclo, gargalo (descarga × recarga), ha/h, divisão entre drones, horas e dias, `hha`.
- **T3.4** `engine/etapas`: matriz de custos ANTES, DURANTE, APÓS com as colunas total/por ha/por hora/por dia/por viagem/por km/fixo/viagens extras e **categoria** (22 categorias).
- **T3.5** `engine/preco`: custo direto, contingência, divisor, parte do piloto nas 3 bases, margem, preço total, por ha, por hora de voo, lucro, margem real, situação OK/ALERTA.
- **T3.6** `engine/cenarios`: motor de cenários `eng(área, distância, vento, margem)` e as 3 grades da planilha; teste de integridade (diferença = 0).
- **T3.7** `engine/fechamento`: previsto × realizado (fatores, compras reais, imprevistos, dias a mais, receita real, lucro real, custo de um dia a mais).
- **T3.8** `scripts/gen-golden`: usa o interpretador de referência para gerar ≥ 40 casos (veja `docs/DOMINIO.md` §6) em `src/engine/__fixtures__`. Teste que compara **toda** célula equivalente com tolerância 1e-9 relativa.
- **T3.9** Testes de propriedade (fast-check): monotonicidade, ausência de `NaN/Infinity`, `realizado == previsto` sem lançamentos, soma por categoria = custo direto.
- **T3.10** `explain()`: para cada custo, devolver a "receita" (fórmula em português com os valores) para a tela "por que este valor?".
- **T3.11** Benchmark: cálculo completo < 5 ms (rodando no navegador a cada tecla). Documentar `ENGINE_VERSION` e política de mudança (qualquer alteração de regra exige ADR + novo golden).
- **T3.12** `docs/MOTOR.md`: mapa planilha → função, para eu auditar.

## Critérios de aceite
- 100% dos casos de ouro passam; cobertura do `engine` ≥ 95%; zero dependências externas no `engine`.
- Divergência encontrada na planilha: **pare e me avise** (não "corrija" em silêncio).

## Fora de escopo
Telas, banco, PDF.

## Pronto quando
- [ ] Relatório de testes de ouro anexado; eu validei 2 cenários reais meus comparando com a planilha.
