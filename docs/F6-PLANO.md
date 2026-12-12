# F6 – Plano e revisão de design (aguardando aprovação)

Fase: proposta ao cliente (orçamento em PDF + link público com aceite). Base: `docs/fases/F06-proposta-cliente.md`,
`CLAUDE.md`, `docs/DOMINIO.md`, `docs/DESIGN.md` (direção C, "nota de serviço"), `docs/MODELO-DADOS.md`, `docs/TELAS.md`
(telas 23, 24 e 25), ADR-0007 (e-mail), ADR-0010 (preço adotado), ADR-0014 (CSP), ADR-0016 (autenticação), a aba **Orçamento**
da planilha (`reference/`, só leitura) e o `computeQuote` do motor 1.1.0. Os números dos esboços são os do serviço de exemplo da
planilha (200 ha, preço adotado R$ 120,00 por hectare, total **R$ 24.000,00**, prazo de 4 dias de campo, validade de 7 dias,
pagamento em 30 dias). O nome da empresa, o CNPJ e o cliente dos esboços são de **exemplo** (os mesmos da planilha).

O que a proposta **nunca** mostra: custo total, custo direto, custo por etapa, margem, lucro do dono, ganho do piloto, preço
mínimo, preço por hora de voo. Mostra só o que o cliente precisa para decidir: quem vende, para quem, o que está incluso, quanto,
até quando vale e como se paga.

## 1. Decisões técnicas (alternativas + recomendação)

