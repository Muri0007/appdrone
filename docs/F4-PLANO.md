# F4 – Plano e revisão de design (aguardando aprovação)

Fase: cadastros (parâmetros, equipamentos, clientes). Base: `docs/fases/F04-cadastros.md`, `CLAUDE.md`, `docs/DOMINIO.md`,
`docs/DESIGN.md`, `docs/MODELO-DADOS.md`, ADR-0008. Os números dos esboços saem do motor da F3 com os dados de exemplo
(planilha): drone R$ 320,00 por hora de voo, bateria R$ 11,67 por ciclo, custo fixo R$ 47,00 por hora de campo.

## 1. Decisões técnicas (alternativas + recomendação)

| # | Decisão | A | B | C | Recomendo |
|---|---|---|---|---|---|
| 1 | Como guardar equipamentos | **Colunas para o que aparece em listas + `extra jsonb`** validado por Zod (ADR-0008, MODELO-DADOS) | Um único JSONB por empresa com todo o equipamento | Tudo em colunas | **A**. Segue a decisão já tomada. B impede apagar um drone sem regravar tudo e complica a ligação serviço → drone (F5). C dá ~60 colunas, e cada campo novo pede migração. |
| 2 | Quantos de cada | **Até 3 drones de pulverização** (DOMINIO); **um** gerador, **um** veículo, **um** drone de mapeamento, como na planilha e no motor. As tabelas já aceitam mais de um no futuro | Vários de cada, com um "principal" | – | **A**. O motor recebe um de cada. Vários veículos fica para quando alguém pedir. |
| 3 | Empresa sem gerador ou sem mapeamento | **Opção "Não tenho"** na aba. No serviço (F5), a energia do gerador fica em 0% e o mapeamento desligado | Cadastro obrigatório | – | **A**. Quem carrega na rede elétrica não deve inventar um gerador. Mapeamento só aparece se a empresa marcou "mapeamento" no onboarding. Veículo continua obrigatório. |
| 4 | Como começa | **Parâmetros já preenchidos** com os exemplos da planilha, marcados em âmbar. **Equipamentos começam vazios**; o primeiro drone nasce de um modelo (preset, decisão 7) + exemplos | Tudo em branco | Tudo preenchido, inclusive uma frota de exemplo | **A**. Parâmetros em branco travam o primeiro uso (são 25 campos). Uma frota inventada na lista confunde ("eu não tenho esse drone"). |
| 5 | Quando um valor deixa de ser "exemplo" | **Ao mudar o valor, ou ao tocar "Manter este valor"** no selo âmbar | Só ao mudar | Ao salvar a tela inteira | **A**. Com B, quem paga mesmo R$ 6,40 no diesel teria que digitar outro número e voltar. C apaga o aviso sem a pessoa olhar campo por campo. |
| 6 | Salvar | **Botão "Salvar" por tela.** Os derivados mudam ao vivo antes de salvar (dá para testar "e se o imposto for 8%?" sem gravar). Aviso ao sair com mudanças não salvas | Salva sozinho a cada campo | – | **A**. Parâmetros mudam o preço de tudo que vier depois; testar sem gravar é útil. A galeria da F1 já tem o botão "Salvar parâmetros". O salvamento automático continua sendo o padrão do serviço (F5) e do campo (F7). |
| 7 | Presets de equipamento (T4.4) | **Tabela estática no repositório** (arquivo TS com fonte, link, data da consulta e "a confirmar com o fabricante"), revisada por PR | Tabela no banco editável por um administrador do produto | A agora e B quando existir painel de administração | **A** (na prática C). Não há painel de administração do produto, e criar um só para isso é escopo novo. O preset preenche **só o que o fabricante publica** (tanque, faixa, velocidade, bateria, carregador). **Preço nunca vem do preset** (varia por revenda); fica como exemplo em âmbar. |
| 8 | Importar a planilha antiga em CSV (T4.7) | **Depois** (vai para o backlog) | Agora | – | **A**. Você disse que não tem planilhas preenchidas, então não há com o que testar. Custo estimado: ~1 dia. Volta quando aparecer o primeiro cliente com planilha. |
| 9 | Quem pode editar | **Titular e admin** editam Parâmetros e Equipamentos; **membros** veem (só leitura). Clientes e propriedades: todos editam | Todos editam tudo | Só o titular | **A**. Um piloto (membro) não deve mudar o imposto da empresa, mas precisa cadastrar o cliente que chegou no campo. A RLS garante isso no banco. |
| 10 | Município e UF da propriedade | **UF em lista + município digitado** | Lista do IBGE embutida (5.570 municípios, ~100 kB) com busca | API do IBGE online | **A** agora. B é melhor quando os relatórios precisarem do código do município. C cria uma dependência de rede no campo. |
| 11 | Busca de clientes | **No servidor**, sem diferença de acento e de maiúscula ("joao" acha "João") | No navegador | – | **A**. Funciona com qualquer quantidade de clientes. A coluna normalizada é gravada pelo servidor (não é cálculo de negócio). |
| 12 | Horas faturadas por mês (pendência da F3) | **Erro abaixo de 1 h/mês quando há custo fixo**, e **aviso (não bloqueia) abaixo de 20 h/mês** mostrando quanto cada hora carrega | Mínimo fixo de 20 h | Sem mínimo (igual à planilha: 0 zera o rateio sem avisar) | **A**. Com 0 h, a planilha some com os custos fixos em silêncio; com 2 h, cada hora carrega R$ 1.175. O aviso explica sem impedir quem fatura pouco de verdade. |

