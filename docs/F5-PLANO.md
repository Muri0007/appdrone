# F5 – Plano e revisão de design (aguardando aprovação)

Fase: serviços, o assistente Antes / Durante / Após. Base: `docs/fases/F05-servicos-etapas.md`, `CLAUDE.md`,
`docs/DOMINIO.md`, `docs/DESIGN.md`, `docs/MODELO-DADOS.md`, `docs/TELAS.md`, ADR-0010 (preço adotado), ADR-0011 (área
obrigatória). Os números dos esboços saem do motor 1.1.0 com o serviço de exemplo da planilha (200 ha): custo direto
R$ 10.267,56, custo total R$ 10.780,94, preço sugerido R$ 119,32 por hectare, preço adotado R$ 120,00, R$ 2.281,92 por hora
de voo, lucro do dono R$ 6.061,80, margem 25,26%. Etapas: Antes R$ 3.421,61, Durante R$ 5.546,35, Após R$ 1.299,60.

## 1. Decisões técnicas (alternativas + recomendação)

| # | Decisão | A | B | C | Recomendo |
|---|---|---|---|---|---|
| 1 | Como guardar o serviço | **Um JSONB versionado** com Antes, Durante, Após e o preço a praticar (`job_inputs.data`, validado pelo mesmo schema do motor) **+ tabelas** para compras, imprevistos e histórico | Tudo em um único JSONB | Tudo em colunas (~60) | **A** (já está no MODELO-DADOS). Compras e imprevistos mudam linha a linha, são lidos pelo campo (F7) e pelo fechamento (F8); em B teria que regravar o serviço inteiro a cada gasto. C pede migração a cada campo novo. |
| 2 | Quando o serviço deixa de acompanhar os cadastros | **Acompanha Parâmetros e Equipamentos até "Aprovado".** Ao aprovar, guarda uma foto (entradas + parâmetros + equipamentos + resultado + versão do motor) e passa a usar a foto. Antes disso, se um parâmetro mudou, avisa: "O preço mudou de R$ 119,32 para R$ 121,10 porque o diesel mudou. Atualizar?" | Sempre acompanha | Congela ao criar | **A**. Rascunho e orçamento devem refletir o diesel de hoje; serviço aprovado não pode mudar de preço sozinho (relatórios e fechamento dependem disso). B deixa um serviço já aprovado mudar sem ninguém ver. C obriga a refazer o rascunho a cada reajuste. |
| 3 | Salvar | **Salva sozinho** 1 s depois da última digitação e ao trocar de passo. Indicador no topo (salvando / salvo / sem internet / erro). Sem internet: guarda uma cópia neste aparelho e envia quando voltar. Dois aparelhos: confere `updated_at`, como na F4 | Botão "Salvar" por tela (como na F4) | – | **A**. É o que a fase pede, e o serviço é longo (40+ campos): perder 5 minutos de digitação é pior que salvar um rascunho. O offline completo (fila Dexie) continua sendo da F7; aqui só a cópia local do que não foi enviado. |
| 4 | Como o serviço nasce | **Cliente e propriedade opcionais no rascunho** ("quanto cobro por 200 ha a 80 km?" no telefone). Obrigatórios só para marcar "Orçado". Escolher a propriedade já sugere a área. Nome automático: "Fazenda Boa Vista · soja · dez/2026", editável | Cliente obrigatório para começar | – | **A**. Orçar rápido é o uso mais comum e a meta é ≤ 5 minutos. Cadastrar cliente na hora, no meio da conversa, trava. O botão "Novo cliente" abre ali mesmo. |
| 5 | Valores iniciais dos campos | **Os do último serviço da empresa** (equipe, horas úteis, perda por vento, etc.). No primeiro serviço, os da planilha. Os que são só deste serviço (**área, distância, produtos da calda**) começam **vazios e obrigatórios** | Tudo com os valores da planilha | Tudo vazio | **A**. B faria o primeiro preço sair "bonito" sem a pessoa informar área nem distância (o ADR-0011 existe para isso). C são 40 campos em branco. Campos vazios nunca viram `NaN`: ver 5.8. |
| 6 | Sem equipamento cadastrado | **Exige pelo menos 1 drone, o veículo e (gerador ou "Não tenho")** antes do primeiro serviço. Sem isso, "Novo serviço" mostra o que falta e leva ao cadastro | "Simulação com valores de exemplo" (sem cadastro) | – | **A**. O checklist da F4 já leva a pessoa ao cadastro. B é uma boa ideia de venda, mas cria serviço "de mentira" que precisa ficar fora de proposta e relatório; entra no backlog. |
| 7 | Lista de compras | **Nasce de um modelo.** O primeiro é a lista da planilha (itens em âmbar, "exemplo"). A empresa pode **salvar a lista atual como modelo** (até 10) e escolher um modelo ao criar o serviço. Linhas livres, Sim/Não, base, categoria | Sem modelos: só "copiar de outro serviço" | – | **A**. A fase pede "modelos de lista reaproveitáveis". Uma tabela pequena (`purchase_templates`). |
| 8 | Cenários salvos | **No próprio serviço (JSONB):** eixos das 3 grades e até 5 cenários com nome | Tabela `job_scenarios` (MODELO-DADOS) | – | **A**. Não são lidos fora do serviço, e uma tabela a menos. Se alguém precisar comparar cenários entre serviços, migra para B. |
| 9 | Quem muda o status e o que trava | **Qualquer membro:** rascunho → orçado → aprovado → em andamento → concluído (e volta um passo). **Só titular/admin:** fechar, cancelar serviço já aprovado, reabrir. **A partir de "Em andamento"** o previsto (etapas e compras previstas) **trava**; o realizado e os imprevistos seguem editáveis até fechar. Reabrir pede o motivo e fica no histórico. O banco recusa também (gatilho), não só a tela | Todos mudam tudo | Só titular/admin | **A**. Um piloto que está no campo precisa marcar "Em andamento" e "Concluído". Quem fecha o resultado e cancela é o dono. |
| 10 | Arquivar, cancelar, excluir, duplicar | **Arquivar** só esconde da lista (qualquer status, desfaz quando quiser). **Cancelar** é um status e guarda o motivo. **Excluir** só rascunho. **Duplicar** copia entradas e compras previstas, zera realizado, imprevistos e datas, volta para rascunho e **mantém cliente e propriedade** | Duplicar sem cliente | – | **A**. Separa "não quero ver" de "não aconteceu" de "foi engano". |
| 11 | Número do serviço | **Sem número sequencial por enquanto.** Nome automático (decisão 4). A numeração sequencial por empresa vem com a proposta (F6, tabela `quotes`) | Número sequencial agora | – | **A**. Número agora seria refeito na F6; um furo na sequência (excluir rascunho) vira pergunta de suporte. |
| 12 | Busca e filtros da lista | **No servidor, sem acento:** cliente, propriedade e nome do serviço (coluna `search_text` gravada pelo servidor, como na F4). Filtros: status (vários), mês de início, "mostrar arquivados". 30 por vez + "Mostrar mais" | Tudo no navegador | – | **A**. Mesmo padrão da busca de clientes; funciona com milhares de serviços. |