| # | Decisão | A | B | C | Recomendo |
|---|---|---|---|---|---|
| 1 | Como gerar o PDF | **`@react-pdf/renderer` 4.9.2** (MIT, aceita React 19, roda só no servidor, A4, fonte embutida, sem navegador). Primeiro uma **prova de conceito** (T6.0) | Imprimir a própria página (CSS de impressão); o cliente "salva como PDF" | Navegador sem tela (Chromium/Puppeteer) no servidor | **A**, como o `F06` pede. B não gera arquivo no servidor (não dá para baixar do link nem anexar) e muda de aparelho para aparelho. C é pesado e quase não roda na Vercel. Se a prova de conceito falhar (fonte, Node 24, Next 16), **paro e te pergunto**. |
| 2 | O que a proposta guarda ao ser emitida | **Um documento do cliente**: só o que ele vê (empresa, cliente, itens, total, condições, termos), montado no servidor e validado por um schema que **recusa qualquer campo a mais** | Guardar o resultado inteiro do motor e esconder os custos na hora de mostrar | – | **A**. Em B, um erro na tela ou no PDF vaza custo e margem. Em A, os custos **não existem** no que o link público lê. Teste automático procura os números internos do caso de ouro (R$ 10.780,94, R$ 6.061,80, 25,26%) na página e no documento. |
| 3 | Quando a proposta fica definitiva | **"Emitir"**: o rascunho é editável; ao emitir, trava, recebe número/versão e cria o link. Situações: **Rascunho, Emitida, Aceita, Recusada, Expirada, Substituída** | Usar "Enviada" como no `F06` | – | **A**. O app só "envia" quando o dono compartilha (e e-mail real fica desligado). Chamar de "Enviada" seria dizer algo que o app não sabe. **Expirada é calculada pela data**, sem robô. **Recusada** é o dono que marca (o cliente tem só Aceitar e Pedir ajuste). |
| 4 | Número e versão | **Número por empresa**, dado na 1ª emissão do serviço, e **versão** que sobe a cada nova emissão do mesmo serviço ("Proposta 0007, versão 2"). Contador no banco, na mesma transação: **sem buracos** | Número só por serviço | Um número novo a cada versão | **A**. Rascunho não gasta número, então excluir rascunho não deixa furo. Duplicar o serviço gera número novo. |
| 5 | Como o cliente abre sem login | Link **`/p/<token>`**. Token de 256 bits; o banco guarda **só o hash**. O servidor chama **3 funções do banco** (ver, aceitar, pedir ajuste) que **só a chave secreta** executa. **Nenhuma tabela fica aberta** ao anônimo | O anônimo lê as tabelas por política de RLS | O servidor consulta as tabelas direto com a chave secreta | **A**. Em B, qualquer erro de política abre tudo. Em C, um erro de consulta vaza outra empresa. Em A, o banco só devolve a proposta daquele token, e o pgTAP prova que anônimo e logado não chamam as funções. |
| 6 | Como o dono copia o link depois | **Token calculado** (HMAC com um segredo do servidor, `QUOTE_LINK_SECRET`) a partir do id do link; o banco guarda só o hash; o dono copia o link quando quiser | Guardar só o hash: o link aparece **uma vez** (perdeu, gera outro) | Guardar o token legível no banco | **A**. Em B ninguém consegue reenviar pelo WhatsApp no dia seguinte. Em C, quem lê o banco abre todas as propostas. **Variável nova de ambiente** (fica fora do Git; valor de teste no CI e no `.env.example`). Trocar o segredo invalida os links. |
| 7 | Validade do link | Aceite **até a data de validade**. Depois, o link ainda **mostra** a proposta com o carimbo "Expirada" por mais **30 dias**; depois some. O dono pode **revogar** a qualquer hora ("Este link foi desativado") | Link morre na validade | Link vale para sempre | **A**. O cliente que volta no dia 20 e vê "Expirada, fale com a empresa" entende; página de erro genérica não explica. Token errado dá sempre o mesmo "Link não encontrado". |
| 8 | Aceite | **Nome (obrigatório), CPF/CNPJ (opcional), caixa "Li e aceito"**. O servidor grava data/hora, **IP e navegador** (a tela avisa isso, por causa da LGPD). Só uma vez; o segundo toque mostra "Já aceita em…" | Aceite com um toque, sem nome | Assinatura desenhada na tela | **A**, como o `F06` pede. É **comprovante de aceite, não assinatura digital** (ICP-Brasil). O texto da tela diz isso em palavras simples; o peso jurídico fica "a confirmar com advogado" (não afirmo nada). |
| 9 | O aceite aprova o serviço sozinho? | **Não.** O dono vê "Cliente aceitou a proposta 0007" na lista e no Início, com o botão **Aprovar serviço** (a foto de custos é tirada na hora, como na F5) | Aprova sozinho | – | **A**. Aprovar congela o preço e os custos; o dono pode querer conferir antes (o parâmetro pode ter mudado desde que emitiu). Um toque basta. |
| 10 | "Pedir ajuste" | O cliente escreve o que quer mudar (até 500 letras) e o nome. **Não muda a situação**; o dono recebe o aviso e responde emitindo a **versão 2**, que marca a 1 como "Substituída" | Abre um chat | – | **A**. Nada de chat dentro do app nesta fase. |
| 11 | Aviso ao dono | **Dentro do app** (Início e lista de propostas: "Aceita por João em 12/12 10:41", "Pediu ajuste", "Abriu a proposta"). **E-mail** com o texto pronto, mas só no modo local (cai no Mailpit); o real fica **desligado até você liberar** | Só e-mail | – | **A**. Respeita "nenhum envio real sem minha liberação". |
| 12 | Envio ao cliente | **Copiar link**, **WhatsApp** (`wa.me`: abre o WhatsApp **do dono** com a mensagem pronta; quem toca em enviar é ele) e **e-mail** (tela pronta, envio real desligado) | Só copiar | – | **A**, como o `F06` pede. O WhatsApp não usa API nem custa nada. |
| 13 | Bloqueio de emissão (T6.7) | **Bloqueia emitir** enquanto o serviço usar valor ainda de **exemplo**: Parâmetros e os equipamentos usados por aquele serviço. Rascunho e prévia continuam livres. A lista "Antes de emitir" tem atalhos para cada item (e para o que falta no serviço: cliente, propriedade, área, preço). **Preço abaixo do mínimo não bloqueia**: pede confirmação ("Este preço dá prejuízo. Emitir mesmo assim?") | Bloquear qualquer exemplo da empresa | Só avisar | **A**. B trava por EPI que o serviço nem usa. C deixa sair proposta com número inventado, o contrário do critério de aceite da F4. O preço baixo é decisão do dono (desconto). |
| 14 | Itens que aparecem | As **4 linhas da planilha**, cada uma com "Mostrar na proposta" (Sim/Não): **Mapeamento**, **Visita técnica**, **Monitoramento pós-aplicação**, **Produtos**. O texto de cada uma sai do serviço ("Incluso no valor" / "Não contratado"; produtos: "Fornecidos pela contratada e inclusos" / "Fornecidos pelo contratante"). A linha principal é **fixa**: aplicação aérea, **200 ha × R$ 120,00 = R$ 24.000,00**. Mais **prazo estimado** (dias de campo, do motor) e observações livres | Itens livres | – | **A**. Item livre pede preço por item, e o preço por item mostraria a divisão dos custos. As frases são montadas por uma função pura, testada contra as células C21 a C24 da planilha. |
| 15 | Modelo da empresa (T6.3) | Tela **Mais → Modelo da proposta** (titular/admin): **logo** (PNG ou JPG), **cor** (uma entre **6** já testadas em contraste), contato (telefone, e-mail), rodapé, validade padrão (7 dias), forma de pagamento padrão e **4 termos padrão** (os da planilha: Clima, Contratante fornece, Responsabilidade técnica, Relatório), **editáveis** e marcados "texto-modelo, revise" | Cor livre | Termos fixos | **A**. Cor livre pode dar texto branco ilegível (ADR-0012). Termos fixos viram problema quando o agrônomo da empresa quer outra frase. Os termos da planilha são **seus** (não invento regra da ANAC nem do MAPA). **WebP não sai no PDF**: o PDF aceita PNG e JPG; com logo WebP o PDF usa o nome da empresa em texto e a tela avisa. |
| 16 | Logo e dados da empresa na proposta emitida | **Cópia no ato da emissão** (nome, CNPJ, contato, cor e o arquivo do logo vão para o documento e para uma pasta da proposta) | A proposta segue o cadastro atual | – | **A**. O critério de aceite diz que mudar a empresa depois **não muda** o que foi emitido. |
| 17 | Nova versão | **"Nova versão"** copia as opções para um rascunho v+1. Ao **emitir**, a anterior vira **Substituída** e o link dela mostra o carimbo e "peça o link novo". Se a anterior já estava **aceita**, o comprovante do aceite **continua guardado** e o botão pede confirmação | Só uma proposta por serviço | – | **A**. O dono renegocia o preço depois do aceite; sem isso fica travado. |
| 18 | Preço e serviço | O preço vem **sempre do serviço** (Resumo), nunca digitado na proposta. O rascunho segue o serviço ao vivo; **emitir** recalcula no servidor com o motor (nunca confia no número do navegador). **Emitir** passa o serviço de "Rascunho" para "Orçado" (mesmo toque rápido da F5) e só é permitido até "Aprovado" | Preço editável na proposta | – | **A**. Duas fontes de preço é o erro clássico. Mudar o preço = voltar ao Resumo. |

