# CLAUDE.md – Regras permanentes do projeto "DroneCusto" (nome provisório)

> Coloque este arquivo na RAIZ do repositório. O Claude Code lê este arquivo em toda sessão.
> Ele vale para todas as fases. Em caso de conflito entre este arquivo e um prompt de fase, PARE e pergunte.

## 0. Ordem de leitura e de execução (siga SEMPRE)

### 0.1 Ordem de leitura no início de cada sessão
Leia nesta ordem. Se um arquivo não existir ainda, pare e me avise.
1. **`CLAUDE.md`** (este arquivo): regras permanentes.
2. **`docs/DOMINIO.md`**: como o cálculo e o negócio funcionam.
3. **`docs/DESIGN.md`**: identidade visual, cores, fontes, telas e a regra de revisão com o plugin de frontend.
   **Obrigatório antes de criar ou alterar qualquer tela.**
4. **O arquivo da fase atual** em `docs/fases/` (ex.: `F05-servicos-etapas.md`) e o resumo das fases já concluídas.
5. **`reference/`** só quando a tarefa precisar (fórmulas, JSON do modelo, interpretador, protótipo).
   O protótipo vale para **comportamento**; o **visual dele não vale** (vale o `docs/DESIGN.md`).

**Quem manda quando há conflito:** `CLAUDE.md` > (`DOMINIO.md` para cálculo / `DESIGN.md` para visual) > arquivo da fase > `reference/`.
Se dois documentos se contradizem, **pare e me pergunte**; não escolha sozinho.

### 0.2 Ordem de execução das fases
Faça uma fase por vez, nesta ordem. "Tela" indica fase que cria ou altera interface e, por isso, **exige a revisão de design do item 7.2**.

| Ordem | Arquivo | Tela? | Depende de |
|---|---|---|---|
| 1 | `F00-descoberta.md` | não | (nada) |
| 2 | `F01-fundacao.md` | **sim** (tokens e casca do app) | F0 |
| 3 | `F02-autenticacao-multiempresa.md` | **sim** (login, cadastro, onboarding) | F1 |
| 4 | `F03-motor-de-calculo.md` | não | F1 |
| 5 | `F04-cadastros.md` | **sim** | F2, F3 |
| 6 | `F05-servicos-etapas.md` | **sim** | F3, F4 |
| 7 | `F06-proposta-cliente.md` e `F07-modo-campo.md` (podem andar em paralelo) | **sim** | F5 |
| 8 | `F08-fechamento-relatorios.md` | **sim** | F5, F7 |
| 9 | `F09-painel-exportacoes.md` | **sim** | F8 |
| 10 | `F10-planos-cobranca.md` | **sim** (planos, trial, cobrança) | F2 |
| 11 | `F13-site-de-venda.md` | **sim** (página de venda) | F3 (motor) e F10 (planos) |
| 12 | `F11-qualidade-seguranca.md` | revisa todas | todas as anteriores |
| 13 | `F12-lancamento.md` | revisa conteúdo | F11 e F13 |

O número **F13** vem depois de F10 e antes de F11 porque a página de venda precisa do motor e dos planos prontos, e a fase de qualidade
deve testar tudo, inclusive ela. O **primeiro marco vendável (MVP)** é F0 a F8, mais o essencial de F10 e F11.
O `DESIGN.md` já está aprovado: a F0 só confirma nome e logotipo provisórios e a F1 transforma o documento em tokens e componentes.

### 0.3 Rotina de cada fase (passo a passo)
1. `/clear` e leitura na ordem do item 0.1.
2. **Modo de planejamento**: me mostre o plano (arquivos, tabelas, telas, testes, riscos) com alternativas e **espere minha escolha**.
3. Se a fase é de tela: **revisão de design com o plugin de frontend** (item 7.2) **antes** de escrever código de interface.
4. Execute tarefa por tarefa, com commit por tarefa e testes verdes.
5. Confira a definição de pronto (seção 8) e o checklist "Pronto quando" da fase.
6. Resuma em 5 linhas o que ficou pronto e como eu testo. **Só avance para a próxima fase com meu "ok".**

## 1. O que é o produto
SaaS web (mobile-first, PWA) para **prestadores de serviço agrícola com drone** (pulverização e mapeamento) calcularem
custo real, preço por hectare/hora de voo, orçamento, acompanharem o serviço no campo (diário, dados do app do drone)
e fecharem o serviço com previsto × realizado e relatório final para agrônomo e dono da fazenda.
Origem: uma planilha Excel de 14 abas e um protótipo HTML (pasta `reference/`). **O comportamento de cálculo da planilha é a
especificação.** O produto será vendido por assinatura; qualidade, segurança e confiança nos números são o diferencial.