Comportamentos que **não** são escolha (já decididos nos documentos): campo amarelo editável e calculado em branco; preço por
hectare sempre no topo; um botão principal por passo; "nada de `NaN`"; texto no `pt-BR.json`; o motor é a única fonte de
cálculo (o banco guarda cópias para a lista, gravadas pelo servidor com o resultado do motor).

## 2. Banco de dados (migração `f5_servicos` + RLS)

| Tabela | Colunas principais | Observações |
|---|---|---|
| `jobs` | `client_id`, `property_id` (opcionais), `title`, `status` (`draft, quoted, approved, in_progress, done, closed, cancelled`), `crop_target`, `area_ha`, `planned_start`, `adopted_price_per_ha`, `total_cost`, `price_per_ha`, `price_status` (`ok`/`alert`), `engine_version`, `search_text`, `cancel_reason`, `archived_at`, `deleted_at`, `created_by` | As colunas de dinheiro são **cópias** para a lista, gravadas pelo servidor com o resultado do motor (nada calculado no banco). FK compostas `(organization_id, client_id)` e `(organization_id, property_id)`. |
| `job_inputs` | `job_id` (PK), `data jsonb` (antes, durante, após, preço a praticar), `scenarios jsonb`, `schema_version`, `updated_by` | Uma linha por serviço. `updated_at` serve de conferência de conflito (decisão 3). |
| `job_purchases` | `job_id`, `position`, `name`, `category`, `basis`, `quantity`, `unit`, `unit_price`, `included`, `actual_amount` | Até 100 por serviço (limite do schema). Depois de "Em andamento" só `actual_amount` muda. |
| `job_extras` | `job_id`, `occurred_on`, `description`, `category` (7), `stage`, `amount`, `note` | Imprevistos. Editáveis de "Rascunho" até "Concluído". |
| `job_results` | `job_id`, `reason` (`quoted`, `approved`, `done`, `closed`), `inputs_snapshot` (entradas + parâmetros + equipamentos), `result`, `engine_version`, `created_by` | **Só insere**, nunca altera (gatilho). A foto de "Aprovado" é a que o serviço passa a usar (decisão 2). |
| `job_events` | `job_id`, `kind` (`status`, `reopened`, `duplicated`, `archived`…), `from_status`, `to_status`, `note`, `actor_id`, `at` | Histórico que **todo membro** lê (o `audit_log` só o admin lê). Só insere. |
| `purchase_templates` | `name`, `items jsonb`, `is_example` | Até 10 por empresa. |

