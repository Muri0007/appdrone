# ADR-0013 – Tokens em CSS (Tailwind v4) em vez de `tailwind.config`
Status: Aceita · 10/12/2026 (plano da F1 aprovado)

## Contexto
A F1 cita `tailwind.config`. O Tailwind 4.3 (padrão do shadcn atual) define o tema em CSS (`@theme`).

## Decisão
- Valores dos tokens do DESIGN.md: `src/styles/tokens.css` (fonte única, lida por `scripts/check-contrast.mjs`).
- Mapeamento para classes: `@theme inline` em `src/app/globals.css`. As cores, tamanhos de texto, cantos e sombras padrão do Tailwind
  são **removidos** (`--color-*: initial` etc.): só existem as classes dos tokens (`bg-brand-700`, `text-ink`, `rounded-app`…).
- Derivados por mistura (`line`, `line-strong`, `*-soft`) não são cores novas; ficam em `globals.css` e no `contrast-pairs.json`.
- `line-strong` (borda de controles) = `ink` 55% sobre `paper` (3,76:1). O plano inicial previa 35% (2,16:1, falha WCAG 1.4.11): corrigido pelo script.