## 2. Como trabalhar comigo (ordem de prioridade)
1. **Pergunte antes de implementar.** Sempre que eu pedir para criar ou programar algo: apresente 2–3 alternativas
   (linguagem, estrutura, biblioteca, estilo, tecnologia) com prós/contras e a sua recomendação, e **espere minha escolha**
   antes de escrever código. Isso vale para cada fase e para cada decisão relevante.
2. **Se surgir problema ou dúvida durante a execução, NÃO resolva sozinho.** Pare, explique o problema em linguagem simples,
   proponha opções e pergunte. Não "contorne" com gambiarra, não troque de biblioteca, não altere o escopo e não apague
   testes para fazê-los passar sem minha aprovação.
3. Use **modo de planejamento** no início de cada fase: entregue o plano (arquivos, tabelas, telas, testes) e só execute após meu "ok".
4. Trabalhe em **tarefas pequenas**, uma por vez, com commit por tarefa. Mensagens de commit no padrão Conventional Commits em português
   ou inglês (escolha uma e mantenha).
5. Ao terminar cada tarefa: rode lint, typecheck e testes; mostre o resultado; diga em 3–5 linhas o que mudou e como eu testo.
6. Nunca invente dado técnico (especificação de drone, alíquota de imposto, regra da ANAC/MAPA). Se não tiver certeza, marque como
   "a confirmar", cite a fonte consultada e deixe o valor **editável pelo usuário**.

## 3. Stack decidida (não trocar sem perguntar)
- **Next.js (App Router) + TypeScript `strict`**, React Server Components onde fizer sentido.
- **Supabase**: Postgres, Auth, Storage, Row Level Security (RLS), Edge Functions só se necessário.
- UI: Tailwind CSS + shadcn/ui (Radix), **personalizados com os tokens do `docs/DESIGN.md`** (nunca deixar o visual padrão do shadcn). Fontes com `next/font`. Formulários: React Hook Form + **Zod** (mesmo schema no cliente e no servidor).
- Estado de servidor: TanStack Query. Offline: Dexie (IndexedDB) + service worker (Serwist) para o modo campo.
- Testes: **Vitest** (unidade/propriedades), **Playwright** (E2E), testes de RLS com pgTAP ou scripts SQL.
- PDF: `@react-pdf/renderer` (pergunte antes se houver motivo para Chromium headless).
- E-mail transacional: Resend. Pagamentos: ver fase de cobrança (começar com Stripe, provedor atrás de uma interface).
- Observabilidade: Sentry (erros) + logs estruturados. Analytics de produto: PostHog (com consentimento).
- Gerenciador de pacotes: pnpm. Node LTS. CI: GitHub Actions (lint, typecheck, test, build, E2E).

## 4. Arquitetura obrigatória
```
src/
  engine/            # motor de cálculo PURO (sem React, sem Supabase, sem Date.now/random). 100% testado.
  domain/            # tipos e schemas Zod do domínio (Job, Equipment, Settings, ...)
  server/            # acesso a dados, serviços, regras de negócio, billing, PDF
  app/               # rotas Next.js (grupos: (marketing), (auth), (app))
  components/        # UI reutilizável
  lib/               # utilitários (formatação pt-BR, datas, dinheiro)
supabase/
  migrations/        # SQL versionado. Nada de alterar banco "na mão".
  tests/             # testes de RLS
reference/           # Excel, JSON do modelo, protótipo (SOMENTE LEITURA)
docs/                # ARCHITECTURE.md, DECISIONS (ADRs), DOMINIO.md, DESIGN.md, RUNBOOK.md, fases/
```
Regras: `engine` não importa nada de fora dele. Telas nunca calculam custo: chamam o motor.
Toda regra de negócio nova nasce com teste.

## 5. Regras do motor de cálculo (críticas)
- A **fonte da verdade é a planilha** (`reference/`). O motor TypeScript deve reproduzir os valores com tolerância relativa 1e-9
  (ou 1e-6 em somas grandes) nos casos de ouro (golden tests). Qualquer divergência é bug do motor, não da planilha,
  **a menos que eu aprove a correção** (registrar em ADR).
- Funções puras e tipadas: `calcularServico(entrada: ServicoInput, config: ConfigEmpresa, equipamentos: Equipamentos): ServicoResultado`.
- Arredondar **só na apresentação** (nunca no meio do cálculo). Dinheiro exibido em BRL com 2 casas; internamente `number` com
  garantia de testes; persistir entradas como `numeric(14,4)`; persistir **snapshot do resultado** em orçamentos e relatórios emitidos.
- Os testes de integridade da planilha viram testes automáticos: soma por categoria = custo direto; motor de cenários reproduz o custo direto
  do serviço atual (diferença = 0); previsto = realizado quando nada foi lançado.
- Versionar o motor (`ENGINE_VERSION`). Documentos emitidos guardam a versão usada.
- Divisões por zero, listas vazias e entradas em branco têm comportamento definido e testado (a planilha usa `IFERROR`/`MAX(0.05, …)`).