Todas: `organization_id`, `created_at`, `updated_at` (gatilho `set_updated_at`), RLS com leitura `is_member` e escrita
`is_member` (decisão 9 vale na transição de status, não na edição), `numeric(14,4)`. Gatilhos: transição de status
permitida; previsto travado depois de "Em andamento"; `job_results` e `job_events` só inserem. Auditoria (`audit_log`) em
mudanças de status e exclusões. Arquivo de desfazer em `supabase/rollback/`. pgTAP: isolamento entre empresas em cada
tabela, cliente/propriedade de outra empresa recusados, transição inválida recusada, previsto travado, foto imutável.

## 3. Código (onde cada coisa fica)

| Onde | O quê |
|---|---|
| `src/domain/jobs/` | Máquina de status (**função pura**: `canTransition(de, para, papel)`), campos que travam por status, nome automático, `search_text`, linhas do banco ⇄ `JobInput` do motor, "o que falta informar" (`missingFields`), valores iniciais do serviço novo, regra "parâmetro mudou". |
| `src/domain/calc/` (já existe) | Schemas do motor reaproveitados como schemas do formulário (mensagens `calcErrors` já em pt-BR). |
| `src/server/jobs/` | Leitura: serviço + parâmetros + equipamentos + compras + imprevistos; lista com busca e filtros; recalcula as cópias da lista com o motor. |
| `src/server/actions/jobs.ts` | `createJobAction`, `saveJobAction` (confere `updated_at`), compras e imprevistos linha a linha, `changeStatusAction`, `duplicateJobAction`, `archiveJobAction`, modelos de compra. Todas começam com `requireMember` (o teste `permissions.test.ts` confere). |
| `src/components/servicos/` | Fita de passos, formulários das 3 etapas, painel/barra de resultado, lista de compras, imprevistos, régua do preço, grades de cenários, painel "Por que este valor?", lista de serviços. |
| `src/app/(app)/servicos/` | `page` (lista), `novo`, `[id]/editar/[etapa]`, `[id]/compras`, `[id]/imprevistos`, `[id]/resultado`, `[id]/cenarios`, `[id]/historico`. |
| `messages/pt-BR.json` | Todos os textos novos; as ajudas das 3 etapas já existem em `calcFields` (herdadas da planilha). |