## 2. Banco de dados (migração `f4_cadastros` + RLS)

| Tabela | Colunas principais | Observações |
|---|---|---|
| `org_settings` | `organization_id` (PK), `data jsonb`, `schema_version`, `example_flags jsonb` (lista de campos ainda com exemplo) | Uma linha por empresa, criada no primeiro "Salvar". Sem linha = mostra os exemplos e o checklist marca "revisar". |
| `drones` | `name`, `preset_key`, `purchase_price`, `resale_pct`, `life_hours`, `life_years`, `hours_per_year`, `tank_l`, `swath_m`, `speed_kmh`, `field_efficiency`, `ground_time_min`, `extra jsonb`, `example_fields text[]`, `source_note`, `position` | Colunas do MODELO-DADOS. Limite de 3 drones ativos (gatilho no banco + mensagem na tela). |
| `batteries` | `drone_id` (único: um kit por drone), `price`, `rated_cycles`, `count`, `extra jsonb`, `example_fields`, `source_note` | FK composta `(organization_id, drone_id)`: o kit nunca aponta para drone de outra empresa. |
| `generators`, `vehicles`, `mapping_drones` | `name`, `purchase_price`, `extra jsonb`, `example_fields`, `source_note` | No máximo um ativo por empresa (índice único parcial). "Não tenho" = colunas `no_generator` e `no_mapping_drone` em `org_settings`. |
| `ppe_items` | `name`, `price`, `life_days`, `buy_for_job`, `quantity_per_person`, `position` | Até 40 itens (limite do schema). |
| `support_gear` | `name`, `price`, `resale_pct`, `life_years`, `maintenance_per_year`, `position` | Até 40 itens. |
| `clients` | `name`, `tax_id` (CPF/CNPJ, opcional, validado), `phone`, `email`, `city`, `state`, `notes`, `search_name` | `search_name` = nome sem acento e em minúsculas, para a busca. |
| `properties` | `client_id`, `name`, `city`, `state`, `area_ha`, `latitude`, `longitude` (opcionais, `numeric(9,6)`), `notes` | FK composta com `clients`. Coordenadas por "Usar minha localização" (GPS do aparelho, sem serviço externo). |

Em todas: `organization_id`, `created_at`, `updated_at` (gatilho `set_updated_at` da F2), `created_by`, `deleted_at` (exclusão
suave), `numeric(14,4)`. RLS: leitura `is_member`; escrita `has_role(…,'admin')` em parâmetros e equipamentos e `is_member` em
clientes e propriedades. Auditoria (`audit_log`) de mudanças em parâmetros e de exclusões. Arquivo de desfazer em
`supabase/rollback/`. Testes pgTAP: isolamento entre empresas em cada tabela (o teste da F2 já falha se surgir tabela sem RLS),
membro não edita parâmetros, 4º drone recusado, kit/propriedade não aponta para outra empresa.

