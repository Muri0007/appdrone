# F2 – Plano e revisão de design (aprovado em 10/12/2026: "seguir com as recomendações")

Data: 10/12/2026. Branch `f2-autenticacao` (a `main` está protegida: a F2 entra por pull request com o CI verde).
Plugin `frontend-design` 1.1.1 usado para o plano de design (seção 5).

## 1. Decisões técnicas (alternativas + recomendação)

| # | Decisão | A | B | C | Recomendo |
|---|---|---|---|---|---|
| 1 | Telas de login | **Telas próprias** com `@supabase/ssr`, montadas com os componentes da F1 | Bloco pronto do Supabase UI Library (`shadcn add @supabase/password-based-auth-nextjs`) e depois restilizar | Serviço pronto (Clerk, Auth0) | **A**. O bloco B traz `card`, `input` e `label` padrão do shadcn (visual que o DESIGN.md proíbe), textos em inglês e só e-mail+senha; eu reescreveria quase tudo. C troca a stack (CLAUDE.md §3). Aproveito de B só o **fluxo** (rotas `confirm`, `update-password`). |
| 2 | Onde o login acontece | **No servidor** (server actions). Sessão em cookie `httpOnly` + `Secure` + `SameSite=Lax`; o navegador nunca vê o token | No navegador (padrão do Supabase); cookie legível por JavaScript | Misto | **A**. O CLAUDE.md §6 pede cookie `httpOnly`, e o padrão B não atende. Custo: o Supabase passa a ver o IP do servidor no limite por IP dele, então o **nosso** limite (decisão 4) roda antes, por IP do usuário + e-mail. Valido na T2.1 com teste que o `@supabase/ssr` aceita `httpOnly`; se não aceitar, **paro e te pergunto**. |
| 3 | Anti-robô | **Cloudflare Turnstile** (grátis, quase sempre invisível) | hCaptcha (grátis; no plano gratuito mostra mais desafios de imagem) | Sem captcha, só limite de tentativas | **A**. Desafio de imagem com luva e sol é ruim no campo. O Supabase aceita os dois nativamente. Local e CI usam as **chaves de teste** oficiais (sempre passam); a chave real (conta Cloudflare grátis) só no staging, com seu ok. Na Política de Privacidade vai entrar que usamos o Turnstile. |
| 4 | Limite de tentativas (login, recuperar senha, convite, exportar) | **Tabela no próprio Postgres** + função, chamada pelo servidor | Upstash Redis (serviço novo, grátis até certo uso) | Firewall da Vercel | **A**. Sem fornecedor novo; volume baixo. Janela deslizante por IP e por e-mail. Não é cálculo de negócio, então não fere o CLAUDE.md §9. |
| 5 | Empresa ativa | **Cookie `org` (`httpOnly`)**, conferido contra `memberships` a cada requisição; RLS é a última barreira | Empresa na URL (`/o/[id]/servicos`) | Claim no token (hook do Supabase) | **A**. Mantém as URLs do `docs/TELAS.md`. Acessar um registro de outra empresa dá 404 (teste E2E). B complica todos os links; C exige renovar o token a cada troca de empresa. |
| 6 | Chaves do Supabase | **Novas** (`sb_publishable_…` / `sb_secret_…`) | Antigas (`anon` / `service_role` em JWT) | – | **A**. O Supabase está migrando para elas e o banco local já gera as duas. Renomeio as variáveis no `.env.example` e no `.env.local`. |
| 7 | Testes de RLS | **pgTAP** (`supabase test db`) em `supabase/tests` | Vitest chamando a API com 2 usuários reais | Scripts SQL soltos | **A** para o isolamento tabela por tabela (rápido, roda no banco), com um teste que **falha se surgir tabela sem RLS**. B só nos E2E (T2.10). |
| 8 | CI com banco | **Segundo job "RLS e E2E"** (sobe o Supabase no runner, roda pgTAP e Playwright) e passa a ser check obrigatório junto com "CI" | Tudo dentro do job "CI" | Só local | **A**. O "CI" continua rápido (~2 min) e o banco roda em paralelo (~5 min). Eu adiciono o check novo na proteção da `main` com o `gh`. |
| 9 | Duração da sessão | **30 dias** logado no aparelho + **reautenticação** (senha ou código) para trocar e-mail/senha, exportar e excluir conta | 7 dias | Limites de sessão do Supabase (no Supabase na nuvem parecem ser de plano pago, **a confirmar**) | **A**. Quem está no campo não pode ser deslogado no meio do serviço; as ações perigosas pedem confirmação recente. Implementado por nós no `proxy.ts`. |
| 10 | Excluir conta (LGPD) | **Imediata**, após reautenticar e digitar o e-mail. Se for o único dono de uma empresa com outras pessoas, pede antes para passar a posse | Carência de 30 dias (pode desfazer) | – | **A** no MVP (1 usuário por empresa). O registro de auditoria fica, com o autor anonimizado. |
| 11 | Senha | **Mínimo 10 caracteres**, sem regra de "maiúscula+símbolo", bloqueio de ~1.000 senhas comuns (inclui pt-BR, ex.: `agro123456`) | Mínimo 8 + letras e números | Biblioteca de força de senha (`zxcvbn-ts`, ~800 kB) | **A**. Segue a recomendação atual do NIST (tamanho > regras de composição); lista leve, verificada no servidor. |