Comportamentos que **não** são escolha (já decididos nos documentos): campo amarelo só onde a pessoa digita; "nenhum custo
interno visível"; texto no `pt-BR.json`; o motor é a única fonte de número (a proposta só **monta texto** e copia
`computeQuote`); sem sombra, cantos de 2 px na proposta (direção C); botão principal único por tela; nenhum e-mail real e
nada criado na nuvem.

## 2. Banco de dados (migração `f6_proposta` + RLS)

| Tabela | Colunas principais | Observações |
|---|---|---|
| `quote_settings` | `organization_id` (PK), `data jsonb` (contato, cor, rodapé, validade padrão, pagamento padrão, 4 termos), `schema_version` | Uma linha por empresa. Só titular/admin escrevem; membros leem. Validado por schema (padrão da F4). |
| `quotes` | `job_id` (FK composta com a empresa), `number`, `version`, `status` (`draft, issued, accepted, rejected, superseded`), `options jsonb` (itens visíveis, validade em dias, pagamento, observações), `snapshot jsonb` (**só depois de emitir**), `valid_until`, `issued_at/by`, `accepted_at`, `rejected_at` + `reject_reason`, `superseded_at`, `first_viewed_at`, `logo_path` (cópia), `engine_version` | `unique (organization_id, number, version)`. **Expirada não é coluna**: é "emitida e `valid_until` passou". Gatilho: depois de emitida, `snapshot`, `options`, `number`, `version`, `valid_until` e `logo_path` **não mudam**; só as transições permitidas. |
| `quote_counters` | `organization_id` (PK), `last_number` | Só a função `emit_quote` mexe. |
| `public_links` | `quote_id`, `token_hash` (único), `expires_at`, `revoked_at`, `created_by` | O token **não** fica aqui (decisão 6). Um link ativo por proposta. |
| `quote_acceptances` | `quote_id` (único), `name`, `tax_id`, `accepted_at`, `ip`, `user_agent` | **Só insere**, e só pela função de aceite. |
| `quote_events` | `quote_id`, `kind` (`issued, viewed, adjust_requested, accepted, rejected, revoked, superseded`), `actor_name` (cliente ou membro), `message`, `at`, `seen_at` | Alimenta "o que aconteceu" na lista e no Início. Todo membro lê. Só insere (e `seen_at`). |

