# F7 – Plano e revisão de design (aprovado em 12/12/2026: recomendações seguidas)

Fase: modo campo (diário, aplicações, importação do app do drone, fotos e fila offline). Base: `docs/fases/F07-modo-campo.md`,
`CLAUDE.md`, `docs/DOMINIO.md`, `docs/DESIGN.md` (direção A, "campo amarelo", §7 "Hoje no campo"), `docs/MODELO-DADOS.md`,
`docs/TELAS.md` (telas 19, 26, 27, 28 e 29), ADR-0014 (CSP), ADR-0016 (sessão de 30 dias), o motor 1.1.0 (`FieldLogDay`,
`FieldApplication`, `applicationsSummary`, tolerância de 0,5 ha) e as abas **Diário de campo** e **Dados do app** da planilha
(`reference/`, só leitura). Os números dos esboços são de **exemplo** (serviço de 200 ha, Fazenda Boa Vista).

**Sobre o formato do app do drone.** Procurei na internet o formato do CSV de exportação do DJI SmartFarm/Agras e **não achei
documentação oficial das colunas** (só guias de terceiros que dizem que a plataforma exporta um CSV e um KML, sem listar as
colunas). Pela regra do `CLAUDE.md` ("nunca invente dado técnico") e pelo que a fase pede, **não vou chutar o formato**. A
importação nasce **genérica** (você diz qual coluna é qual) e o "preset do DJI" só entra quando você me mandar um arquivo real.

O que a F7 **não** faz: fechamento e relatório final (F8), limites por plano (F10), e-mail real (continua desligado), nada na
nuvem. Ela só **grava e mostra** os dados do campo; quem usa esses dados para recalcular custo é a F8, com o motor.

## 0. O que já existe e a F7 aproveita

| Já existe | Como a F7 usa |
|---|---|
| Página `/campo` vazia (F1) e item "Campo" na barra de baixo | Vira a tela "Hoje no campo" |
| `job_extras` + tela de imprevistos online (F5) | "+ Imprevisto" passa a funcionar sem internet (mesma tabela) |
| Motor: `FieldLogDay`, `FieldApplication`, `applicationsSummary` (conferência de ha, tolerância 0,5) | A F7 **exporta** o resumo do motor (hoje ele é interno) para a tela mostrar totais, médias e a conferência. **Nenhuma conta nova** nas telas |
| Situação do serviço (`change_job_status`, F5) | Só serviço Aprovado, Em andamento ou Concluído aceita dado de campo |
| Estado de salvamento no topo (`shell-status`: salvo, salvando, sem internet, erro) | Ganha "pendentes" e "precisa de você" |
| CSP já libera `worker-src 'self' blob:` e `manifest-src 'self'`; `Permissions-Policy` já libera a câmera | Nada a abrir |
| Sessão de 30 dias | Quem fica dias sem sinal continua logado; ao voltar, a fila envia |

## Ajustes feitos na execução
- `field_sync_ops` guarda só as operações **aplicadas**. Conflito e recusa não mudam nada e são conferidos de novo se o
  celular reenviar (assim um serviço reaberto volta a aceitar).
- A função de envio roda como o usuário logado; por isso cada pessoa pode inserir as **próprias** linhas em `field_sync_ops`
  (nunca mudar nem apagar).

## 1. Decisões técnicas (alternativas + recomendação)