**Login com Google:** a tela e o fluxo ficam prontos, mas o botão só aparece quando existir a credencial OAuth do Google Cloud
(é grátis, mas é um recurso na nuvem: **só crio com seu ok**, na etapa de staging).

**E-mails:** local, todos caem no **Mailpit** (http://127.0.0.1:54324), que não envia nada de verdade. Isso cobre confirmação, link
mágico, recuperação de senha e convites. **Nenhum envio real** (Resend) sem sua liberação. Enquanto o envio estiver desligado,
a tela de convite mostra **"Copiar link do convite"** para você mandar pelo WhatsApp.

## 2. Banco de dados (migrações e RLS)
Todas as tabelas em `public` com RLS ligada; `anon` sem acesso a nada. Funções de apoio no schema `private` (não exposto na API),
`security definer`, `set search_path = ''`. Cada migração tem um arquivo de desfazer em `supabase/rollback/` (testado localmente).

| Tabela | Colunas principais | Quem lê / escreve (RLS) |
|---|---|---|
| `profiles` | `id` (= usuário), `full_name`, datas | Lê: a própria pessoa e quem é da mesma empresa. Escreve: só a própria. Criado por gatilho no cadastro. |
| `organizations` | `name`, `tax_id` (CNPJ/CPF, opcional), `state` (UF), `services` (pulverização/mapeamento), `logo_path`, `created_by` | Lê: membros. Altera: owner/admin. Cria: só pela função `create_organization()` (cria a empresa e o owner juntos). |
| `memberships` | `organization_id`, `user_id`, `role` (owner/admin/member) | Lê: membros da empresa. Altera: owner/admin. Regra no banco: a empresa nunca fica sem owner. |
| `invitations` | `organization_id`, `email`, `role`, `token_hash` (só o hash), `expires_at` (7 dias), `accepted_at`, `revoked_at`, `invited_by` | Lê/cria/cancela: owner/admin. Aceitar: função `accept_invitation(token)` (confere hash, validade, uso único e se o e-mail bate com o de quem está logado). |
| `audit_log` | `organization_id` (pode ser vazio), `actor_id`, `action`, `entity`, `entity_id`, `meta`, `ip`, `at` | Lê: owner/admin da empresa e a própria pessoa (eventos dela). **Ninguém altera nem apaga.** Grava: o servidor e gatilhos. |
| `legal_acceptances` | `user_id`, `document` (termos/privacidade), `version`, `accepted_at`, `ip` | Lê: a própria pessoa. Grava: o servidor no cadastro. |
| `rate_limits` | `key`, `window_start`, `count` | Ninguém pela API; só o servidor. |
| Storage `org-logos` (privado) | `org_id/logo.webp` · PNG/JPG/WebP até 2 MB (sem SVG, por segurança) | Lê: membros. Envia/troca: owner/admin. |

Eventos do `audit_log` (T2.8): login (gravado pelo servidor, já que todo login passa por ele: ADR-0016), saída, troca de senha e de e-mail,
convite criado/cancelado/aceito, mudança de papel, exportação de dados, exclusão de conta. "Emissão de documento" e "mudança de
plano" já ficam na lista de ações, mas só passam a ser gravados na F6/F8 e na F10.

## 3. Código (onde cada coisa fica)
- `src/server/supabase/`: cliente do servidor (cookies `httpOnly`), cliente admin (chave secreta; só servidor; importação bloqueada por regra de lint fora de `src/server`).
- `src/proxy.ts`: além da CSP, renova a sessão, aplica o limite de 30 dias e manda quem não está logado para `/entrar?next=…` (só aceita `next` relativo, para evitar redirecionamento para site falso).
- `src/server/auth/`: `requireUser()`, `requireMember(role)`, `requireRecentLogin()`; **toda** server action começa por uma delas (teste de lint/unidade cobre isso).
- `src/domain/auth.ts`: schemas Zod (e-mail, senha, onboarding, convite), usados no cliente e no servidor.
- `src/server/mail/`: envio de convites atrás de uma interface; motores `local` (Mailpit) e `desligado` (padrão fora do local). Resend só com sua liberação.
- `supabase/templates/`: e-mails do Supabase em pt-BR (confirmar conta, link mágico **com código de 6 dígitos**, recuperar senha, trocar e-mail).
- CSP (`src/lib/csp.ts`): incluir Turnstile (`challenges.cloudflare.com` em script/frame) e o Storage do Supabase em `img-src`, com teste.

Rotas novas: `(auth)`: `/entrar`, `/entrar/codigo`, `/criar-conta`, `/verifique-seu-email`, `/recuperar-senha`, `/nova-senha`,
`/auth/confirmar` e `/auth/retorno` (rotas técnicas), `/convite/[token]`. `(app)`: `/boas-vindas`, `/mais/conta`, `/mais/equipe`.
Públicas: `/termos` e `/privacidade` com **texto provisório** marcado "rascunho" (o texto final é da F12; a versão aceita fica gravada).

## 4. Tarefas (um commit cada, nesta ordem)
1. **T2.2 + T2.9** Migrações (tabelas, funções, RLS, Storage) + testes pgTAP de isolamento e de "toda tabela tem RLS" + seed com 2 empresas de teste.
2. **T2.1a** Clientes Supabase, cookie `httpOnly`, `proxy.ts` (sessão + proteção de rotas), chaves novas, helpers `require*`.
3. **T2.6** Limite de tentativas + Turnstile (chaves de teste) + CSP.
4. **T2.1b** Telas: entrar (senha, código/link mágico, Google oculto), criar conta (aceite de termos), verifique seu e-mail, recuperar e nova senha, link vencido. E-mails em pt-BR.
5. **T2.3** Onboarding em 3 passos + envio de logo com pré-visualização.
6. **T2.5** Casca ligada aos dados reais (empresa, seletor de empresa, "Conta") + teste de que toda server action checa permissão.
7. **T2.8** Auditoria (gatilhos + gravação no servidor).
8. **T2.4** Equipe e convites (tela, token, aceitar) com envio desligado.
9. **T2.7** Minha conta: dados, trocar senha/e-mail, sessões ativas, exportar meus dados (JSON), excluir conta.
10. **T2.10** E2E Playwright: cadastro → confirmação pelo Mailpit → onboarding → sair → entrar → recuperar senha; acesso a dado da outra empresa dá 404. Job "RLS e E2E" no CI.
11. Capturas 360/768/1280 de cada tela e do erro mais comum de cada formulário, autocrítica, correções, relatório de RLS, docs e CHANGELOG.

## 5. Plano de design (plugin `frontend-design`)

### 5.1 Assunto, público e trabalho principal
Público: dono/piloto de empresa de drone agrícola, muitas vezes no celular, às vezes no campo. É o **primeiro contato** com o produto
depois da página de venda. Trabalho principal: **entrar ou criar a conta sem travar**, e terminar o onboarding com a empresa criada
e a sensação de que "é um app sério, feito para mim".

### 5.2 Tokens usados (sem mudança no DESIGN.md)
| Papel | Token | Uso na F2 |
|---|---|---|
| Superfície | `paper`, `paper-2` | Fundo das telas; faixa lateral no desktop em `paper-2` |
| Texto e marca | `ink`, `brand-900`, `brand-700` | Títulos, botão principal, links, barra de progresso preenchida |
| Você preenche | `input`, `input-soft` | **Todos os campos** (e-mail, senha, nome da empresa, código), o mesmo campo amarelo da F1 |
| Funções | `alert` (erro), `ok` (requisito de senha atendido, convite aceito), `confirm` ("envio de e-mail desligado", "texto provisório") | Sempre com ícone + texto |

Tipografia, cantos (4 px), contornos (2 px nos campos), foco e alvos de toque ≥ 44 px: iguais à F1.

### 5.3 A ideia que segura a fase
**O cadastro já ensina a regra do amarelo.** A primeira coisa que a pessoa faz no produto é preencher campos amarelos. Quando
chegar na calculadora (F5), o "amarelo = você preenche" já é conhecido. Todo o resto das telas fica quieto: sem ilustração,
sem cartão, sem frase de marketing (isso é da página de venda, F13).

A segunda ideia: **a moldura do app já está lá.** No desktop, as telas de entrada usam a mesma faixa lateral de 240 px da casca
(só com o logotipo). Quem entra não "muda de site"; o conteúdo aparece no mesmo lugar onde vai trabalhar.

### 5.4 Entrar – celular (360 px)
```
┌────────────────────────────────────┐
│ ▣ AgroCusto                        │ ← logotipo 32 px, sem barra inferior
│                                    │
│ Entrar                             │ ← Bricolage 28 px
│                                    │
│ E-mail                             │
│ ┃▌maria@exemplo.com            ┃   │ ← campo amarelo (contorno ink 2 px)
│                                    │
│ Senha                  Esqueci     │ ← link "Esqueci a senha"
│ ┃▌••••••••••              👁   ┃   │ ← mostrar/ocultar senha (44 px)
│                                    │
│ ┌────────────────────────────────┐ │
│ │            Entrar              │ │ ← única ação principal (brand-700)
│ └────────────────────────────────┘ │
│                                    │
│ ────────────── ou ──────────────── │ ← "ou" em minúscula
│ [ Entrar com código por e-mail  ]  │ ← secundário (contorno)
│ [ G  Entrar com Google          ]  │ ← só quando houver credencial
│                                    │
│ Ainda não tem conta? Criar conta   │
└────────────────────────────────────┘
```
Erro mais comum: caixa no topo do formulário, borda `alert` + ícone, com foco movido para ela e `aria-live`:
"E-mail ou senha não conferem. Confira e tente de novo, ou entre com um código por e-mail." (não diz se o e-mail existe).
Carregando: botão vira "Entrando…" com o ícone girando (parado se o movimento reduzido estiver ligado) e fica desabilitado.
Muitas tentativas: "Muitas tentativas seguidas. Espere 5 minutos ou entre com um código por e-mail."

### 5.5 Código por e-mail (link mágico + código)
O e-mail traz **o link e um código de 6 dígitos**. No celular é comum o link abrir em outro navegador, então o código resolve.
```
│ Digite o código                    │
│ Mandamos um código de 6 dígitos    │
│ para maria@exemplo.com.            │
│                                    │
│ ┃▌ 4 8 2 0 1 7                 ┃   │ ← UM campo só (aceita colar e preenchimento automático do celular)
│ [          Entrar              ]   │
│ Não chegou? Mandar outro código    │ ← liberado após 60 s, com contagem
```
Evitei as 6 caixinhas separadas: atrapalham colar, leitor de tela e o preenchimento automático do celular.

### 5.6 Criar conta – celular
```
│ Criar conta                        │
│ E-mail                             │
│ ┃▌                             ┃   │
│ Senha                              │
│ ┃▌                         👁  ┃   │
│ ✓ Pelo menos 10 caracteres         │ ← lista que vai ficando ok (ícone + texto, cor ok)
│ ✗ Não pode ser uma senha comum     │ ← (texto ink, ícone ✗ ink; sem barra colorida de força)
│                                    │
│ ☐ Li e aceito os Termos de uso e   │ ← caixa de 24 px dentro de alvo de 44 px; links abrem em nova aba
│   a Política de privacidade        │
│ [        Criar conta           ]   │
│ ── ou ──                           │
│ [ G  Criar com Google          ]   │
│ Já tem conta? Entrar               │
```
Depois de criar: tela **"Confira seu e-mail"** com o endereço, "Abrir o e-mail" (no celular) e "Mandar de novo".
Se o e-mail **já tinha conta**, a tela é a mesma (para não revelar quem é cliente) e diz: "Se você já tem conta com este e-mail,
use Entrar ou Esqueci a senha."
Senha fraca: a linha que falta aparece com ícone de alerta e o botão explica: "Falta: pelo menos 10 caracteres."

### 5.7 Recuperar e nova senha; link vencido
Recuperar: só o campo e-mail + "Mandar link"; resposta sempre igual ("Se existir conta com este e-mail, o link chega em
alguns minutos"). Nova senha: campo senha + lista de requisitos + "Salvar nova senha" → entra direto no app.
**Link vencido ou já usado** (vale para confirmação, código, recuperação e convite):
```
│ Este link venceu                   │
│ Links valem por 1 hora e só        │
│ funcionam uma vez.                 │
│ E-mail                             │
│ ┃▌maria@exemplo.com            ┃   │ ← já preenchido quando dá
│ [      Mandar outro link       ]   │
```

### 5.8 Onboarding em 3 passos (`/boas-vindas`) – celular
É uma sequência de verdade, então ganha progresso. A barra usa o vocabulário do DESIGN.md §4 (d):
**feito = preenchido, a fazer = só contorno**, o mesmo de previsto × realizado.
```
┌────────────────────────────────────┐
│ ▣ AgroCusto                 Sair   │
│ ████████ ┌──────┐ ┌──────┐         │ ← 3 segmentos de 6 px: feito preenchido brand-700, a fazer contorno
│ Passo 1 de 3: sua empresa          │
│                                    │
│ Nome da empresa                    │
│ ┃▌                             ┃   │
│ CNPJ ou CPF (opcional)             │
│ ┃▌                             ┃   │ ← máscara aplicada ao sair do campo; valida dígitos
│ Logotipo (opcional)                │
│ ┌──────┐ Aparece na proposta e     │
│ │ logo │ no relatório do cliente.  │ ← quadro 72 px com contorno ink
│ └──────┘ [ Escolher imagem ]       │ ← no celular abre câmera/galeria
│                                    │
│ [          Continuar           ]   │
└────────────────────────────────────┘
```
Pré-visualização do logo: em vez de só a imagem solta, mostro **como vai sair no cabeçalho da proposta** (logo + nome da
empresa, no estilo "nota de serviço", 2 px de canto). É onde ela vai aparecer de verdade.

Passo 2 de 3: **onde você trabalha**: UF principal (lista com as 27 UFs; seleção nativa no celular).
Passo 3 de 3: **o que você faz**: duas linhas grandes de marcar (56 px): "Pulverização" e "Mapeamento e monitoramento" (pelo menos uma)
→ botão "Criar empresa". Voltar: link "Voltar" no topo de cada passo; nada se perde ao voltar.
Erro mais comum: "Digite o nome da empresa. Pode ser o nome fantasia." / CNPJ inválido: "Este CNPJ não confere. Confira os números ou deixe em branco."

### 5.9 Desktop (1280 px) – telas de entrada e onboarding
```
┌──────────────┬───────────────────────────────────────────────────────────┐
│ ▣ AgroCusto  │                                                           │
│              │  Passo 2 de 3: onde você trabalha                         │
│──────────────│  ████████ ████████ ┌──────┐                               │
│ ✓ Sua empresa│                                                           │
│ ▌Onde você   │  Estado principal                                         │
│  trabalha    │  ┃▌ Mato Grosso                    ▾ ┃                    │
│ ○ O que você │                                                           │
│  faz         │  [ Continuar ]   Voltar                                   │
│              │                                                           │
│              │  ← coluna do formulário: 440 px, alinhada à esquerda       │
│              │    na mesma margem do conteúdo do app (32 px)             │
└──────────────┴───────────────────────────────────────────────────────────┘
  lateral 240 px paper-2 (a mesma da casca). No onboarding ela lista os 3 passos
  (feito ✓, atual com a barra brand-700, a fazer ○). Em Entrar/Criar conta, só o logotipo.
```
O formulário **não** fica centralizado num cartão: fica alinhado à esquerda, onde o conteúdo do app vai aparecer.
768 px: igual ao celular, com coluna de 440 px e margem de 32 px.

### 5.10 Aceitar convite (`/convite/[token]`)
```
│ Convite para a equipe              │
│ João Silva chamou você para a      │
│ equipe da Pulveriza MT como        │
│ membro.                            │
│ Vale até 17/12/2026.               │
│ [      Entrar na equipe        ]   │ ← se já está logado com o e-mail certo
│ Criar conta                        │ ← se não está logado (o e-mail do convite já vem preenchido)
│ Já tenho conta                     │
```
Estados: vencido ("Peça um convite novo para quem te chamou"), cancelado, já usado, logado com **outro** e-mail
("Este convite é para jo***@gmail.com. Saia e entre com esse e-mail.").

### 5.11 Equipe e convites (`/mais/equipe`) – dentro da casca
```
│ Equipe                             │
│ [ ⓘ Envio de e-mail desligado.  ]  │ ← faixa confirm (âmbar) com texto ink, enquanto você não liberar
│ [   Copie o link e mande pelo   ]  │
│ [   WhatsApp.                   ]  │
│ [       Convidar pessoa         ]  │ ← ação principal
│ Pessoas                            │
│ Maria Souza          Titular       │ ← linhas com divisor, papel como texto (não pílula colorida)
│ maria@exemplo.com                  │
│ ────────────────────────────────── │
│ Convites pendentes                 │
│ joao@exemplo.com     Membro        │
│ Vence em 17/12/2026                │
│ [Copiar link]  [Cancelar convite]  │
```
Vazio: "Só você por enquanto. Convide quem trabalha com você." No MVP o plano tem 1 usuário (ADR-0009), então o botão
"Convidar pessoa" mostra essa limitação quando o plano não permitir (texto, não bloqueio silencioso).

### 5.12 Minha conta (`/mais/conta`) – seções em lista com divisores
Seus dados (nome, e-mail com "Trocar e-mail") · Senha ("Trocar senha") · Aparelhos conectados (navegador, sistema, última
atividade, "Sair deste aparelho"; "Sair de todos os outros") · Seus dados na AgroCusto ("Baixar meus dados", arquivo JSON) ·
**Excluir conta** por último, separada por contorno `alert`, com explicação do que acontece e confirmação digitando o e-mail.
Ações sensíveis pedem a senha (ou código) se o último login tiver mais de 10 minutos.

### 5.13 Revisão contra o DESIGN.md e contra o visual genérico
| Primeira ideia | Problema | Mudança |
|---|---|---|
| Cartão branco centralizado com sombra sobre fundo cinza | O "login de template"; DESIGN §6 proíbe sombra e cartão para formulário | Formulário direto no papel, alinhado à esquerda, dentro da moldura do app |
| Desktop dividido ao meio com foto de drone e frase de efeito | Marketing fora da página de venda; a direção B (talhão) é **só** da F13 | Faixa lateral da casca, sem imagem |
| Título "Bem-vindo de volta!" + subtítulo | Frase vazia | "Entrar", "Criar conta" |
| Separador "OU" em caixa alta | Caixa alta é proibida em rótulos | "ou" em minúscula |
| Passos com bolinhas numeradas 1–2–3 ligadas por linha | Clichê de assistente | Barra em 3 segmentos com o vocabulário contorno = a fazer / preenchido = feito, + "Passo 2 de 3: …" |
| Medidor de força de senha vermelho → amarelo → verde | Amarelo é só para campo editável; cor sozinha não informa | Lista de requisitos com ícone + texto |
| Erros em toast | Some antes da pessoa ler; longe do campo | Erro no campo + resumo no topo com foco e `aria-live`; toast só para sucesso ("Convite cancelado") |
| Área tracejada "arraste o arquivo aqui" | Não existe arrastar no celular | Botão "Escolher imagem" + prévia no cabeçalho da proposta |
| Código em 6 caixinhas | Quebra colar e preenchimento automático | Um campo com números espaçados |
| Papel da pessoa em pílula colorida | Cor como enfeite | Texto simples e neutro: "Titular", "Admin", "Membro" |

### 5.14 Acessibilidade e responsivo
Rótulo visível em todo campo, `autocomplete` correto (`email`, `current-password`, `new-password`, `one-time-code`,
`organization`), `inputmode="numeric"` no código e no CNPJ/CPF, teclado com ordem natural, foco visível, erros ligados ao
campo (`aria-describedby`), resumo de erro com `aria-live`. 360: coluna única. 768: coluna de 440 px. ≥ 1024: faixa lateral.
Capturas 360/768/1280 de cada tela e do erro mais comum de cada formulário no fim da fase, com autocrítica.

## 6. Riscos
| Risco | Efeito | O que faço |
|---|---|---|
| Login pelo servidor esconde o IP do usuário do Supabase | O limite por IP do Supabase trataria todos como um só | Nosso limite (decisão 4) por IP real + e-mail roda antes; no staging ajusto os limites do Supabase (com seu ok) |
| `@supabase/ssr` não aceitar cookie `httpOnly` | Decisão 2 inviável | Teste na T2.1a; se falhar, **paro e pergunto** |
| E-mail do Supabase na nuvem é muito limitado sem SMTP próprio | No staging, confirmação de conta não chega para gente real | Staging só depois da sua liberação do Resend; local usa o Mailpit |
| Captcha do Supabase vale para tudo | Atrapalha testes e deploys de prévia | Chaves de teste no local/CI; chave real só no staging/produção |
| Google exige credencial e tela de consentimento | Botão sem funcionar | Fica oculto até existir a credencial (sua decisão) |
| Excluir conta x auditoria e empresas com outras pessoas | Perder histórico ou deixar empresa sem dono | Auditoria anonimizada; exige passar a posse antes |
| Links com `next=` | Redirecionamento para site falso | Só caminhos relativos do próprio app (teste) |
| Textos de Termos e Privacidade não existem | Aceite sem conteúdo real | Texto provisório marcado "rascunho" com versão `0-rascunho`; texto final na F12 |

## 7. O que preciso de você
1. Escolha nas decisões 1 a 11 (ou "seguir com as recomendações").
2. **"Ok" no plano de design** (seção 5) antes de eu montar qualquer tela.
3. Mais tarde, no staging (não agora): conta Cloudflare (Turnstile), credencial Google OAuth, liberação do Resend.