Conflito entre dois aparelhos: cada "Salvar" confere o `updated_at` que a tela carregou. Se mudou, avisa (seção 5.10).

## 3. Código (onde cada coisa fica)

| Onde | O quê |
|---|---|
| `src/domain/cadastros/` | Schemas Zod dos formulários (os do motor + regras entre campos da decisão 12 e do divisor do preço), conversão linhas do banco ⇄ tipos do motor (`toEquipment`), regras de "exemplo". |
| `src/domain/presets/` | Presets T70P, T50, T40, T25, Mavic 3 Enterprise e Multispectral, cada número com fonte e data. |
| `src/engine/explain-equipment.ts` | **Novo, só leitura:** a conta de cada equipamento com a fórmula em números (ex.: "÷ 1.500 h de vida útil", o menor entre 3.000 h e 5 anos × 300 h). Não muda nenhum resultado; versão do motor vai para **1.1.0** (o teste de impressão digital continua igual). |
| `src/server/actions/` | `settings.ts`, `equipment.ts`, `clients.ts`: validam com Zod, conferem papel e `updated_at`, gravam. |
| `src/components/cadastros/` | Conta ao vivo, formulários, listas, checklist. Os derivados rodam no navegador com o motor (0,2 ms por cálculo, medido na F3). |
| `messages/pt-BR.json` | Todos os textos novos (nada solto no JSX). |

## 4. Tarefas (um commit cada, nesta ordem)

| Ordem | Tarefa | Pronto quando |
|---|---|---|
| 1 | **T4.1** Migração, RLS, auditoria, pgTAP | `supabase test db` passa com os testes novos; desfazer testado. |
| 2 | **T4.8** Schemas dos formulários e mensagens | Cada erro tem frase útil em pt-BR; nenhuma combinação aceita gera divisão por zero (teste com fast-check sobre o schema do formulário). |
| 3 | **T4.2** Parâmetros da empresa | 6 seções, derivados ao vivo, "Manter este valor", salvar com conferência de conflito. |
| 4 | **T4.4** Presets com fonte (pesquisa nos sites oficiais) | Cada número tem link e data; o que o fabricante não publica fica como exemplo. Se um site não abrir, **paro e te pergunto**. |
| 5 | **T4.3** Equipamentos (7 abas) + `explainEquipment` | T70P de exemplo mostra R$ 320,00/h e bateria R$ 11,67/ciclo, iguais à planilha. |
| 6 | **T4.5** Clientes e propriedades | CRUD, busca sem acento, histórico vazio com convite. |
| 7 | **T4.6** Checklist no Início | Some sozinho quando tudo está revisado. |
| 8 | **T4.9** Testes de formulário e E2E | E2E "cadastrar drone → ver custo/hora igual ao golden" e "mudar parâmetro → derivado atualiza em < 100 ms" (com CPU 4× mais lenta). |
| 9 | Capturas 360/768/1280 + autocrítica + correções | Capturas em `docs/capturas/F4/`. |
| – | **T4.7** Importar CSV | Fica para depois (decisão 8), se você concordar. |

## 5. Plano de design (plugin `frontend-design`)

### 5.1 Assunto, público e trabalho principal
Público: o dono da empresa de drone, normalmente à noite, no escritório ou no celular, com a nota do drone e a conta de luz do
lado. Ele vem de uma planilha. Trabalho principal: **cadastrar uma vez e confiar no custo por hora**, sabendo o que ainda é
exemplo. Trabalho secundário: um membro da equipe cadastrar um cliente novo no celular, em pé, em 1 minuto.

### 5.2 Tokens usados (sem mudança no DESIGN.md)
| Papel | Token | Uso na F4 |
|---|---|---|
| Superfície | `paper`, `paper-2` | Fundo; a coluna da conta no desktop fica em `paper` com contorno `line`, sem sombra |
| Texto e marca | `ink`, `brand-900`, `brand-700`, `brand-50` | Títulos, total da conta (`brand-900`), botão principal, linha da conta ligada ao campo em foco (`brand-50`) |
| Você preenche | `input`, `input-soft` | Todos os campos de cadastro (o campo amarelo da F1). **A busca não é amarela**: amarelo é dado que entra na conta |
| Calculado | branco, sem contorno | Toda a conta e os custos nas linhas das listas (DESIGN §7: "calculado em branco, sem contorno") |
| Funções | `confirm` (exemplo e "a confirmar"), `alert` (erro), `ok` (revisado, salvo) | Sempre com ícone + texto |