| # | Decisão | A | B | C | Recomendo |
|---|---|---|---|---|---|
| 1 | Como funciona sem internet | **PWA + Dexie (IndexedDB) + fila de envio + service worker** (o que o `CLAUDE.md` e a fase pedem) | Só online, com rascunho em `localStorage` | Aplicativo nativo | **A**. B perde foto e some se o navegador limpar. C é outro produto. |
| 2 | Ferramenta do service worker | **Serwist para Turbopack** (`@serwist/turbopack` + `serwist`; o worker sai de uma rota `/serwist/sw.js`; registro com `SerwistProvider`). Segundo a [documentação](https://serwist.pages.dev/docs/next/turbo) | **Service worker escrito à mão** (uns 150 linhas em `src/app/sw.ts`, zero dependência) | Serwist para webpack (trocar o build do Next para `--webpack`) | **A, com prova de conceito antes (T7.0).** Se a prova falhar (Next 16.5, Node 24, build no CI), **paro e te pergunto**, com B como saída. C muda o build de tudo. A documentação não diz se funciona no `next dev`; por isso o teste offline roda **no build de produção**, como já fazemos. |
| 3 | O que funciona sem internet | **Só o campo**: ver os serviços Aprovados e Em andamento já baixados; lançar/editar o **diário** do dia; **+ Aplicação**; **+ Imprevisto**; **foto**; ver os últimos lançamentos | Só o dia de hoje | O app inteiro | **A**. Criar serviço, orçamento, proposta, importar CSV, relatórios e conta **pedem internet** e dizem isso. O "pacote do campo" (resumo do serviço + últimos 60 dias de lançamentos + produtos já usados) é baixado **toda vez que você abre `/campo` com internet**. |
| 4 | Onde mora o modo campo | **Uma casca própria**: grupo de rotas `(campo)` com layout simples, **sem nome, e-mail nem valores no HTML**; a tela é uma página só (`/campo`, serviço escolhido por `?s=`), que lê do aparelho | Guardar em cache as páginas do app (`(app)`) | Uma página por serviço (`/campo/[id]`) | **A**. O layout do app lê a sessão e mostra o e-mail; guardá-lo em cache vazaria dado de uma pessoa para a próxima no mesmo celular (B). Em C seria preciso um HTML guardado por serviço. Com A só **um** HTML fica no cache. |
| 5 | Como a fila envia | **Rota de API JSON** `POST /api/campo/sync` (lote de até 50 operações, na ordem) | Server Actions do Next | Background Sync do navegador | **A**. Um celular que ficou dias offline pode voltar com a tela de uma versão antiga do app; Server Actions mudam de identificador a cada deploy e falhariam. C não existe no Safari. Envio dispara: voltou a internet, abriu o app, voltou à tela, a cada 30 s com pendência, e botão **Enviar agora**. |
| 6 | Nada duplica nem se perde | **UUID gerado no celular** como chave do registro (inserir duas vezes não duplica) **+ tabela `field_sync_ops`** (cada operação tem um id; reenviar devolve o resultado guardado). A operação inteira roda numa **função do banco** (uma transação) | Só UUID | – | **A**. Só UUID não protege "editar" (reenviar uma edição já aplicada pareceria conflito). A função roda como o usuário logado, então a **RLS continua valendo** (nada de chave secreta). |
| 7 | Conflito de edição | **Mesclar por campo**: o celular guarda a cópia **base**; se o servidor mudou, o celular compara base × servidor × minha e **só pergunta se o mesmo campo mudou dos dois lados com valores diferentes** | Último a gravar vence, por linha | Sempre perguntar | **A**. B apaga em silêncio hectares e diesel (que mexem em custo). C pergunta à toa. O servidor só compara `version`; a mescla é uma **função pura** testada no celular. Inclusão nunca conflita. Apagar × editar pergunta. |
| 8 | Diário em 3 toques | **"Lançar o dia" → digitar os hectares → "Salvar"**. Data = hoje e "Dia de campo = Sim" já vêm marcados. O resto (horas de voo, equipe, ciclos de bateria, diesel, km, clima, observação) fica em **"Mais detalhes"** | Formulário único igual à planilha (11 colunas) | Assistente passo a passo | **A**. "3 toques" aqui é: 2 toques + digitar os hectares (se você não digitar nada de hectares, não grava). Os hectares do diário **não** vêm preenchidos pelo app: a conferência "app × diário" só vale se forem duas fontes. |
| 9 | Aplicações | Linha com as colunas da aba **Dados do app**: dia, talhão, produto, dose, calda L/ha, área ha, voos, horas, altura, velocidade, faixa, temperatura, umidade, vento, observação. **Calda aplicada e produto usado são calculados** pelo motor, nunca digitados | – | – | Igual à planilha. Linha digitada = amarelo; linha importada do app = **azul-petróleo** com a etiqueta "Veio do app" (e "Editada" se mexerem). |
| 10 | Conferência de hectares | **Motor** (`applicationsSummary`, tolerância de 0,5 ha, já testado). A tela pinta em **vermelho com ícone e frase** quando passa de 0,5 ha | Refazer a conta na tela | – | **A**: uma só conta no produto inteiro. Hoje a função é interna; só a **exporto** (nenhum número muda; os testes de ouro seguem iguais; sem mudar `ENGINE_VERSION`). |
| 11 | Quando o serviço "começa" | A **primeira vez** que chega um lançamento de campo para um serviço **Aprovado**, ele passa para **Em andamento** sozinho (fica no histórico do serviço) | Botão "Começar serviço" | Só manualmente, na tela do serviço (online) | **A**. Quem lançou um dia de campo já começou. B e C exigem internet ou um passo que o piloto esquece. O titular volta para Aprovado (com motivo), como na F5. |
| 12 | Importar o app do drone | **CSV com mapeamento genérico** (você diz qual coluna é qual, escolhe a unidade, salva o mapeamento com nome para a próxima vez). **Preset do DJI só depois de um CSV real** | Só digitação | Preset do DJI "de cabeça" | **A**. C viola a regra de não inventar formato. Arquivo lido **no navegador** (não sobe para o servidor), até 5 MB e 5.000 linhas, vírgula ou ponto e vírgula, vírgula decimal, UTF-8 ou Latin-1. Meu próprio leitor de CSV (uns 100 linhas, testado) em vez de biblioteca. **Se o seu arquivo for `.xlsx`, eu pergunto antes de colocar uma biblioteca de planilha.** |
| 13 | Unidades na importação | Conversões **físicas** (não são regra de negócio): área ha / m² / acre; volume L / mL; velocidade m/s / km/h; altura m / pés; tempo h / min / s; temperatura °C / °F; vento km/h / m/s | Só as unidades do Brasil | – | **A**. O mapeamento mostra o resultado da conversão na prévia, para você conferir antes. |
| 14 | Duplicados e desfazer | Cada linha importada ganha uma **impressão digital** (dia + talhão + produto + área + voos + horas). Igual já existente no serviço = "já importada", pulada. Cada importação é um **lote**; **Desfazer importação** remove só aquele lote (sai da lista, fica no histórico) enquanto o serviço não estiver fechado | – | – | **A**, como a fase pede. |
| 15 | Fotos e prints | **Compressão no celular** (lado maior 1.600 px, JPEG ~75%; isso também **apaga a localização (GPS) escondida na foto**), envio pelo servidor para um **bucket privado** `job-attachments`, endereço assinado de curta duração | Guardar o original | Biblioteca de imagem | **A**. Sem biblioteca (usa o navegador). Servidor confere o tipo pelo conteúdo, não pelo nome. Só imagens (JPEG, PNG, WebP) nesta fase. Limite **provisório**: 40 arquivos por serviço, 8 MB antes de comprimir, 2 MB depois; fica numa constante única `a definir na F10` (limite por plano). **Pergunta 4.** |
| 16 | Dados no aparelho | Banco `agrocusto-<id do usuário>`; **Sair** com pendência avisa ("Há 3 lançamentos que ainda não foram enviados. Se sair, eles somem deste aparelho") e só apaga se você confirmar. Pede ao navegador armazenamento **persistente**. Lançamento pendente há mais de 3 dias ganha aviso vermelho | Guardar para sempre | – | **A**. O pacote leva só **nome do cliente e da propriedade**, nunca CPF/CNPJ nem telefone. **Atenção:** o Safari do iPhone pode apagar os dados de sites que ficam muitos dias sem uso se o app não estiver instalado na tela inicial. Por isso a tela explica como instalar e avisa de pendência antiga. **A confirmar em um iPhone de verdade.** |
| 17 | PWA instalável | `manifest` (nome, cor, `display: standalone`, `start_url: /campo`), ícones 192/512 e "maskable" feitos a partir do logo provisório, `apple-touch-icon`. Splash = cor + ícone | Uma imagem de splash para cada modelo de iPhone | – | **A** (B são dezenas de imagens). O service worker **só se registra depois do login**, para não guardar a página de entrada no lugar do campo. `/serwist/*` e o manifest entram na lista de rotas públicas (sem dado). |
| 18 | Quem pode lançar | Todo membro da empresa; apagar importação e apagar lançamento também (como os imprevistos da F5). Auditoria em importar, desfazer e apagar | Só titular/admin apagam | – | **A**. No campo quem lança é o piloto/auxiliar. |
| 19 | Dependências novas | `dexie` + `dexie-react-hooks` (uns 30 KB; **mede na T7.0**), `@serwist/turbopack` + `serwist`; de teste: `fake-indexeddb` | + TanStack Query (está no `CLAUDE.md`) | – | **A, sem TanStack Query**: nas fases F5 e F6 não foi preciso, e aqui o Dexie faz o papel de cache. **Confirme que não precisa.** |

Comportamentos que **não** são escolha (já decididos nos documentos): campo amarelo só onde a pessoa digita; dado do app em
`drone`; botões ≥ 56 px no modo campo e texto ≥ 16 px; sem cálculo no banco (a função do banco só **grava e compara
versão**); todo texto em `messages/pt-BR.json`; nenhum e-mail real; nada criado na nuvem.

## 2. Banco de dados (migração `20261213100000_campo.sql` + RLS)

| Tabela | Colunas principais | Observações |
|---|---|---|
| `field_logs` | `id` (UUID do celular), `organization_id`, `job_id` (FK composta), `day`, `is_field_day`, `is_travel_day`, `hectares`, `spray_flight_h`, `mapping_flight_h`, `crew_hours`, `battery_cycles`, `generator_diesel_l`, `vehicle_diesel_l`, `km`, `weather`, `notes`, `version`, `deleted_at`, `created_by` | **Um dia por serviço**: `unique (job_id, day) where deleted_at is null`. `weather` é um texto curto de uma lista (Bom, Vento forte, Chuva, Parado por causa do clima), **só informativo** (não entra em custo). Limites de sanidade nas colunas (não negativo, teto alto) para barrar lixo, **não** regra de negócio. |
| `field_applications` | `id`, `organization_id`, `job_id`, `day`, `plot`, `product`, `dose_per_ha`, `spray_l_ha`, `area_ha`, `flights`, `flight_h`, `height_m`, `speed_ms`, `swath_m`, `temp_c`, `humidity_pct`, `wind_kmh`, `notes`, `source` (`manual`/`csv`), `import_batch_id`, `source_hash`, `edited_at`, `version`, `deleted_at` | Mesmas colunas de `FieldApplication` do motor. `unique (job_id, source_hash)` quando há `source_hash` e a linha não foi apagada. |
| `import_batches` | `id`, `organization_id`, `job_id`, `file_name`, `mapping jsonb` (só o mapeamento, **nunca o conteúdo do arquivo**), `rows_total/imported/duplicate/invalid`, `created_by`, `undone_at/by` | Só inserção e o "desfazer". |
| `import_mappings` | `id`, `organization_id`, `name`, `mapping jsonb` | Mapeamentos salvos com nome ("Meu relatório do app"). |
| `attachments` | `id`, `organization_id`, `job_id`, `kind` (`condition_photo`, `app_print`, `map`, `app_report`, `other`), `storage_path`, `mime`, `bytes`, `width`, `height`, `taken_on`, `note`, `uploaded_by`, `deleted_at` | Arquivo no bucket privado `job-attachments`; política do Storage pelo prefixo `<empresa>/<serviço>/`. Leitura só por endereço assinado gerado no servidor. |
| `field_sync_ops` | `op_id` (PK), `organization_id`, `user_id`, `kind`, `entity_id`, `result jsonb`, `applied_at` | Só a função de envio escreve. É o que torna reenviar inofensivo. |
| `job_extras` (existente) | + coluna `version` | Para o imprevisto editado offline ter conflito por campo igual aos outros. O cliente passa a poder mandar o próprio `id`. |

Regras: todas com `organization_id` e RLS (leitura `is_member`; escrita `is_member` **e** serviço em Aprovado, Em andamento
ou Concluído, por uma função auxiliar `private.job_accepts_field_data`); `version` sobe em cada alteração (gatilho);
`updated_at` com `set_updated_at`; auditoria (`audit_log`) em importar, desfazer e apagar. Função **`apply_field_op(op jsonb)`**
(`SECURITY INVOKER`, `authenticated`): confere `field_sync_ops`, aplica a operação com a checagem de `version`, passa o serviço
de Aprovado para Em andamento quando for o caso e grava o resultado, tudo numa transação. Arquivo de desfazer em
`supabase/rollback/`.

pgTAP: isolamento entre empresas em cada tabela; serviço Rascunho, Orçado, Fechado e Cancelado **recusa** lançamento;
um dia por serviço; `version` sobe; mesma operação enviada duas vezes devolve o mesmo resultado e não duplica; versão velha
devolve `conflict` com o registro atual; "primeiro lançamento começa o serviço" (e só uma vez); duplicado por `source_hash`;
desfazer lote; bucket não lê de outra empresa; anônimo não executa nada.

## 3. Código (onde cada coisa fica)

| Onde | O quê |
|---|---|
| `src/domain/campo/` | Schemas Zod das operações e dos registros; **mescla por campo** (`merge3`, função pura); impressão digital da linha importada; leitor de CSV; conversões de unidade; aplicação do mapeamento; limites de anexo; textos de aviso. Com teste. |
| `src/engine/closing.ts` | Só **exportar** `applicationsSummary` (e o total do diário, se também for interno). Sem mudar número. |
| `src/lib/campo/` | Dexie (`db.ts`), fila (`outbox.ts`), cliente de envio (`sync.ts`), estado para a tela (`use-field-sync.ts`), compressão de foto. Só roda no navegador. |
| `src/server/campo/` | Pacote do campo (`loadFieldPackage`), aplicação das operações (chama `apply_field_op`), anexos (confere tipo, grava, assina), importação em lote. |
| `src/app/api/campo/{pacote,sync,anexos}/route.ts` | As três rotas de API. Todas exigem sessão, conferem origem e tamanho, usam o limite de tentativas já existente (60 pedidos/min por pessoa). |
| `src/app/(campo)/` | Layout da casca e a página `/campo`. |
| `src/app/(app)/servicos/[id]/{aplicacoes,importar,anexos}/` | Telas **online** de mesa (tabela, importação, galeria). Mostram também o que está pendente no aparelho. |
| `src/app/sw.ts`, `src/app/serwist/[path]/route.ts`, `src/app/manifest.ts` | Service worker e manifest. |
| `src/components/campo/` | Hoje no campo, lançar dia, + Aplicação, + Imprevisto, + Foto, indicador de envio, tela de conflito, lista de aplicações, assistente de importação. |
| `messages/pt-BR.json` | `campo.*`, `aplicacoes.*`, `importar.*`, `anexos.*`. |

## 4. Plano de design (plugin `frontend-design`, revisado contra o `DESIGN.md`)

### 4.1 O que é o campo, para decidir o visual
Luva, sol na tela, uma mão só, sinal ruim, pressa entre um voo e o próximo. A tela precisa **responder três perguntas sem
rolar**: *já lancei o dia?*, *quanto falta?*, *está tudo enviado?*. O resto fica a um toque.

### 4.2 Tokens (todos já existem no `DESIGN.md`; nenhum novo)
- **Cores:** `paper` (fundo), `ink` (todo texto; **sem cinza claro** no modo campo), `brand-700` (botão principal e navegação),
  `input` (amarelo, só campo que se digita), `drone` (dado do app e aplicações), `confirm` (âmbar: **pendente de envio**),
  `alert` (divergência de hectares, erro, pendência antiga), `ok` (enviado). Cor **nunca sozinha**: sempre ícone ou frase.
- **Tipografia:** Bricolage Grotesque 700 para o **número do dia** (3,5 rem) e títulos; Atkinson Hyperlegible para corpo e
  campos; números sempre tabulares. Corpo mínimo 16 px; **no modo campo, 18 px**.
- **Forma:** cantos de 4 px; contorno de 2 px; **sem sombra, sem gradiente**; listas com divisores; alvos **≥ 56 px** (principal 64 px).
- **Contraste:** alvo **≥ 7:1** (AAA) para números e rótulos do modo campo, conferido por `pnpm contrast`; o mínimo do projeto (4,5:1) vale para o resto.

### 4.3 A única coisa memorável
**O número do dia.** Os hectares de hoje em 56 px, tabulares, e logo abaixo a **régua do serviço** do `DESIGN.md` (previsto =
contorno verde, feito = preenchido; a parte que veio do app em `drone`). Quem bate o olho sabe o dia. Todo o resto é quieto:
linhas com divisor, um único botão principal.

### 4.4 Esboços

**Hoje no campo, 360 px** (`/campo?s=…`, serviço escolhido)
```
┌────────────────────────────────┐
│ ← Fazenda Boa Vista       [≡]  │  topo: serviço + preço/ha
│ ● Tudo enviado                 │  chip de envio (sempre visível)
├────────────────────────────────┤
│ Hoje, 12/12                    │
│ 86,0 ha                        │  número do dia (56 px)
│ ▓▓▓▓▓▒▒░░░░░░░░░  86 de 200 ha │  régua: contorno = previsto
├────────────────────────────────┤
│ ┌────────────────────────────┐ │
│ │        Lançar o dia        │ │  principal (64 px). Depois de
│ └────────────────────────────┘ │  lançar, vira "+ Aplicação"
│ [ + Aplicação ] [ + Imprevisto]│  56 px, contorno
│ [ + Foto ]                     │
├────────────────────────────────┤
│ Hoje                           │
│ Diário · 86,0 ha · 5,2 h  ✓    │  divisores, sem cartões
│ Talhão 3 · Fungicida · 86 ha ◐ │  ◐ = Pendente (âmbar + texto)
│ Imprevisto · Diesel · R$ 120 ◐ │
└────────────────────────────────┘
│ Início  Serviços  Campo  Cli  Mais │ barra de baixo (4 itens ficam
└────────────────────────────────┘     apagados e dizem "precisa de internet" quando offline)
```

**Lançar o dia (folha de baixo, 360 px)**
```
  Lançar o dia · 12/12
  Dia de campo            [Sim ▾]   (já marcado)
  Hectares de hoje        [ 86,0 ]  amarelo, teclado numérico, 56 px
  ▸ Mais detalhes  (horas de voo, equipe, bateria, diesel, km, clima, obs.)
  [ Salvar ]                         principal
```
**Aplicações, 360 → 1280 px** (`/servicos/[id]/aplicacoes`): no celular, **uma linha por aplicação** (não cartão com sombra): dia, talhão
e produto na primeira linha, ha · voos · horas na segunda, etiqueta "Veio do app". No desktop, **tabela** com as 15 colunas da
planilha, totais e médias no rodapé e a conferência no topo:
```
 ⚠ App 212,4 ha × Diário 200,0 ha. Diferença de 12,4 ha (o limite é 0,5 ha).   [ Ver dias ]   ← alert + ícone + frase
```
**Importar CSV, 4 passos** (um passo por tela no celular, os 4 numa coluna no desktop; **aqui os passos são uma sequência de verdade**):
1 Escolher o arquivo → 2 Dizer qual coluna é qual e a unidade (lista "Usar mapeamento salvo") → 3 Prévia (20 primeiras linhas,
"148 prontas · 3 com erro · 12 já importadas", baixar relatório de erros) → 4 Importar, com **Desfazer importação** no resultado.
**Conflito** (tela "Dois valores para o mesmo campo"): para cada campo em conflito, duas linhas grandes, "No servidor: 80,0 ha" e
"No seu celular: 86,0 ha", e dois botões de 56 px: **Manter o do servidor** / **Usar o do celular**.
**Fotos:** grade de miniaturas de 3 colunas (2 no celular), cada uma com etiqueta de tipo e estado (Pendente / Enviada).

### 4.5 Estados (toda tela)
| Estado | Texto e visual |
|---|---|
| **Vazio** | Sem serviço em campo: "Nenhum serviço aprovado ainda. Aprove um serviço para lançar o campo." + botão "Ver serviços". Dia sem lançamento: "Hoje ainda não tem lançamento." |
| **Carregando** | Esqueleto das linhas (sem rodinha solta); no primeiro uso sem pacote: "Baixando seus serviços para o campo…" |
| **Sem internet** | Faixa fixa: "Sem internet. Pode continuar: envio automático quando voltar." Lançamento ganha **Pendente** (âmbar + frase). Nunca bloqueia um botão de lançar. |
| **Enviando / enviado** | Chip: "Enviando 2 de 5…" → "Tudo enviado" (verde + ✓) |
| **Erro** | O que houve e o que fazer: "1 lançamento não foi aceito: o serviço foi fechado. Abra para ver." Linha em `alert` com ícone. Nada é apagado sozinho. |
| **Sessão expirou** | "Entre de novo para enviar. Nada se perdeu: 4 lançamentos estão guardados neste aparelho." |
| **Pendência antiga** | Mais de 3 dias: aviso em `alert` ("Há lançamentos de 12/12 sem enviar. Conecte-se à internet."). |

### 4.6 360 px × 1280 px
- **360 px:** uma coluna; folhas de baixo para lançar; barra de baixo; botões em largura total.
- **1280 px:** duas colunas (serviços e dia à esquerda, lançamentos e aplicações à direita); lançar abre painel lateral;
  tabela de aplicações; mesma ordem de leitura. O modo campo no desktop existe, mas **o desenho é para o dedo**.

### 4.7 Revisão contra o visual genérico (o que mudou desde o primeiro rascunho)
| Primeiro rascunho (genérico) | Mudou para | Por quê |
|---|---|---|
| Quatro cartões de números iguais (hectares, horas, ciclos, diesel) | **Um** número do dia em 56 px; o resto em linhas com divisor | Cartões iguais = painel de template; no sol só um número precisa ser lido de longe |
| Barra de progresso fina e lisa | Régua do `DESIGN.md` (**contorno = previsto, cheio = feito**, parte do app em `drone`) | É o vocabulário já aprovado e mostra de onde vem o dado |
| Três botões grandes iguais | **Um** botão principal que muda com o estado ("Lançar o dia" → "+ Aplicação"); os outros em contorno | Regra: uma ação principal por tela |
| "Pendente" só em cinza pequeno | Âmbar + palavra + ícone, 16 px | Cinza claro some no sol; cor sozinha não vale |
| Rótulos em caixa alta e pontos do meio ("HOJE · 12/12 · 86 HA") | Frases normais ("Hoje, 12/12") | Regra de tipografia do `DESIGN.md` |
| Passos numerados em todo lugar | Numerados **só na importação** (é sequência de verdade) | Número onde não há ordem é enfeite |
| Divergência de hectares só em vermelho | Vermelho + ícone + frase com os dois números | Cor nunca é o único sinal |
| Modo campo igual ao app (barra do desktop, cabeçalho grande) | Casca própria enxuta, sem e-mail no HTML | Menos peso, funciona no cache e protege dado |

### 4.8 Evidência que vou te mostrar depois de montar
Capturas em 360, 768 e 1280 px (Hoje no campo vazio, com dia lançado, com pendentes; aplicações em cartões/tabela com conferência
em vermelho; importação nos 4 passos; conflito; fotos), **360 px "sob sol"** (brilho e contraste degradados na própria captura para
simular reflexo, com a medição de contraste ao lado) e **360 px offline** (faixa, pendentes, recarregar sem rede). Mais autocrítica
(contraste, toque, hierarquia, texto cortado), como na F6.

## 5. Tarefas (um commit por tarefa; mapa para as T7.x da fase)

| Ordem | Tarefa | O que entrega | Fase |
|---|---|---|---|
| 1 | **T7.0 Prova de conceito** | Service worker (Serwist), Dexie e manifest no **build de produção**: abrir `/campo` com internet, cortar a rede, **recarregar e continuar vendo a casca**; medir o peso. **Se falhar, paro e pergunto.** | (nova) |
| 2 | **T7.1 Migração e RLS** | Tabelas, bucket, `apply_field_op`, rollback, pgTAP; exportar `applicationsSummary` | T7.1 |
| 3 | **T7.2 Núcleo offline** | Dexie, fila, rota `/api/campo/sync` e `/pacote`, `merge3`, indicador de envio, aviso ao sair | T7.5, T7.6 |
| 4 | **T7.3 Hoje no campo** | Casca `(campo)`, lançar o dia, + Aplicação, + Imprevisto, resumo do dia, estados | T7.2 |
| 5 | **T7.4 Aplicações** | Lista (cartões/tabela), totais e médias, conferência de hectares | T7.3 |
| 6 | **T7.5 Importar CSV** | Leitor, mapeamento, unidades, prévia, duplicados, lote e desfazer | T7.4 |
| 7 | **T7.6 Fotos e anexos** | Compressão, fila, envio, galeria, limites | T7.7 |
| 8 | **T7.7 PWA instalável** | Ícones, `apple-touch-icon`, convite para instalar, `robots`/rotas públicas | T7.5 |
| 9 | **T7.8 Testes e design** | E2E com rede cortada, conflito, importação com linhas ruins; capturas e autocrítica; CHANGELOG | T7.8 |

## 6. Testes

- **Vitest:** `merge3` (todas as combinações base/servidor/meu); leitor de CSV (aspas, BOM, `;`/`,`/tab, vírgula decimal,
  Latin-1, linha torta); conversões; impressão digital; mapeamento; fila com `fake-indexeddb` (ordem, repetição, falha parcial,
  sessão expirada); cliente de envio com `fetch` falso; limites de anexo; permissões das rotas.
- **pgTAP:** os itens da seção 2.
- **Playwright** (`context.setOffline(true)`, no **build de produção**): abrir `/campo` com internet → cortar a rede → lançar
  dia, aplicação, imprevisto e foto → **recarregar** (continua lá, "Pendente") → **fechar a página e abrir de novo no mesmo
  navegador** → ligar a rede → tudo enviado, **uma vez só** → conferir no banco. Conflito (alterar o mesmo campo por fora).
  Importação com linhas inválidas e duplicadas, e desfazer. Conferência de hectares em vermelho. Serviço fechado recusa.
  **O arquivo CSV dos testes é inventado só para testar o mapeamento genérico; ele não imita o formato do DJI.**
- **Contraste:** `pnpm contrast` com os pares novos do modo campo (alvo 7:1).
- Em todas as tarefas: typecheck, lint, testes, `pnpm db:test`, CI verde.

## 7. Riscos e como os trato

| Risco | O que faço |
|---|---|
| Serwist para Turbopack é novo e a documentação não fala de `next dev` | Prova de conceito primeiro (T7.0); saída B (service worker à mão) já desenhada; teste offline só no build de produção |
| Safari do iPhone apaga dados de site pouco usado | Pede armazenamento persistente, ensina a instalar na tela inicial, avisa de pendência antiga. **Preciso de um iPhone para confirmar** |
| Celular com relógio errado | O dia vem da data do aparelho, mas **você pode trocar**; a hora do envio é a do servidor |
| Foto grande trava o celular | Compressão em etapas e limite antes de comprimir; falha de uma foto não trava a fila |
| Pessoa A sai e B entra no mesmo celular | Banco por usuário, aviso ao sair com pendência, limpeza do cache ao sair |
| Operação velha cai num serviço que mudou (fechado, apagado) | A função devolve `rejected` com o motivo; a tela mostra e **nada se apaga sozinho** |
| Formato do app do drone desconhecido | Importação genérica; preset só com arquivo real |

## 8. O que preciso de você

1. **Um CSV real exportado do app do drone** (SmartFarm/Agras), de qualquer serviço. Pode apagar nome de cliente e fazenda. Se o arquivo
   que você usa for **`.xlsx`** (Excel), diga: isso muda a decisão 12.
2. **Seu "ok" no plano**, de preferência com "pode seguir com as recomendações", ou me diga as trocas (decisões 1 a 19).
3. Confirmar a **decisão 11** (primeiro lançamento muda o serviço para Em andamento) e a **decisão 19** (sem TanStack Query).
4. Fotos: só imagem nesta fase (sem PDF)? Posso incluir PDF de relatório do app depois.
5. Lista de **clima** do diário: Bom, Vento forte, Chuva, Parado por causa do clima. Quer trocar algo?

Nada será criado na nuvem. O que pede iPhone ou celular de verdade (instalar, ficar sem sinal) fica marcado como "a confirmar" até
você testar.
