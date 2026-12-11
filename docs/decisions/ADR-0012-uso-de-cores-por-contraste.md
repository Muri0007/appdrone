# ADR-0012 – Uso das cores de função conforme o contraste medido
Status: Aceita · 10/12/2026 · **tokens do DESIGN.md não foram alterados**

## Contexto
Medição WCAG: `brand-500`/branco 4,25 · `drone`/branco 4,05 · `confirm`/branco 2,01 (mínimo 4,5 para texto normal).

## Decisão
- `brand-500` e `drone`: ícones, gráficos, faixas de voo, contornos, badges com texto `ink` e texto grande (≥ 24 px ou ≥ 18,66 px negrito, mínimo 3:1).
- `confirm`: só como fundo, contorno ou ícone, com texto `ink` (8,2:1).
- Texto pequeno que precisa da cor do drone usa `ink` + ícone/rótulo "do drone" (cor nunca é o único sinal).
- Tom alternativo `#1A7586` (5,3:1) **não** foi adotado; se for necessário no futuro, nova ADR.
- O script de contraste da F1 (T1.4) codifica estas regras e falha o CI se forem violadas.