O cálculo ao vivo roda no navegador com `computeJob` (0,2 ms medido na F3); o servidor recalcula ao gravar. As grades de
cenário só rodam na tela de Cenários.

## 4. Tarefas (um commit cada, nesta ordem)

| Ordem | Tarefa | Pronto quando |
|---|---|---|
| 1 | **T5.1** Migração, RLS, gatilhos, pgTAP | `db:test` passa com os testes novos; desfazer testado. |
| 2 | **T5.10 (parte pura)** Máquina de status e travas em `domain/jobs` | Testes de propriedade: nenhuma sequência de ações chega a um estado proibido. |
| 3 | **T5.2 (base)** Leitura, criação, `saveJobAction`, autosave com indicador e conflito | Digitar → salvo em ≤ 1,5 s; dois aparelhos avisam; sem internet guarda e reenvia. |
| 4 | **T5.2 + T5.3** Fita de passos, formulários Antes / Durante / Após, barra e painel de resultado | Preço/ha do serviço de exemplo = R$ 119,32 (golden), sem `NaN` com campo vazio. |
| 5 | **T5.4** Compras (com modelos) | Sim/Não muda o custo na hora; modelo salvo e reaproveitado. |
| 6 | **T5.6** Resumo e preço a praticar (régua do preço) | Preço informado muda lucro e margem ao vivo; "usar o sugerido" volta ao automático (R$ 120,00). |
| 7 | **T5.8** "Por que este valor?" | Cada linha de custo abre a conta do `explainCosts`; soma das parcelas = valor da linha. |
| 8 | **T5.5** Imprevistos | Lançamento por categoria; resumo por categoria. |
| 9 | **T5.7** Cenários (3 grades + personalizado + salvar) | Cenário "este serviço" reproduz o custo direto (invariante do DOMINIO §4). |
| 10 | **T5.9 + T5.10 (tela)** Lista, busca, filtros, duplicar, arquivar, mudar status, histórico | Fluxo de status completo na tela; trava visível. |
| 11 | **T5.11** E2E | Criar com os dados de exemplo e conferir R$ 119,32 / R$ 120,00 / custo direto R$ 10.267,56 / lucro R$ 6.061,80; trocar a base do piloto e ver o preço mudar como na planilha; autosave; conflito; transições. |
| 12 | Capturas 360/768/1280 + autocrítica + correções | Capturas em `docs/capturas/F5/`. |

## 5. Plano de design (plugin `frontend-design`)

### 5.1 Assunto, público e trabalho principal
Público: o dono (ou o piloto) de uma empresa de drone agrícola, com um cliente na linha ou no portão da fazenda, no celular,
ou à noite no escritório com a planilha antiga aberta ao lado. Trabalho principal: **chegar a um preço por hectare em
que ele confia, em poucos minutos**, e saber o que mexeu nele. Trabalho secundário: comparar "e se fossem 500 ha, 120 km?" e
guardar o serviço aprovado.

### 5.2 Tokens usados (sem mudança no DESIGN.md)
| Papel | Token | Uso na F5 |
|---|---|---|
| Superfície | `paper`, `paper-2` | Fundo; painel de resultado no desktop em `paper` com contorno `line` |
| Texto e marca | `ink`, `brand-900`, `brand-700`, `brand-50` | Títulos, preço por hectare (`brand-900`), botão principal, passo atual (`brand-50`) |
| Você preenche | `input`, `input-soft` | Todos os campos das etapas, o preço a praticar e os eixos dos cenários |
| Calculado | branco, sem contorno | Subtotais, resultado, grades |
| Dado do drone | `drone` | Reservado: só aparece quando o serviço tiver dados do app (F7) |
| Funções | `confirm`, `alert`, `ok` e as versões `-soft` | Situação do preço (OK / ALERTA), exemplo, faixas das grades. **Sempre com ícone e texto** |

