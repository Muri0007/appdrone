# F1 – Plano e revisão de design (aguardando "ok")

Data: 10/12/2026. Plugin `frontend-design` 1.1.1 usado para o plano de design.

## 1. Decisões técnicas da F1 (alternativas + recomendação)
| # | Decisão | A | B | Recomendo |
|---|---|---|---|---|
| 1 | Versão | Next.js 16.5 (última estável) + React 19 | Next 15 (LTS anterior) | **A** |
| 2 | Tailwind | v4.3 (tokens em CSS `@theme`, padrão atual do shadcn) | v3 com `tailwind.config.js` | **A**. Os tokens ficam em `src/styles/tokens.css`, fonte única lida também pelo script de contraste. Diferença do texto da fase ("tailwind.config") → registrar em ADR-0013. |
| 3 | Galeria de componentes | Página `/dev/ui` (só em dev, 404 em produção) | Storybook | **A**. Zero dependência pesada; a mesma página serve para capturas. |
| 4 | Campo numérico | Componente próprio com parser pt-BR testado (~150 linhas) | `react-number-format` (~30 kB) | **A**. Regras de vírgula/ponto do critério de aceite ficam testadas em Vitest. |
| 5 | Toast | `sonner` (o que o shadcn usa) | Toast do Radix | **A** |
| 6 | Ícones | Lucide (ISC, linha) | Phosphor | **A** (já em `docs/MARCA.md`) |
| 7 | CSP | Nonce por requisição (`proxy.ts`) sem `unsafe-inline` em scripts | Cabeçalhos estáticos com `unsafe-inline` | **A**. Força renderização dinâmica nas rotas do app, o que já é o caso (dados por usuário). Página de venda (F13) fica estática com hashes. |
| 8 | Textos | `next-intl` já na F1 com catálogo `messages/pt-BR.json` | Constantes próprias e next-intl depois | **A**. Evita reescrever textos depois. |
| 9 | Contraste | Script Node próprio (fórmula WCAG) lendo `tokens.css` + lista de pares permitidos (ADR-0012) | Pacote externo | **A** |

## 2. Itens que dependem de você
- **Reiniciar o Windows**: o WSL2 foi instalado e o Docker Desktop precisa dele para o Supabase local (T1.3).
- **GitHub (T1.2)**: preciso de um repositório remoto. Opções: (a) você cria um repositório **privado** vazio e me passa a URL; (b) instalo o GitHub CLI (`gh`) e você faz login com `! gh auth login`. A proteção da branch `main` exige que o repositório seja seu.
- **Staging (T1.10)**: contas Vercel e Supabase (planos gratuitos). Sem elas, a F1 entrega tudo local e o deploy de staging fica como última tarefa. Nada pago é criado.

## 3. Ordem das tarefas (um commit cada)
T1.1 projeto → T1.7 formatação pt-BR (testes) → T1.4 tokens, fontes e contraste → T1.5 componentes → T1.9 `/dev/ui` →
T1.6 casca → T1.8 erros/headers/CSP → T1.3 Supabase local (após reinício) → T1.2 CI (após remoto) → T1.10 RUNBOOK + staging → T1.11 capturas e relatório.

## 4. Plano de design (plugin `frontend-design`)

### 4.1 Assunto, público e trabalho principal
Assunto: custo e preço de pulverização com drone. Público: piloto/dono no campo, ao sol, de luva, com pressa.
Trabalho principal da casca: **saber o preço por hectare do serviço aberto e se o que digitou foi salvo**, e chegar a Campo em 1 toque.

### 4.2 Paleta usada (tokens do DESIGN.md, sem mudança)
| Papel | Token | Uso na F1 |
|---|---|---|
| Superfície | `paper` #FFFFFF, `paper-2` #F6F9F7 | Fundo do app; faixa do topo e lateral em `paper-2` |
| Texto | `ink` #10231A | Todo texto corrido |
| Marca | `brand-900` #0F3D2A, `brand-700` #1F5C3A | Títulos, botão principal, item ativo da navegação, anel de foco |
| Você preenche | `input` #FFD400, `input-soft` #FFF6BF | **Só** campos editáveis |
| Funções | `drone`, `confirm`, `alert`, `ok` | Badges e estados, sempre com ícone + texto (ADR-0012) |

### 4.3 Tipografia
- Bricolage Grotesque 700: títulos e o **preço por hectare** (números tabulares). 500: subtítulos.
- Atkinson Hyperlegible 400/700: corpo, rótulos, campos (≥ 16 px; campos 18 px no celular).
- Escala: 13 · 16 · 18 · 22 · 28 · 40 · 56 px. Rótulos em frase normal, sem caixa alta, sem rótulo pequeno acima de título.
- Na T1.4 verifico `tnum` nas duas fontes; se faltar, paro e pergunto (alternativa Archivo).

### 4.4 Forma
Cantos 4 px (app) e 2 px (documentos). Sem sombras, sem gradientes. Contornos de 1 px `ink` a 15% para divisores; 2 px para campos e foco.
Foco: anel de 2 px branco + 2 px `brand-700` (funciona sobre branco, verde e amarelo). Toque ≥ 44 px (≥ 56 px no Campo, F7).

