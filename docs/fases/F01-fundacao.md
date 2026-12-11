# F1 – Fundação do projeto

> Cole este arquivo no Claude Code. Antes: `/clear`, e diga "leia CLAUDE.md, docs/DOMINIO.md, docs/DESIGN.md e as fases anteriores concluídas". Comece em **modo de planejamento**, apresente alternativas e **aguarde minha escolha** antes de implementar. Se surgir problema, pare e pergunte.

## Objetivo
Repositório profissional, rodando local e em staging, com CI, design system e a "casca" do aplicativo (navegação mobile-first), sem regras de negócio ainda.

## Tarefas
- **T1.1** Criar projeto Next.js (App Router, TS strict, pnpm), ESLint + Prettier + `tsc --noEmit`, Husky/lint-staged, EditorConfig, `.env.example`.
- **T1.2** CI no GitHub Actions: instalar, lint, typecheck, test, build; cache; falha bloqueia merge. Proteção da branch `main`.
- **T1.3** Supabase local (CLI): `supabase init`, migrations vazias, seed, scripts `pnpm db:reset`, `pnpm db:types` (gerar tipos TS).
- **T1.4** Tailwind + shadcn/ui. **Design tokens do `docs/DESIGN.md`** (cores com papel, escala tipográfica, cantos, foco, espaçamento) como variáveis CSS e `tailwind.config`. Fontes Bricolage Grotesque e Atkinson Hyperlegible via `next/font`. Modo claro apenas. **Script de contraste** que falha o CI se uma combinação ficar abaixo de 4,5:1 (3:1 para texto grande).
- **T1.5** Componentes base, já no visual do `DESIGN.md`: Button (um primário por tela), Input numérico (vírgula decimal, prefixos R$/%/unidades, seleção ao focar), **campo editável amarelo com contorno de 2 px**, Select, Switch Sim/Não, Card (só para objeto fechado), linha de lista com divisor, Dialog, Toast, Tabs, Tooltip, Skeleton, EmptyState, ErrorState, `FieldWithHelp` (rótulo + ajuda + unidade), `MoneyText` e `PercentText` com números tabulares, `StatusStamp` (carimbo de status para documentos), `Badge` por papel (drone, a confirmar, alerta, ok).
- **T1.6** Shell do app `(app)`: barra superior com **preço por hectare** e estado de salvamento (salvo/salvando/offline); celular com barra inferior de 5 itens (Início, Serviços, Campo, Clientes, Mais); desktop com lateral fixa; seletor de organização.
- **T1.7** Formatação pt-BR (`lib/format.ts`): moeda, número, percentual, data, com testes. Estrutura de textos para `next-intl`.
- **T1.8** Páginas de erro 404/500, `loading.tsx`, favicon, metadados, `robots`, headers de segurança e CSP inicial.
- **T1.9** Storybook ou página `/dev/ui` (somente em dev) para ver os componentes.
- **T1.10** `docs/RUNBOOK.md` (como subir, testar, migrar, fazer deploy) e deploy de **staging** com variáveis configuradas.
- **T1.11** Capturas de `/dev/ui` em 360 e 1280 px e relatório de contraste, para minha aprovação visual.

## Critérios de aceite
- `pnpm dev` sobe em < 3 comandos documentados; CI verde; deploy de staging acessível; Lighthouse mobile ≥ 90 na página inicial.
- Componente numérico: digitar `1.234,56`, `1234,56` e `1234.56` → mesmo valor; copiar/colar; sem salto de cursor; fonte ≥ 16 px no celular.

## Fora de escopo
Login, banco de dados de negócio, cálculo.

## Revisão de design (plugin de frontend) – obrigatória nesta fase
Siga o item 7.2 do `CLAUDE.md`: plano com o plugin `frontend-design`, revisão contra `docs/DESIGN.md`, **meu "ok" antes de montar**, capturas 360/768/1280 e autocrítica depois.
- **Escopo visual:** Tokens (cores, fontes, escala, cantos, foco), componentes base e casca do app. Esta fase **implementa** o `DESIGN.md`: nada de visual padrão do shadcn.
- **Diretrizes de tela (de `docs/DESIGN.md` §7):**
  - Casca: celular com barra inferior de 5 itens (Início, Serviços, Campo, Clientes, Mais); desktop com lateral fixa; topo com preço por hectare e estado de salvamento.
  - Campo editável em amarelo com contorno de 2 px; calculado em branco sem contorno; foco verde e branco sempre visível.
  - Script de **contraste** (todas as combinações de cor do `DESIGN.md` ≥ 4,5:1) e relatório anexado.
- **Evidência que quero ver:** Página `/dev/ui` com todos os componentes e estados, capturas 360 e 1280 px, relatório de contraste.

## Pronto quando
- [ ] Revisão de design feita: plano aprovado por mim, capturas mostradas e críticas resolvidas.
- [ ] Meu "ok" no visual da casca (me mostre capturas 360 px e 1280 px) e na documentação de execução.