Tipografia: Bricolage Grotesque no preço por hectare (maior número do app, 40 px no celular, 56 px no desktop) e nos títulos;
Atkinson Hyperlegible no resto; números tabulares em todo valor. Cantos 4 px, contorno 2 px nos campos, alvos ≥ 44 px, sem caixa
alta, sem sombra.

### 5.3 A ideia que segura a fase: o preço que se explica
Na planilha o preço aparecia numa célula no fim de seis abas. Aqui o **preço por hectare fica no topo de toda tela do serviço**
(já é a regra do DESIGN §7, e a casca da F1 tem o lugar para ele) e tudo o resto existe para explicá-lo:

- **A fita de passos** (Antes, Durante, Após, Compras) mostra o **subtotal por hectare de cada etapa**; ao rolar, o subtotal da
  etapa atual fica fixo. A soma das três é o custo direto; a pessoa vê quanto cada etapa pesa antes de abrir qualquer campo.
- **A barra/painel de resultado** repete o essencial (situação OK ou ALERTA com o motivo, custo total, lucro, margem) em toda tela,
  no mesmo lugar.
- **A régua do preço**, só no Resumo: uma escala horizontal com três marcas escritas, "Preço mínimo (lucro zero) R$ 76,81",
  "Sugerido R$ 119,32" e "Você cobra R$ 120,00". Mostra de uma vez o tamanho da margem e se o preço cobrado está abaixo do
  mínimo. É o elemento marcante da fase; o resto fica quieto.
- **Cada linha de custo abre "Por que este valor?"**, a conta em números (reaproveita o painel de conta da F4).

### 5.4 O assistente no desktop (1280 px) – passo ANTES
```
┌──────────────┬────────────────────────────────────────────────────────────────────────────┐
│ ▣ AgroCusto  │ Fazenda Boa Vista · soja              R$ 119,32 por hectare        ✓ Salvo │
│ Início       ├────────────────────────────────────────────────────────────────────────────┤
│ Serviços ◀   │  ①Antes ◀        ②Durante       ③Após         ④Compras        Resumo       │
│ Campo        │  R$ 17,11/ha     R$ 27,73/ha    R$ 6,50/ha    R$ …/ha         ver o preço  │
│ Clientes     ├──────────────────────────────────────────────┬─────────────────────────────┤
│ Mais         │ Antes                                         │ Resultado                   │
│              │ ─ Dados do serviço ──────────────────────     │ ✓ OK  margem 25,3 %         │
│              │ Área do serviço (ha) – obrigatório            │ ─────────────────────────── │
│              │ ┃▌                         200 ha ┃            │ Custo total   R$ 10.780,94  │
│              │ Quanto calda por hectare (L/ha)               │ Preço por hora de voo       │
│              │ ┃▌                          10 L/ha ┃           │               R$ 2.281,92   │
│              │ ─ Equipe ────────────────────────────────     │ Lucro do dono R$ 6.061,80   │
│              │ Pilotos  [ 1 ] [ 2 ]    Auxiliares [0][1][2]  │ Margem            25,3 %    │
│              │ ─ Deslocamento ──────────────────────────     │ ─────────────────────────── │
│              │ Distância até a propriedade (km, só ida)      │ Custos do Antes       ▸     │
│              │ A equipe volta para casa todo dia?  [Sim][Não]│  Deslocamento   R$ …   ?    │
│              │ ─ Visita técnica ────────────────────────     │  Equipe         R$ …   ?    │
│              │ Fazer visita antes?   [ Sim ] [ Não ]         │  Planejamento   R$ …   ?    │
│              │   (se Sim: horas no local, pessoas)           │  … cada linha abre          │
│              │ ─ Planejamento e documentos ─────────────     │  "Por que este valor?"      │
│              │ ─ Mapeamento prévio ─ Calda e produtos ─      │                             │
│              │                                               │   ↑ painel fixo ao rolar    │
│              │ [ Próximo: Durante ]   Salvo agora há pouco   │                             │
└──────────────┴───────────────────────────────────────────────┴─────────────────────────────┘
```
- Formulário com 560 px e painel de resultado com 340 px, fixo ao rolar (mesma geometria dos Parâmetros da F4).
- **Os números ①②③ na fita são justificados**: é uma sequência de verdade (DESIGN §7). Dentro de cada passo as seções não são
  numeradas, só têm divisor.