Todas: `organization_id`, `created_at`, `updated_at` (`set_updated_at`), RLS com leitura `is_member`; escrita de rascunho por
`is_member`; **emitir, revogar e as 3 funções do cliente** só por função `SECURITY DEFINER` que confere tudo por dentro.
Funções: `emit_quote(...)` (membro; número, versão, supersede, link, evento, tudo em uma transação), `revoke_quote_link`,
`public_quote_view(hash)`, `public_quote_accept(hash, nome, doc, ip, ua)`, `public_quote_adjust(hash, nome, mensagem)`
(as 3 últimas **só `service_role`**). Sem `EXECUTE` para `public`/`anon`. Auditoria (`audit_log`) em emitir, revogar, aceitar e
excluir rascunho. Arquivo de desfazer em `supabase/rollback/`.

pgTAP: isolamento entre empresas em cada tabela; número sem buraco e por empresa (duas empresas, mesmo número 1); versão sobe;
emitida não muda; token errado, expirado, revogado e de proposta substituída devolvem "nada" (ou o carimbo certo); aceite uma
vez só (segunda chamada recusada); aceite depois da validade recusado; anônimo e logado **não** executam as funções do cliente;
o `snapshot` aceito pelo banco não tem chave de custo (verificação por lista de chaves permitidas).

## 3. Código (onde cada coisa fica)

| Onde | O quê |
|---|---|
| `src/domain/quotes/` | Schema **estrito** do documento do cliente; **montagem do documento** (função pura: serviço + empresa + opções → documento); frases ("Incluso no valor" etc.); situações e transições; validade e "expirada"; **`emitBlockers`** (o que falta + exemplos usados); texto do WhatsApp; testes. **Sem fórmula**: copia `computeQuote`. |
| `src/server/quotes/` | Leitura (propostas do serviço, uma proposta, modelo da empresa, o que o cliente vê pelo token); token (HMAC, hash). |
| `src/server/actions/quotes.ts` | `saveQuoteOptionsAction`, `emitQuoteAction`, `newQuoteVersionAction`, `revokeQuoteLinkAction`, `markQuoteRejectedAction`, `saveQuoteSettingsAction`, `uploadQuoteLogoAction`. Todas começam com `requireMember`/`requireRole` (o `permissions.test.ts` confere). |
| `src/app/p/[token]/` | **Fora do app logado**, sem casca: página pública, `accept`/`adjust` (ações públicas com limite de tentativas), `pdf/route.ts`. `noindex`, `Referrer-Policy: no-referrer`, `Cache-Control: no-store`; `robots.ts` bloqueia `/p/`. A rota entra na lista pública do `proxy.ts` (`lib/routes.ts`). |
| `src/app/(app)/servicos/[id]/propostas/` | Lista de versões; `[q]` editor + prévia + emitir + compartilhar; `pdf/route.ts` (logado). |
| `src/app/(app)/mais/proposta/` | Modelo da empresa (logo, cor, contato, termos). |
| `src/components/propostas/` | Documento na tela (o mesmo componente na prévia e no link público), editor de itens, painel "Antes de emitir", compartilhar, carimbo, formulário de aceite. |
| `src/pdf/` | O PDF A4 (componentes do react-pdf) + fontes `.ttf` (Atkinson Hyperlegible e Bricolage Grotesque, licença OFL, com o arquivo da licença) em `src/assets/fonts/`. |
| `src/server/mail/` | Modelo do e-mail "Você recebeu uma proposta" e o aviso ao dono; driver local → Mailpit; real desligado. |
| `messages/pt-BR.json` | Todo texto novo (catálogos `quotes.*`, `publicQuote.*`). |

Mudanças em telas da F5: no fim do **Resumo**, o botão principal passa a ser **"Fazer proposta"** (quando o serviço está em
Rascunho ou Orçado); "Marcar como orçado" continua em "Mais ações". "Propostas" entra na lista **Explorar** do Resumo e em
"Mais ações". Aceite pendente de aprovação aparece como faixa no serviço e como linha no Início.

## 4. Tarefas (um commit cada, nesta ordem)