## 6. Multi-tenant, segurança e privacidade
- **Toda tabela de negócio tem `organization_id`** e RLS ativa. Nenhuma query de dado de cliente sem RLS. Service role só no servidor.
- Papéis desde o início: `owner`, `admin`, `member` (modelado para equipe futura; no MVP 1 usuário por empresa).
- Validar **toda** entrada no servidor com Zod. Rate limit em login, reset de senha, convites e endpoints públicos.
- Links públicos (proposta/relatório) usam token aleatório longo, expirável e revogável; nunca expor custos internos neles.
- Segredos só em variáveis de ambiente; nunca no repositório. Cabeçalhos de segurança + CSP. Cookies httpOnly/secure/sameSite.
- LGPD: consentimento no cadastro, política de privacidade, exportar e excluir os próprios dados, log de auditoria de ações sensíveis.
- Auditar dependências (`pnpm audit`, Dependabot). Sem `dangerouslySetInnerHTML` sem sanitização.

## 7. Produto e UX

### 7.1 Regras gerais de produto e interface
- **Idioma da interface: português do Brasil.** Código, nomes de tabelas e commits em inglês ou português – escolher uma vez (ADR) e manter.
  Estruture textos para futura internacionalização (next-intl), sem textos soltos no JSX.
- Formatos: moeda `R$ 1.234,56`; decimal com vírgula; datas `dd/mm/aaaa`; fuso `America/Sao_Paulo`.
- **Mobile-first**: o usuário está no campo, com sol e internet ruim. Alvos de toque ≥ 44 px, fonte de campos ≥ 16 px, contraste AA,
  estados de carregando/vazio/erro em toda tela, e feedback de salvamento (salvo / salvando / offline).
- **Identidade visual, cores, fontes e telas: a fonte única é `docs/DESIGN.md`** (base verde e branco; amarelo = campo que o usuário preenche; azul-petróleo = dado do app do drone; âmbar = a confirmar; vermelho = alerta). Não invente cores nem estilos fora dele; para mudar um token, peça minha aprovação e registre em ADR.
  ok = verde. Manter esse vocabulário visual.
- Acessibilidade: navegação por teclado, rótulos em todos os campos, `aria-live` para resultados que mudam.
- Textos de ajuda curtos em cada campo (herdar as notas da coluna D da planilha). Valores de exemplo devem ser claramente **exemplos**.

### 7.2 Revisão de design com o plugin de frontend (obrigatória em fase de tela)
Vale para F1, F2, F4, F5, F6, F7, F8, F9, F10 e F13, e para qualquer tela nova fora delas.
1. **Antes de codar:** rode o plugin `frontend-design`. Entregue o plano de design da fase: tokens usados, layout (com esboço em texto),
   estados vazio, erro e carregando, e o que muda para 360 px e 1280 px.
2. **Revise o plano contra `docs/DESIGN.md`** e contra o visual genérico de sistema (cartões iguais, sombras, gradientes, rótulos em caixa alta). Diga o que mudou e por quê.
3. **Me mostre e espere meu "ok"** antes de montar a tela.
4. **Depois de montar:** capturas em 360, 768 e 1280 px; crítica própria (contraste, tamanho de toque, hierarquia, alinhamento, texto cortado); corrija e me mostre as capturas finais.
5. Se o plugin não estiver instalado ou falhar, **pare e me avise**. Não improvise outro caminho.
6. Mudança em token do `DESIGN.md`: só com minha aprovação e ADR.

## 8. Qualidade (definição de pronto de QUALQUER tarefa)
- [ ] Typecheck, lint e testes passam; cobertura do `engine` ≥ 95% de linhas/ramos.
- [ ] Sem `any` novo, sem `// @ts-ignore`, sem TODO sem issue.
- [ ] Migração SQL reversível/documentada; RLS testada (usuário A não vê dados do B).
- [ ] Tela nova: estados vazio/erro/carregando, responsiva em 360 px, teclado ok, **revisão de design do item 7.2 feita (capturas 360/768/1280 mostradas)** e contraste conferido por script.
- [ ] Documentação atualizada (`docs/`), e CHANGELOG com a entrada da tarefa.
- [ ] Eu consegui testar manualmente seguindo o passo a passo que você escreveu.

## 9. O que NÃO fazer
- Não editar nada em `reference/`.
- Não copiar o protótipo HTML como está: ele é referência de **comportamento**, não de arquitetura nem de visual (o visual é o do `docs/DESIGN.md`).
- Não colocar cálculo no banco (triggers/funções) – o motor TypeScript é único.
- Não integrar pagamento real, enviar e-mail real ou criar recursos pagos na nuvem sem minha confirmação explícita.
- Não adicionar dependência pesada sem justificar tamanho e alternativa.