Tipografia: Bricolage Grotesque nos títulos e no total da conta (28 px); Atkinson Hyperlegible no resto; números tabulares
em toda coluna de valores. Cantos 4 px, contorno 2 px nos campos, alvos ≥ 44 px, sem caixa alta.

### 5.3 A ideia que segura a fase: a conta armada ao lado do formulário
Na planilha, o custo por hora era uma célula com fórmula escondida. Aqui ele vira **uma conta escrita como no papel**: uma
linha por parcela, a fórmula em números embaixo de cada uma, um traço e o total. Ela muda enquanto a pessoa digita.

- Cada linha diz de onde vem: "(R$ 300.000 − 30% de revenda) ÷ 1.500 h de vida útil".
- Quando o foco está num campo, as linhas que ele alimenta ganham fundo `brand-50`. Exemplo: foco em "Preço de compra" acende
  Depreciação e Custo do capital. A pessoa vê o que cada número mexe, sem ler manual.
- Quando um número muda, a linha pisca uma vez em `brand-50` (600 ms; nada com movimento reduzido). É o único movimento da fase,
  e só responde à digitação.
- O mesmo componente serve para Parâmetros (custo fixo por hora; "de cada R$ 100 cobrados"), Equipamentos e, na F5, o serviço.

Todo o resto fica quieto: listas com divisores, campos amarelos, nenhum cartão, nenhuma imagem.

### 5.4 Parâmetros da empresa (`/mais/parametros`) – desktop 1280 px
```
┌──────────────┬─────────────────────────────────────────────────────────────────────────────┐
│ ▣ AgroCusto  │ Pulveriza Cerrado        Abra um serviço para ver o preço por hectare  ✓ Salvo│
│              ├─────────────────────────────────────────────────────────────────────────────┤
│ Início       │ Parâmetros da empresa                                                       │
│ Serviços     │ Valem para todos os serviços novos. 16 valores ainda são exemplo.            │
│ Campo        │ ─────────────────────────────────────────────  ┌─────────────────────────┐ │
│ Clientes     │ Combustível e energia                          │ Custos fixos do mês      │ │
│ Mais ◀       │ Combustível do veículo (R$/L)                  │ R$ 2.350,00 ÷ 50 h       │ │
│              │ ┃▌R$               6,40 ┃  ⚠ Exemplo            │ por hora de campo        │ │
│              │  Preço do litro no posto mais usado.           │            R$ 47,00      │ │
│              │  Manter este valor                             │ ──────────────────────── │ │
│              │ Combustível do gerador (R$/L)                  │ De cada R$ 100 cobrados  │ │
│              │ ┃▌R$               6,40 ┃  ⚠ Exemplo            │ ( 1 piloto | 2 pilotos ) │ │
│              │ Energia da rede (R$/kWh) …                     │ Impostos, taxas, prazo   │ │
│              │ ─────────────────────────────────────────────  │                R$ 9,82   │ │
│              │ Pagamento das pessoas                          │ Piloto        R$ 20,00   │ │
│              │  Auxiliar de campo                             │ Sua margem    R$ 25,00   │ │
│              │  Piloto (porcentagem, base, diária fixa)       │ ──────────────────────── │ │
│              │  Trabalho fora do campo                        │ Sobra para os custos     │ │
│              │ ─────────────────────────────────────────────  │            R$ 45,18      │ │
│              │ Hospedagem                                     │ Preço = custo ÷ 0,4518   │ │
│              │ Capital e uso no ano                           │ Custo de R$ 1.000 vira   │ │
│              │ Custos fixos do mês (lista + "Adicionar")      │ preço de R$ 2.213,46     │ │
│              │ Impostos, riscos e margem                      └─────────────────────────┘ │
│              │                                                  ↑ coluna fixa ao rolar     │
│              │ [ Salvar parâmetros ]   2 mudanças não salvas                               │
└──────────────┴─────────────────────────────────────────────────────────────────────────────┘
```
- Coluna do formulário com 600 px; coluna da conta com 340 px, fixa ao rolar. As 6 seções da planilha viram 6 blocos com
  divisores. **Sem números 1–6**: não é uma sequência; a pessoa volta para mudar só o imposto.