| Ordem | Tarefa | Pronto quando |
|---|---|---|
| 1 | **T6.0** Prova de conceito do PDF (react-pdf + fontes + logo PNG/JPG, A4) | Um PDF de uma página abre; os números ficam alinhados nas colunas; **se a fonte não tiver algarismos de largura igual, ou o Node/Next recusar, paro e pergunto** (alternativa de fonte: Archivo, como o DESIGN §5). |
| 2 | **T6.1** Migração, RLS, gatilhos, funções, pgTAP, desfazer | `db:test` passa; desfazer testado (desce e sobe). |
| 3 | **T6.2** `domain/quotes`: documento, frases, transições, bloqueios | Frases iguais às células C21 a C24; total do exemplo = R$ 24.000,00; **nenhum número interno** do caso de ouro no documento; testes de propriedade (nenhuma entrada gera chave fora do schema). |
| 4 | **T6.3** Modelo da empresa (tela + salvar + logo) | Logo e cor aparecem na prévia; cor fora das 6 recusada; WebP avisa. |
| 5 | **T6.4** Propostas do serviço: lista, editor, prévia, "Antes de emitir", emitir, nova versão | Emitir com exemplo pendente é recusado com atalhos; mudar parâmetro depois **não muda** a proposta emitida; número sem buraco. |
| 6 | **T6.5** PDF A4 (rota logada e pública) | Texto do PDF igual ao documento (teste do texto); A4 sem corte nas capturas. |
| 7 | **T6.6** Página pública `/p/[token]`: ver, aceitar, pedir ajuste, estados (inválido, revogado, expirado, substituído, já aceita) | Funciona em 360 px sem rolar de lado; token errado = "Link não encontrado"; limite de tentativas. |
| 8 | **T6.7** Compartilhar (copiar, WhatsApp, e-mail pronto/desligado) + avisos ao dono (lista e Início) | O dono vê "Aceita por João…" e toca em **Aprovar serviço**. |
| 9 | **T6.8** Testes E2E e de segurança | Aceite pelo link em outro navegador sem login; expirado; revogado; proposta de outra empresa; **nenhum custo interno na página, no documento nem no texto do PDF**. |
| 10 | Capturas 360/768/1280, PDF de exemplo, autocrítica e correções | Em `docs/capturas/F6/`. |

Os T6.1 a T6.8 do `F06` ficam assim: T6.1 → minha 2; T6.2 → 3; T6.3 → 4; T6.4 → 1 e 6; T6.5 → 7; T6.6 → 8; T6.7 → 5; T6.8 → 9.

## 5. Plano de design (plugin `frontend-design`)

### 5.1 Assunto, público e trabalho principal
Quem lê: o **produtor ou gerente da fazenda**, de pé, no celular, muitas vezes sob sol, abrindo um link que chegou no
WhatsApp (ou o PDF, impresso, no escritório). Não conhece o AgroCusto; conhece a **nota de serviço** em papel. Trabalho principal:
**entender em 10 segundos quem vende, o que está incluso, quanto custa e até quando vale**, e aceitar sem criar conta.
Trabalho do dono (tela logada): montar e emitir em 1 minuto, sem medo de vazar custo.

### 5.2 Tokens (sem mudança no `DESIGN.md`)
| Papel | Token | Uso na F6 |
|---|---|---|
| Papel e texto | `paper`, `ink` | Fundo branco, texto; nada de cinza claro em número |
| Marca da **empresa** | uma de 6 cores do modelo (todas ≥ 4,5:1 com branco, testadas por script) | Filete do cabeçalho, botão **Aceitar**, linha do total. **Não** é o verde do AgroCusto |
| Você preenche | `input` / `input-soft` | **Só** os dois campos do aceite (único lugar onde o cliente digita) e os campos do editor do dono |
| Situação | `ok` (aceita), `alert` (expirada, revogada), `confirm` (substituída, a confirmar) | **Carimbo** com ícone + texto + data (nunca só cor) |
| Linhas | `line` 1 px | Divisores finos; **sem sombra, sem cartão**, cantos de 2 px |

Tipografia: **Bricolage Grotesque** só no nome da empresa e no total; **Atkinson Hyperlegible** no resto; números tabulares
(na tela) e alinhados à direita (no PDF). Corpo ≥ 16 px no celular; linhas ≤ 70 caracteres; sem caixa alta.

### 5.3 A ideia que segura a fase: a conta à vista, como na nota
O elemento marcante é **a linha da conta**, escrita como aritmética numa nota de balcão:
`200 ha  ×  R$ 120,00 por hectare  =  R$ 24.000,00`, com filete duplo em cima do total (como a soma de uma nota fiscal em
papel). O cliente enxerga **de onde vem o total** sem ver um centavo de custo. O resto fica quieto: logo pequeno, linhas finas,
frases curtas. O **carimbo** de situação (Aceita, Expirada…) é plano e contornado, com ícone, texto e data.