### 4.5 A assinatura visual: o campo amarelo
É onde a ousadia fica. Todo o resto é quieto.
```
 Diesel do veículo  (R$/L)
┌━━━━━━━━━━━━━━━━━━━━━━━━━━━━┐   ← contorno 2 px ink (#10231A)
┃ R$  6,40                ✎ ┃   ← fundo input-soft, faixa de 6 px input (#FFD400) à esquerda
└━━━━━━━━━━━━━━━━━━━━━━━━━━━━┘
 Preço pago no posto mais usado.  [⚠ exemplo]   ← ajuda curta; badge âmbar com texto ink

 Custo fixo por hora de campo
 R$ 47,00                         ← calculado: branco, sem contorno, número tabular
```
**Correção encontrada na revisão:** o amarelo #FFD400 como contorno sobre branco tem contraste 1,4:1, abaixo do mínimo de 3:1
exigido para bordas de componentes (WCAG 1.4.11). Por isso o contorno de 2 px é `ink` e o amarelo vira **fundo + faixa lateral**.
O campo continua lendo como "amarelo" e passa a ser visível ao sol. (Não muda tokens; só define onde cada token vai.)

### 4.6 Casca – celular (360 px)
```
┌────────────────────────────────────┐
│ Talhão 3 – Soja          ✓ Salvo   │ ← topo paper-2, 56 px
│ R$ 120,00 /ha                      │ ← Bricolage 28 px, tabular
├────────────────────────────────────┤
│                                    │
│  (conteúdo da tela, coluna única,  │
│   margem 16 px, texto à esquerda)  │
│                                    │
├────────────────────────────────────┤
│ ▔▔▔▔                               │ ← barra 3 px brand-700 no item ativo
│ Início Serviços Campo Clientes Mais│ ← 64 px, ícone 24 + rótulo 13 px bold
└────────────────────────────────────┘
```
Sem serviço aberto, o topo mostra o nome da empresa e "Abra um serviço para ver o preço por hectare".
Estados de salvamento: `✓ Salvo` (ok) · `↻ Salvando…` (ink) · `⊘ Sem internet – salvo no aparelho` (fundo confirm, texto ink).
Seletor de organização: em "Mais" no celular.

### 4.7 Casca – 768 px
Mesma barra inferior; conteúdo com largura máxima de 640 px, alinhado à esquerda com margem de 32 px.

### 4.8 Casca – desktop (1280 px)
```
┌──────────────┬─────────────────────────────────────────────────┐
│ ▣ AgroCusto  │ Talhão 3 – Soja    R$ 120,00 /ha      ✓ Salvo   │
│ Empresa ▾    ├─────────────────────────────────────────────────┤
│──────────────│                                                 │
│▌Início       │  conteúdo, largura máx. 880 px, à esquerda      │
│ Serviços     │                                                 │
│ Campo        │                                                 │
│ Clientes     │                                                 │
│ Mais         │                                                 │
│              │                                                 │
│ Conta        │                                                 │
└──────────────┴─────────────────────────────────────────────────┘
  lateral 240 px paper-2, item ativo: barra 4 px brand-700 + texto bold
```

### 4.9 `/dev/ui`
Uma página longa com seções em **lista com divisores** (não cartões): Cores e contraste · Tipografia · Botões · Campos (editável, calculado,
exemplo, erro, desabilitado) · Seleção e Sim/Não · Linhas de lista · Card (um serviço) · Diálogo, Toast, Abas, Dica · Carregando, Vazio, Erro ·
Dinheiro e porcentagem · Badges · Carimbos de status.

### 4.10 Estados vazio, erro e carregando
- Carregando: `Skeleton` em blocos com a forma do conteúdo, cor `brand-50`, sem brilho animado (respeita movimento reduzido).
- Vazio: frase do que fazer + um botão ("Cadastre seu primeiro drone").
- Erro: o que aconteceu + como resolver + "Tentar de novo"; sem pedir desculpas; ícone + borda `alert`.

### 4.11 Revisão contra o DESIGN.md e contra o visual genérico
| Primeira ideia | Problema | Mudança |
|---|---|---|
| Item ativo da navegação em "pílula" verde preenchida | Padrão de template; disputa atenção com o botão principal | Barra fina `brand-700` + rótulo em negrito |
| `/dev/ui` em grade de cartões | DESIGN §6: listas usam linhas, cartão só para objeto fechado | Seções em lista com divisores |
| Contorno amarelo no campo | Contraste 1,4:1 (falha) | Contorno `ink` + fundo e faixa amarelos |
| Preço/ha num bloco verde com rótulo pequeno em caixa alta acima | Clichê "número grande + rótulo" e caixa alta proibida | Número grande inline com a unidade "/ha" na mesma linha, sem rótulo extra |
| Sombra leve sob topo e barra inferior | DESIGN §6: sem sombras | Linha de 1 px `ink` 15% |
| Badge "drone" com texto azul sobre branco | 4,05:1 (falha) | Fundo `drone` a 12% + ícone `drone` + texto `ink` |
| Botões com seta "→" no texto | Clichê | Verbo direto ("Salvar parâmetros") |

### 4.12 Responsivo e acessibilidade
360: coluna única, barra inferior. 768: idem, largura máxima 640 px. ≥ 1024: lateral fixa.
Teclado: ordem natural, "Pular para o conteúdo", foco visível. `aria-live="polite"` no preço/ha e no estado de salvamento.
`prefers-reduced-motion`: sem transições. Capturas 360/768/1280 com autocrítica ao final (T1.11).