- Os subgrupos da seção "Pagamento das pessoas" (auxiliar, piloto, trabalho fora do campo) são subtítulos de 18 px, como na
  planilha.
- A lista de custos fixos é uma lista editável (nome + valor por linha, "Remover" em cada uma, "Adicionar custo fixo" no
  fim), com o total logo abaixo.

### 5.5 Parâmetros – celular 360 px
```
┌────────────────────────────────────┐
│ Pulveriza Cerrado         ✓ Salvo  │ ← topo da casca
├────────────────────────────────────┤
│ R$ 47,00 por hora de campo  Ver ▾  │ ← faixa fixa: o derivado da seção visível
├────────────────────────────────────┤
│ Parâmetros da empresa              │
│ 16 valores ainda são exemplo.      │
│ ────────────────────────────────── │
│ Combustível e energia              │
│ Combustível do veículo (R$/L)      │
│ ┃▌R$                     6,40   ┃  │
│ Preço do litro no posto mais usado.│
│ ⚠ Exemplo   Manter este valor      │
│ …                                  │
│ ────────────────────────────────── │
│ Impostos, riscos e margem          │
│ …                                  │
│ De cada R$ 100 cobrados (1 piloto) │ ← a conta inteira no fim da seção
│ …                       R$ 45,18   │
├────────────────────────────────────┤
│ 2 mudanças   [ Salvar parâmetros ] │ ← barra fixa só quando há mudança
├────────────────────────────────────┤
│ Início Serviços Campo Clientes Mais│
└────────────────────────────────────┘
```
A faixa fixa abaixo do topo troca de número conforme a seção visível (custo fixo por hora → sobra para os custos). Tocar em
"Ver" abre a conta completa. No celular a conta não fica escondida: aparece inteira no fim da seção a que pertence.

### 5.6 Equipamentos (`/mais/equipamentos/drones`) – lista, desktop 1280 px
```
│ Equipamentos                                                                │
│ Cadastre uma vez; todo serviço usa estes custos.                            │
│  Drones   Baterias   Gerador   Veículo   Mapeamento   EPIs   Apoio          │ ← abas (rotas)
│  ━━━━━━                                                                     │
│ ─────────────────────────────────────────────────────────────────────────── │
│ Agras T70P                                          R$ 320,00 por hora de voo│
│ Tanque de 70 L, faixa de 9 m        ⚠ 3 valores de exemplo                  │
│ ─────────────────────────────────────────────────────────────────────────── │
│ Drone 2                                             R$ 156,17 por hora de voo│
│ Tanque de 30 L, faixa de 6,5 m      ✓ Revisado                              │
│ ─────────────────────────────────────────────────────────────────────────── │
│ [ + Adicionar drone ]   Você pode ter até 3 drones.                         │
```
- O custo por hora fica à direita em cada linha, alinhado em coluna (números tabulares), em Bricolage 20 px.
- Com 3 drones, o botão some e aparece: "Limite de 3 drones. Para trocar, remova um."
- Baterias: uma linha por drone ("Kit do Agras T70P, 4 baterias", à direita "R$ 11,67 por ciclo"). Gerador, Veículo e
  Mapeamento: a aba já é o formulário com a conta ao lado. Gerador e Mapeamento têm "Não tenho" (decisão 3).

### 5.7 Equipamentos – estado vazio, carregando e erro
```
│ Nenhum drone cadastrado                                │ ← Bricolage 22 px
│ Cadastre o primeiro drone para o app calcular o custo  │
│ por hora de voo. Escolha o modelo e confira os números.│
│ [ + Cadastrar drone ]                                  │ ← única ação principal
```
- Carregando: 3 linhas de esqueleto com a altura das linhas reais (o componente da F1), e a conta em esqueleto.
- Erro ao carregar: o aviso da F1 "Não foi possível carregar os equipamentos. A conexão caiu antes de terminar. Seus dados
  estão salvos." com "Tentar de novo".