### 5.4 A proposta pública no celular (360 px)
```
┌──────────────────────────────────┐
│ [logo 40px] Empresa Exemplo      │  nome SEMPRE em texto (logo é só reforço)
│ Agro Drone Ltda                  │
│ CNPJ 00.000.000/0001-00          │
│ (00) 00000-0000 · contato@…      │
│ ════════════ filete na cor ══════│
│ Proposta 0007, versão 1          │
│ Emitida em 12/12/2026            │
│ ┌ ● Válida até 19/12/2026 ┐      │  carimbo: ícone + texto + data
│ Para                             │
│ Fazenda Exemplo                  │
│ Talhão 3 – Soja · fungicida      │
│ 200 ha · calda de 10 L/ha        │
│ Prazo estimado: 4 dias de campo  │
│ ──────────────────────────────── │
│ Aplicação aérea com drone        │
│ (equipe, equipamentos,           │
│ deslocamento e logística)        │
│ 200 ha × R$ 120,00 por hectare   │
│ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─  │
│ Mapeamento da área               │
│ ✓ Incluso no valor               │
│ Visita técnica prévia            │
│ – Não contratada                 │
│ Monitoramento pós-aplicação      │
│ – Não contratado                 │
│ Produtos (defensivos e adjuvantes│
│ ✓ Fornecidos pelo contratante    │
│ ════════════════════════════════ │
│ Valor total        R$ 24.000,00  │  Bricolage, maior número da página
│ ──────────────────────────────── │
│ Pagamento · Validade · Clima …   │  lista de definição, texto do dono
│ Termos (Clima, Contratante       │
│ fornece, Responsabilidade, …)    │
│ Rodapé da empresa                │
│                                  │
├──────────────────────────────────┤  ← barra fixa embaixo (alcance do polegar)
│ [ Aceitar proposta ]             │  única ação principal
│ Pedir ajuste     Baixar PDF      │  duas ações secundárias, em texto
└──────────────────────────────────┘
```
No computador (1280 px) o documento fica **centralizado em até 720 px**, com as três ações numa coluna fixa à direita; ao
imprimir (A4) as ações somem e a página fica igual ao PDF.

**Aceitar** abre uma folha por cima: título "Aceitar a proposta 0007 de R$ 24.000,00", **Nome completo** (amarelo, obrigatório),
**CPF ou CNPJ** (amarelo, opcional), caixa "Li e aceito esta proposta", aviso curto "Vamos guardar a data, a hora, seu IP e seu
navegador como comprovante. Isto não é assinatura digital." e o botão **Aceitar proposta**. Depois do aceite, o carimbo vira
"Aceita em 12/12/2026 às 10:41 por João da Silva", a barra fixa troca por "Baixar PDF" e a empresa recebe o aviso.

### 5.5 O editor do dono no computador (1280 px)
```
┌──────────────┬───────────────────────────────────────────────────────────────────────────┐
│ ▣ AgroCusto  │ Fazenda Exemplo · soja            R$ 120,00 por hectare       ✓ Salvo     │
│ Serviços ◀   ├───────────────────────────────────────────────────────────────────────────┤
│              │ Proposta 0007, versão 2   (Rascunho)                                       │
│              ├────────────────────────────────────┬──────────────────────────────────────┤
│              │ Antes de emitir                    │  PRÉVIA (o mesmo documento do cliente)│
│              │ ✓ Cliente e propriedade            │  ┌────────────────────────────────┐   │
│              │ ✓ Área e preço                     │  │ Empresa Exemplo …              │   │
│              │ ⚠ 3 valores de exemplo em uso  ›   │  │ 200 ha × R$ 120,00 = R$ 24.000 │   │
│              │ ─ Itens que aparecem ────────      │  │ …                              │   │
│              │ Mapeamento      [Sim][Não] mostrar │  └────────────────────────────────┘   │
│              │ Visita técnica  [Sim][Não]         │                                       │
│              │ Monitoramento   [Sim][Não]         │                                       │
│              │ Produtos        [Sim][Não]         │                                       │
│              │ ─ Condições ─────────────────      │                                       │
│              │ Validade (dias)  ┃▌ 7 ┃             │                                       │
│              │ Pagamento        ┃▌ …  ┃           │                                       │
│              │ Observações      ┃▌ …  ┃           │                                       │
│              │ Preço: R$ 120,00/ha (muda no Resumo)│                                       │
│              │ [ Emitir proposta ]  (desativado:  │                                       │
│              │   resolva os itens acima)          │                                       │
└──────────────┴────────────────────────────────────┴──────────────────────────────────────┘
```
No celular o editor vira **duas abas, Editar e Prévia**, e o botão **Emitir proposta** fica fixo embaixo. Depois de emitir, a
tela mostra **Compartilhar** (copiar link, WhatsApp, e-mail, baixar PDF), o histórico ("Emitida", "Aberta pelo cliente em…",
"Pediu ajuste: …") e **Revogar link** com confirmação.

