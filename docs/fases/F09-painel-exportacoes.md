# F9 – Painel, histórico e exportações

> Cole este arquivo no Claude Code. Antes: `/clear`, e diga "leia CLAUDE.md, docs/DOMINIO.md, docs/DESIGN.md e as fases anteriores concluídas". Comece em **modo de planejamento**, apresente alternativas e **aguarde minha escolha** antes de implementar. Se surgir problema, pare e pergunte.

## Objetivo
Dar ao usuário visão do negócio e razões para voltar toda semana (retenção) e para pagar.

## Tarefas
- **T9.1** **Painel inicial**: checklist de configuração, serviços em andamento, próximos passos, KPIs do período (hectares, horas de voo, faturamento, lucro, margem, custo/ha médio, ticket médio, taxa de aceite de propostas).
- **T9.2** **Comparativos**: previsto × realizado por serviço; custo/ha por cliente, cultura e distância; evolução mensal; "serviços que deram prejuízo".
- **T9.3** **Alertas úteis**: margem abaixo da desejada, custo fixo desatualizado, preço de combustível antigo (> 60 dias), manutenção/horas de vida útil do drone e baterias chegando ao limite (usar horas e ciclos lançados).
- **T9.4** **Manutenção e vida útil** (opcional): horas acumuladas por drone/bateria/gerador a partir dos diários; previsão de reposição que alimenta o custo.
- **T9.5** **Exportações**: CSV e XLSX por serviço (custos por categoria, diário, aplicações), e backup completo dos dados da empresa (JSON/ZIP).
- **T9.6** Gráficos acessíveis (cores com contraste, tabela alternativa), carregamento por servidor com cache e agregações no Postgres (views/materializadas) – sem duplicar regra de cálculo (usar snapshots).
- **T9.7** Testes das agregações com dados de ouro e performance com 5.000 serviços fictícios.

## Critérios de aceite
- Painel carrega em < 1,5 s com 500 serviços; números do painel = soma dos snapshots dos serviços.

## Revisão de design (plugin de frontend) – obrigatória nesta fase
Siga o item 7.2 do `CLAUDE.md`: plano com o plugin `frontend-design`, revisão contra `docs/DESIGN.md`, **meu "ok" antes de montar**, capturas 360/768/1280 e autocrítica depois.
- **Escopo visual:** Painel e exportações.
- **Diretrizes de tela (de `docs/DESIGN.md` §7):**
  - Números grandes com pouco ruído; gráficos simples de barras e linhas com a cor de cada tipo de dado (verde marca, azul-petróleo para drone).
  - Filtro de período em uma linha; estados vazio, carregando e erro.
  - Tabelas exportáveis com cabeçalho fixo; no celular, lista com divisores.
- **Evidência que quero ver:** Capturas do painel em 360 e 1280 px com dados reais de teste e com conta vazia.

## Pronto quando
- [ ] Revisão de design feita: plano aprovado por mim, capturas mostradas e críticas resolvidas.
- [ ] Os KPIs do meu histórico real batem com a minha contabilidade.