- Campos que dependem de Sim/Não (visita, mapeamento, produtos, monitoramento, volta diária) **só aparecem com "Sim"**, para o
  passo não virar um muro de 40 campos. Cada seção mostra, ao lado do título, o custo dela (R$ …).
- O botão principal é **"Próximo: Durante"**; no último passo vira "Ver o resumo". Nunca há dois botões principais.

### 5.5 O assistente no celular (360 px)
```
┌────────────────────────────────┐
│ Fazenda Boa Vista      ✓ Salvo │  casca: nome do serviço + estado
│ R$ 119,32 por hectare          │  casca: o maior número, sempre visível
├────────────────────────────────┤
│ ▰▱▱▱  Passo 1 de 4 · Antes     │  fita compacta (toque abre o menu do serviço)
│ Subtotal do Antes  R$ 17,11/ha │  fixo ao rolar
├────────────────────────────────┤
│ Dados do serviço               │
│ Área do serviço (ha) – obrig.  │
│ ┃▌                  200 ha ┃   │
│ Calda por hectare (L/ha)       │
│ ┃▌                  10 L/ha ┃  │
│ ─────────────────────────────  │
│ Equipe                         │
│ Pilotos        [ 1 ] [ 2 ]     │  alvos de 44 px
│ …                              │
│ [ Próximo: Durante ]           │  único botão principal
├────────────────────────────────┤
│ ✓ OK · margem 25,3 %  Ver conta ▲│  barra de resumo fixa
│ Início Serviços Campo Cli. Mais│
└────────────────────────────────┘
```
- A barra de resumo ocupa o lugar da barra "Salvar" da F4 (o serviço salva sozinho), então **não se soma uma barra a mais**
  ao rodapé. Tocar em "Ver conta" abre uma folha por baixo com custo total, preço por hora de voo, lucro, margem e as linhas
  de custo do passo (cada uma abre "Por que este valor?").
- O menu do serviço (toque na fita) lista: Antes, Durante, Após, Compras, Resumo, Cenários, Imprevistos, Histórico, e o botão de
  status. As três últimas **não são numeradas**: são consulta, não sequência.

### 5.6 Resumo e preço a praticar (360 px)
```
│ Resumo                         │
│ ─ Para onde vai cada hectare ─ │  linhas com barras de contorno (previsto)
│ Antes           R$ 17,11  ▭▭   │
│ Durante         R$ 27,73  ▭▭▭▭ │
│ Após            R$  6,50  ▭    │
│ Contingência    R$  2,57  ▭    │
│ ═════════════════════════════  │
│ Custo total     R$ 53,90       │
│ ─ Preço a praticar ──────────  │
│ Quanto vou cobrar por hectare  │
│ ┃▌ automático: R$ 120,00 ┃     │  campo amarelo; vazio = o sugerido
│ [ Usar o preço sugerido ]      │  secundário
│ ├────────┼───────────┼──●──┤   │  régua do preço
│  Mínimo     Sugerido  Você     │
│  R$ 76,81   R$ 119,32 R$ 120,00│
│ Lucro  R$ 6.061,80 · 25,3 %    │
│ ✓ OK: dentro da margem pedida  │
│ [ Marcar como orçado ]         │  único botão principal
```
O resumo é a "nota de serviço" do DESIGN §3 dentro do app: linhas, tabulares, traço duplo no total. Os números do esboço de
custo por hectare vêm do motor (somas de valores arredondados podem diferir em 1 centavo; a tela usa o valor do motor, não a soma das linhas).