### 5.8 Adicionar drone: escolher o modelo
```
│ Qual é o modelo?                                       │
│ ( ) DJI Agras T70P   Tanque __ L, faixa até __ m (a confirmar com o fabricante) │
│ ( ) DJI Agras T50    …                                  │
│ ( ) DJI Agras T40    …                                  │
│ ( ) DJI Agras T25    …                                  │
│ ( ) Outro modelo     Você preenche todos os números     │
│ Fonte: site oficial da DJI, consultado em dd/mm/aaaa.  │
│ [ Continuar ]                                           │
```
Lista de opções (as linhas de escolha da F1), sem logotipo nem foto do fabricante. Os "__" são preenchidos com a pesquisa
da T4.4; não ponho número de fabricante antes de consultar a fonte. "Continuar" cria o drone e abre o formulário.

### 5.9 Formulário do drone (`/mais/equipamentos/drones/[id]`) – desktop e celular
```
1280 px                                                   ┌─────────────────────────────────┐
Agras T70P                                                │ Custo por hora de voo            │
Valores técnicos do site da DJI (a confirmar).            │ Depreciação          R$ 140,00   │
─────────────────────────────────────────────             │ (R$ 300.000 − 30% de revenda)    │
Compra e vida útil                                        │ ÷ 1.500 h de vida útil           │
 Preço de compra (R$)     ┃▌ 300.000,00 ┃ ⚠ Exemplo        │ Custo do capital      R$ 65,00   │
 Revenda no fim (%)       ┃▌        30 ┃                   │ R$ 195.000 parados × 10% ao ano  │
 Vida útil (h) ┃▌ 3.000 ┃   Vida útil (anos) ┃▌ 5 ┃        │ ÷ 300 h por ano                  │
 Horas de voo por ano     ┃▌       300 ┃ ⚠ Exemplo         │ Seguro e reserva      R$ 50,00   │
Custos por hora e por ano                                 │ Manutenção            R$ 40,00   │
 Manutenção, consumíveis, seguro, reserva de acidente     │ Consumíveis           R$ 25,00   │
Desempenho no campo                                       │ ─────────────────────────────── │
 Tanque, faixa, velocidade  ⚠ A confirmar com o fabricante│                     R$ 320,00    │
 Eficiência de campo, tempo em solo, autonomia por voo    │ Bateria: R$ 11,67 por ciclo      │
                                                          │ Editar kit de baterias           │
[ Salvar drone ]                    Remover drone         └─────────────────────────────────┘

360 px: mesma ordem em coluna única; faixa fixa "R$ 320,00 por hora de voo  Ver ▾" sob o topo;
a conta completa no fim; barra "Salvar drone" fixa quando há mudança.
```
- Campos curtos lado a lado no desktop (vida útil em horas e em anos); no celular, um por linha.
- "Remover drone" é texto em `alert`, longe do botão principal. Remove com exclusão suave e mostra "Drone removido. Desfazer"
  por 10 s.

### 5.10 EPIs e Apoio – listas editáveis
- **1280 px:** tabela editável (células amarelas) com Nome, Preço, Vida útil (dias), Quantidade por pessoa, "Comprar neste
  serviço?" (Sim/Não da F1). À direita de cada linha fica o custo calculado em branco ("R$ 1,20 por pessoa por dia"). No fim,
  o total: "EPIs: R$ 26,00 por pessoa por dia de campo". Vem de quem migra da planilha: 11 itens editam rápido em grade.
- **360 px:** lista com divisores (nome à esquerda, custo à direita); tocar abre o formulário do item em tela cheia. Total no
  fim.
- Apoio igual, com o total "R$ 103,13 por dia de campo".

### 5.11 Clientes (`/clientes`) – 360 e 1280 px
```
┌────────────────────────────────────┐
│ Clientes          [ + Novo cliente ]│
│ ┌────────────────────────────────┐ │
│ │ 🔍 Buscar por nome ou cidade    │ │ ← contorno ink 2 px, fundo branco (não amarelo)
│ └────────────────────────────────┘ │
│ ────────────────────────────────── │
│ João Pereira                       │
│ Sorriso/MT, 2 propriedades         │
│ ────────────────────────────────── │
│ Agropecuária Boa Vista Ltda.       │
│ Lucas do Rio Verde/MT, 1 propriedade│
└────────────────────────────────────┘
```
- Desktop: a mesma lista com 720 px de largura e, à direita de cada linha, "Último serviço" (fica "–" até a F5).
- Vazio: "Nenhum cliente ainda. Cadastre quem contrata seus serviços. As propriedades e talhões ficam dentro de cada
  cliente." + "Cadastrar cliente".