### 5.6 Lista de propostas do serviço e Modelo da empresa
```
Propostas deste serviço                              [ Nova versão ]   (só quando há uma emitida)
──────────────────────────────────────────────────────────────────────
Proposta 0007, versão 2   ● Rascunho                             –
──────────────────────────────────────────────────────────────────────
Proposta 0007, versão 1   ✓ Aceita por João da Silva  R$ 24.000,00
12/12 10:41 · aberta pelo cliente 12/12 10:30        [ Aprovar serviço ]
──────────────────────────────────────────────────────────────────────
```
Modelo da empresa (`/mais/proposta`): à esquerda os campos (logo, **6 amostras de cor** com a nota de contraste, contato,
rodapé, validade, pagamento, 4 termos), à direita a **prévia do cabeçalho** com o logo e a cor escolhidos.

### 5.7 Estados que o desenho precisa cobrir
| Estado | O que a pessoa vê |
|---|---|
| Sem proposta ainda | "Nenhuma proposta deste serviço. Faça a primeira em 1 minuto." + **Fazer proposta** |
| Falta algo para emitir | Painel "Antes de emitir" com cada item e o atalho; botão desativado com o motivo escrito |
| Valor de exemplo em uso | "3 valores de exemplo entram no preço: Diesel, Hora de campo, T70P." + atalho; âmbar com ícone |
| Preço abaixo do mínimo | Pergunta: "Este preço dá prejuízo. Emitir mesmo assim?" (só o dono vê isto) |
| Carregando | Esqueleto do documento (nunca tela em branco) |
| Link inválido | "Link não encontrado. Confira o endereço ou peça um novo à empresa." (igual para token errado, apagado ou de outra empresa) |
| Link revogado | "Esta empresa desativou este link. Peça um novo." |
| Expirada | Documento com carimbo vermelho "Expirada em 19/12/2026"; **sem** botão Aceitar; "Pedir ajuste" continua |
| Substituída | Carimbo "Substituída por uma versão mais nova. Peça o link novo." |
| Já aceita | Carimbo verde com nome e data; só **Baixar PDF** |
| Sem internet no aceite | "Sem internet. O aceite só vale quando enviado. Tente de novo." (nada fica guardado em silêncio) |
| Erro | Texto que diz o que fazer + "Tentar de novo"; sem a palavra "erro" sozinha |
| Muita tentativa | "Muitas tentativas. Espere alguns minutos." |
| Logo ausente ou WebP | Cabeçalho só com o nome (sem buraco); no modelo da empresa, aviso para trocar por PNG/JPG |

### 5.8 Revisão do plano contra o visual genérico
O primeiro rascunho, antes de revisar, era a proposta de sempre: cabeçalho com banner da empresa, três cartões
arredondados (Cliente, Serviço, Valor) com sombra, **total gigante com degradê**, botão verde flutuante "Aceitar" e carimbo
girado com textura de borrão. Troquei:

| Rascunho (genérico) | Troca | Por quê |
|---|---|---|
| Três cartões com sombra | **Um documento só**, seções por filete fino, cantos de 2 px | É uma nota, não um painel. DESIGN §7 e §6: cartão só para objeto fechado |
| Total gigante com degradê | **A linha da conta** (`200 ha × R$ 120,00 = R$ 24.000,00`) com filete duplo | Mostra de onde vem o número; confiança vem da conta, não do tamanho |
| Carimbo girado, texturizado | **Carimbo plano, contornado, com ícone + texto + data** | Imprime bem, passa em contraste, não depende de cor |
| Botão flutuante redondo | **Barra fixa embaixo com um botão principal** e duas ações em texto | Polegar alcança; "um botão principal por tela" |
| Logo grande no topo | **Logo ≤ 40 px + nome da empresa sempre em texto** | O nome é o que o cliente reconhece; sem logo não fica buraco |
| Tabela com listras | **Linhas com filete** e valor à direita; no celular, **lista**, não tabela rolando de lado | 360 px sem rolagem lateral |
| Verde do AgroCusto em tudo | **Cor da empresa** só no filete, no total e no botão (6 testadas) | É o documento da empresa, não do app |