### 5.7 Cenários (1280 px)
```
│ Cenários                                              [ Salvar este cenário ]           │
│ ┌ Este serviço (contorno) ──────┐  ┌ Cenário personalizado (preenchido) ─────────────┐ │
│ │ 200 ha · 80 km · vento 15 %   │  │ Área ┃ 500 ha ┃ Distância ┃ 120 km ┃            │ │
│ │ Preço   R$ 119,32 por ha      │  │ Vento ┃ 20 % ┃  Margem ┃ 25 % ┃               │ │
│ │ Margem  25,3 %                │  │ Preço   R$ …  ·  Lucro R$ …  ·  Dias de campo …  │ │
│ └───────────────────────────────┘  └─────────────────────────────────────────────────┘ │
│ Área × distância · preço por hectare                                                    │
│            0 km     50 km    100 km   200 km   400 km                                   │
│   50 ha     …        …         …        …        …                                     │
│  200 ha     …        …         …        …        …     ← a linha do serviço, com contorno│
│  500 ha     …        …         …        …        …                                     │
│  legenda: ▲ abaixo do mínimo   ● abaixo da margem pedida   ✓ na margem ou acima          │
```
- Dois blocos lado a lado: **o serviço como está (contorno)** e **o cenário que estou testando (preenchido)**, como pede o DESIGN.
- Grades: cada célula traz o número **e** um símbolo (▲ abaixo do preço mínimo, ● abaixo da margem pedida, ✓ na margem ou acima),
  com fundo `alert-soft`, `confirm-soft` ou `ok-soft`; a cor nunca é o único sinal. A célula que é o serviço atual ganha contorno de 2 px.
- No celular, as grades rolam na horizontal com a primeira coluna fixa; um bloco por vez, os dois blocos de cima empilhados.

### 5.8 Lista de serviços e estados
```
┌────────────────────────────────┐
│ Serviços         [ Novo serviço ]│  único botão principal
│ ┃ buscar cliente ou propriedade ┃│  busca não é amarela (não entra na conta)
│ [Todos] [Rascunho] [Orçado] …  │  filtros por status
├────────────────────────────────┤
│ Fazenda Boa Vista · soja       │  linhas com divisor, sem cartão
│ ● Aprovado · 200 ha · dez/2026 │  status com ícone + texto
│                  R$ 119,32 /ha │
│ ─────────────────────────────  │
│ Sítio Aurora · milho           │
│ ○ Rascunho · 80 ha             │
│              faltam 2 campos   │  em vez de preço quando está incompleto
```
| Estado | O que a pessoa vê |
|---|---|
| Lista vazia (já tem cadastro) | "Nenhum serviço ainda. Em poucos minutos você sabe quanto cobrar." + **Novo serviço** |
| Falta equipamento (decisão 6) | "Antes do primeiro serviço, cadastre um drone e o veículo." + link para o cadastro; o botão **Novo serviço** fica desativado com o motivo escrito |
| Carregando | Esqueleto das linhas / dos passos (nunca tela em branco) |
| Campo vazio ou inválido | Mensagem sob o campo e, na barra, **"Faltam 2 campos: Área, Distância"** com toque que leva ao primeiro. O preço aparece como "–", **nunca** `NaN` nem 0 enganoso |
| Salvando / sem internet / erro | Indicador no topo; sem internet: "Suas mudanças estão guardadas neste aparelho e serão enviadas quando a internet voltar" |
| Conflito (outro aparelho salvou) | Faixa como a da F4: "Este serviço mudou em outro aparelho." + **Ver a versão nova** |
| Parâmetro mudou (decisão 2) | Faixa no topo: "O preço mudou de R$ 119,32 para R$ 121,10 porque os parâmetros da empresa mudaram." + **Atualizar** |
| Serviço travado ou arquivado | Faixa "Este serviço está em andamento: o previsto não pode mais ser alterado." Campos em branco-sem-contorno (calculado), com **Reabrir** (titular/admin) |
| Erro ao carregar | Texto que diz o que fazer + "Tentar de novo" (padrão `error.tsx` da F1) |