- Busca sem resultado: "Nenhum cliente com “joao”. Confira a grafia ou cadastre um novo." + "Cadastrar “joao”" (já preenche
  o nome).
- Novo cliente: só **Nome** é obrigatório; telefone, e-mail, CPF/CNPJ e cidade/UF são opcionais. Quem está em pé no campo
  cadastra em 3 toques.

### 5.12 Cliente e propriedades (`/clientes/[id]`)
- 1280 px: duas colunas. À esquerda (360 px), dados do cliente com "Editar". À direita, **Propriedades** (linhas: "Fazenda
  Boa Vista", "Sorriso/MT, 1.200 ha", à direita "Ver no mapa" quando houver coordenadas) e **Serviços** (vazio: "Nenhum
  serviço ainda. Os serviços deste cliente vão aparecer aqui.").
- 360 px: uma coluna na ordem dados, propriedades, serviços.
- Propriedade: formulário em diálogo (tela cheia no celular) com nome, município, UF, área (ha), coordenadas opcionais com o
  botão "Usar minha localização" e observações.
- "Ver no mapa" abre o link `geo:` do aparelho (o app de mapas da pessoa), sem mapa embutido e sem serviço externo.

### 5.13 Checklist no Início
```
│ Faltam 3 passos para orçar com precisão                      │ ← Bricolage 22 px
│ ──────────────────────────────────────────────────────────── │
│ ✓ Parâmetros da empresa                          Revisados   │ ← ok, ícone + texto
│ ⚠ Drones e baterias                  3 valores de exemplo  › │ ← confirm
│ ○ Gerador e veículo                         Não cadastrados › │
│ ○ EPIs e equipamentos de apoio              Não cadastrados › │
│ ✓ Drone de mapeamento                           Não tenho    │ ← só se a empresa faz mapeamento
```
- É uma lista de status, não uma sequência: sem números e sem barra de progresso em anel. O título conta os passos que faltam.
- Um passo só fica pronto quando **não tem mais valor de exemplo**. Cada linha leva ao lugar certo.
- Quando tudo está pronto, o bloco vira uma linha: "Cadastros completos. Revise quando o diesel ou o imposto mudar." E a tela
  Mais passa a mostrar "Parâmetros: 16 valores de exemplo" ou "Revisados" no detalhe de cada linha.

### 5.14 Mensagens (T4.8)
- Erro no campo, com o motivo e o limite: "A vida útil em horas tem que ser maior que 0." / "O mês tem no máximo 744 horas."
- Regra da decisão 12: "Com R$ 2.350,00 de custos fixos, informe pelo menos 1 hora faturada por mês." Aviso âmbar: "Com 8 h
  por mês, cada hora de campo carrega R$ 293,75 de custo fixo. Confira se é isso mesmo."
- Divisor do preço: "Impostos, piloto e margem somam 97% do preço; sobram menos de 5% para pagar os custos. Diminua a margem
  ou a porcentagem do piloto." É erro com 1 piloto e aviso com 2 (o serviço decide quantos).
- Resumo no topo ao salvar com erro ("2 campos precisam de ajuste"), com foco e `aria-live`, e links para os campos.
- Conflito: "Este cadastro foi mudado em outro aparelho às 14:32. Suas mudanças continuam na tela." Botões "Ver a versão
  nova" e "Salvar as minhas por cima".
- Sucesso com toast curto: "Parâmetros salvos." / "Drone salvo." (mesmo verbo do botão).

### 5.15 Revisão contra o DESIGN.md e contra o visual genérico
| Primeira ideia | Problema | Mudança |
|---|---|---|
| Grade de cartões com foto de cada drone | DESIGN §6: listas usam linhas; foto do fabricante tem direito autoral | Linhas com divisor, custo por hora alinhado à direita |
| Custo por hora como "número grande + rótulo + mini gráfico" | É o bloco de KPI de qualquer painel; não explica nada | A conta armada (5.3): parcelas, fórmula em números, traço e total |
| Parâmetros como assistente de 6 passos numerados | Não é uma sequência; a pessoa volta para mudar um só campo | Uma página com 6 seções e divisores, sem números |
| Menu lateral de "Configurações" com abas verticais | Segunda lateral ao lado da lateral do app: cara de template | Seções empilhadas + coluna da conta fixa |
| Valor de exemplo como texto cinza dentro do campo (placeholder) | Some ao digitar, parece vazio e não vai para a conta | Valor real no campo + selo âmbar "Exemplo" + "Manter este valor" |
| Modelo do drone em lista suspensa com logotipos | Esconde o que o preset traz; logotipo é marca de terceiro | Lista de opções com tanque e faixa visíveis e a fonte embaixo |
| Checklist com anel de progresso "50% concluído" | Enfeite; não diz o que falta | Lista de status com ícone + texto e o que falta em cada linha |
| Confirmação em diálogo a cada exclusão | Atrito para algo reversível | Exclusão suave + "Desfazer" por 10 s |
| Avatar redondo colorido com iniciais na lista de clientes | Cor como enfeite, padrão de template | Nome, cidade e quantidade de propriedades em texto |
| Busca em pílula arredondada com fundo amarelo | Foge dos 4 px; amarelo é só para dado que entra na conta | Campo branco com contorno `ink` e ícone de lupa |
| Sete abas viram menu "hambúrguer" no celular | Esconde onde a pessoa está | Abas roláveis na horizontal, com a aba ativa sempre visível |

Tirei um acessório antes de fechar: a ideia de uma barra colorida "para onde vão os R$ 100" ao lado da conta de Parâmetros.
A conta em linhas já diz a mesma coisa, e uma segunda forma competiria com ela.

### 5.16 Acessibilidade e responsivo
Rótulo visível com unidade em todo campo; `inputmode="decimal"` nos números; erros ligados ao campo (`aria-describedby`);
conta com `aria-live="polite"` só no total (não a cada linha, para não falar demais); a ligação campo → linha também aparece
como texto para leitor de tela ("Muda: depreciação e custo do capital"). 360: coluna única com faixa fixa. 768: coluna única
de 600 px com a conta no fim de cada seção. ≥ 1024: formulário + conta fixa. Capturas 360/768/1280 no fim: Parâmetros,
lista de drones, drone vazio, formulário do drone, EPIs, Clientes (lista, vazio, busca sem resultado), Cliente, checklist, e o
erro mais comum de cada formulário.

## 6. Riscos

| Risco | Efeito | O que faço |
|---|---|---|
| Site da DJI não publica algum número (ex.: ciclos da bateria) ou difere entre Brasil e global | Preset incompleto | Preencho só o que está publicado, com link e data; o resto fica exemplo em âmbar. Se o site bloquear a leitura, **paro e te pergunto** |
| Nova regra de horas mínimas (decisão 12) recusar um caso de ouro | Teste do motor quebraria | As regras novas ficam no schema **do formulário**; o schema de entrada do motor e os casos de ouro não mudam |
| Motor no navegador aumenta o tamanho da página | Tela mais lenta no celular | Só as telas de cadastro carregam o motor; meço o tamanho na T4.2 e te aviso se passar de 30 kB |
| Dois aparelhos editando o mesmo cadastro | Um apaga a mudança do outro | Conferência de `updated_at` (5.14) |
| Valor igual ao exemplo, mas real | Checklist nunca fecha | "Manter este valor" (decisão 5) |
| Exemplo saindo em documento como se fosse real (critério de aceite) | Proposta com número inventado | `example_flags`/`example_fields` ficam no banco e uma função os lê; a F6 bloqueia a emissão ou marca o documento |
| Muitas tabelas novas de uma vez | Migração grande | Uma migração com arquivo de desfazer, testada no banco local; nada vai para a nuvem sem seu ok |

## 7. O que preciso de você
1. Escolha nas decisões 1 a 12 (ou "seguir com as recomendações").
2. **"Ok" no plano de design** (seção 5) antes de eu montar qualquer tela.