Gasto de ousadia: **um** elemento, a linha da conta; o resto reaproveita o vocabulário da F1 a F5 (campo amarelo com faixa
lateral, listas com divisor, âmbar para exemplo, ícone + texto em todo estado).

### 5.9 Acessibilidade, sol e papel
Alvos ≥ 44 px; campos ≥ 16 px; foco visível; folha de aceite com foco preso e Esc; erros ligados ao campo
(`aria-describedby`); `lang="pt-BR"`; carimbo e totais lidos por leitor de tela como texto, não imagem; contraste ≥ 4,5:1 nas 6
cores (script); sem movimento (nada anima, exceto a folha de aceite abrindo, que respeita "reduzir movimento"); CSS de
impressão em A4 (margens 15 mm, sem corte, sem barra de ações, sem fundo colorido sólido que gaste tinta).

## 6. Riscos e o que posso e não posso fazer sozinho
| Risco | Efeito | Plano |
|---|---|---|
| Fonte sem algarismos de largura igual (DESIGN §5 já prevê) | Colunas do PDF desalinhadas | Conferir na T6.0 e alinhar à direita; se não resolver, **paro e te pergunto** (Archivo) |
| Ferramenta para **ver** o PDF como imagem (capturas) | Sem ela só consigo testar o texto do PDF | Proponho uma ferramenta **só de desenvolvimento**, fora do app. **Peço seu ok antes de instalar** (ver §7) |
| Link encaminhado a outra pessoa | Quem tem o link consegue aceitar | Ficou dito na tela ("comprovante de aceite, não assinatura digital"); nome e CPF/CNPJ opcional; o dono vê quem aceitou e pode conversar com o cliente. Peso jurídico **a confirmar com advogado** |
| LGPD (IP e navegador do cliente) | Dado pessoal guardado | Aviso na tela do aceite; guardado só no comprovante; apagado com a empresa |
| Robôs e indexação do link | Proposta aparece em busca | `noindex`, `robots`, `no-referrer`, limite de tentativas, token de 256 bits |
| Segredo `QUOTE_LINK_SECRET` | Links param se trocar | Documentado no `RUNBOOK`; fora do Git |
| Exemplo saindo como real (F4) | Proposta com número inventado | Decisão 13 bloqueia a emissão |
| Teste "mandei uma proposta real e aceitei pelo celular" (critério final) | **Não consigo** sozinho: o link local só abre no computador | Dois caminhos, **os dois pedem seu ok**: (a) abrir o servidor na rede da sua casa e liberar a porta no firewall do Windows; (b) ambiente de teste na nuvem (Vercel/Supabase), que não crio sem você confirmar. **Não bloqueia a fase.** |
| E-mail real | Não envio | Tela pronta; Resend e domínio ficam para quando você liberar |

Também não faço sem você: instalar a biblioteca do PDF (peço no começo da T6.0, com a prova de que funciona), mexer em
Vercel/Supabase da nuvem, enviar e-mail ou WhatsApp reais.

## 7. O que preciso de você
1. As **18 decisões** da seção 1 (diga "pode seguir com as recomendações" ou quais mudam). As que mais mexem no seu uso:
   **3** (a palavra "Emitida" no lugar de "Enviada"), **9** (aceite **não** aprova o serviço sozinho), **13** (bloquear emissão
   com valor de exemplo) e **15** (cor da empresa só entre 6 testadas; logo WebP não sai no PDF).
2. O desenho da seção 5 (documento único com **linha da conta**, carimbo plano, barra de ação fixa, "Fazer proposta" como
   botão principal no fim do Resumo).
3. **Ok para instalar** `@react-pdf/renderer` (biblioteca do PDF, MIT) e a **variável nova** `QUOTE_LINK_SECRET` (só no seu
   computador; o valor de teste do CI vai no repositório).
4. **Ferramenta para ver o PDF como imagem** (só para as minhas capturas, não entra no app): prefere (a) uma biblioteca de
   desenvolvimento no projeto (`pdfjs-dist`), (b) um programa Python no seu computador (`pymupdf`, fora do projeto) ou (c)
   **nenhuma**: você abre o PDF de exemplo e me diz o que vê; eu confiro só o texto. Recomendo **(a)**.

Se aprovar, sigo a ordem da seção 4, um commit por tarefa, e mostro no fim a proposta no celular (360 px), o PDF em A4 e um
PDF de exemplo.