### 5.9 Revisão do plano contra o visual genérico
O primeiro rascunho, antes de revisar, era o assistente de sempre: círculos numerados no topo, um cartão por seção, um
"número grande com degradê" para o preço, mapa de calor verde-amarelo-vermelho nas grades. Troquei:

| Rascunho (genérico) | Troca | Por quê |
|---|---|---|
| Círculos numerados com ✓ | **Fita de passos que mostra o subtotal por hectare** de cada etapa | O passo não é só "onde estou": diz quanto pesa. Número só nos passos, que são uma sequência |
| Um cartão por seção | Seções em lista com divisor e o custo da seção ao lado do título | DESIGN §6: cartão só para objeto fechado |
| Número grande + degradê para o preço | **Número grande no topo da casca, sem enfeite, + régua com três marcas escritas** | O degradê não informa nada; a régua mostra mínimo, sugerido e cobrado |
| Mapa de calor semáforo | **Três fundos suaves com símbolo (▲ ● ✓) e legenda**, contorno na célula do serviço | Cor nunca é o único sinal; funciona sob sol e para daltônicos |
| Painel de resumo diferente em cada tela | **Mesmo painel/barra em todas as telas do serviço, no mesmo lugar** | Quem digita não procura o resultado |
| Barra de "Salvar" fixa | **Sem botão salvar**: indicador de estado no topo | É um serviço longo; o espaço da barra vai para o resumo |

Gasto de ousadia: **um** elemento marcante, a régua do preço no Resumo; o resto reaproveita o vocabulário da F1 a F4 (campo
amarelo com faixa lateral, listas com divisor, âmbar para exemplo, conta ao lado do formulário).

### 5.10 Acessibilidade e sol
Alvos ≥ 44 px (Sim/Não e escolha 1 ou 2 como dois botões lado a lado, não menu), campos ≥ 16 px, foco visível, rótulo de campo
obrigatório com "– obrigatório", erros ligados ao campo (`aria-describedby`), painel e folha com foco preso e Esc, o indicador de
salvamento com `role="status"`, movimento só ao digitar (o valor do preço pisca uma vez em `brand-50`, 600 ms, nada com
movimento reduzido).

## 6. O que posso e o que não posso fazer sozinho nesta fase
- **Teste de uso com 3 pessoas (≤ 5 minutos)** e **"serviço real comparado com a planilha, ao centavo"**: não consigo medir
  sem pessoas e sem a planilha preenchida (igual à F3). Vou **cronometrar o fluxo no teste E2E**, deixar o roteiro do teste de uso
  em `docs/` e conferir o preço pelo caso de ouro; esses dois itens ficam como pendência sua, sem bloquear a fase.
- Nada de e-mail, proposta ou cobrança nesta fase (F6); nada criado na nuvem; tudo testado no banco local.

## 7. O que preciso de você
1. As 12 decisões da seção 1 (digo "pode seguir com as recomendações" ou as que mudam).
2. O desenho da seção 5 (fita de passos com subtotais, régua do preço, grades com símbolos, resultado sempre no mesmo lugar).
3. Se aprovar, sigo na ordem da seção 4, um commit por tarefa, e mostro o serviço completo em 360 px e o comparativo de
   cenários em 1280 px no fim.
