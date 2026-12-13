# Relatório de contraste (gerado por `pnpm contrast`)

Fonte: `src/styles/tokens.css` + `scripts/contrast-pairs.json` (ADR-0012). Não edite à mão.

## Pares usados na interface
| Texto/elemento | Fundo | Tipo | Contraste | Mínimo | Resultado | Uso |
|---|---|---|---|---|---|---|
| `paper` | `field` | texto (4,5) | 10,96:1 | 4,50:1 | ✓ passa | texto no painel do talhão |
| `sprout` | `field` | texto (4,5) | 8,56:1 | 4,50:1 | ✓ passa | número do dia no painel |
| `ink` | `sprout` | texto (4,5) | 12,84:1 | 4,50:1 | ✓ passa | item ativo do menu e etiqueta Enviado |
| `ink` | `paper` | texto (4,5) | 16,44:1 | 4,50:1 | ✓ passa | texto corrido |
| `ink` | `paper-2` | texto (4,5) | 15,51:1 | 4,50:1 | ✓ passa | texto no topo e na lateral |
| `ink` | `brand-50` | texto (4,5) | 14,84:1 | 4,50:1 | ✓ passa | linhas alternadas, áreas suaves |
| `ink` | `input-soft` | texto (4,5) | 15,02:1 | 4,50:1 | ✓ passa | valor digitado no campo amarelo |
| `ink` | `input` | texto (4,5) | 11,48:1 | 4,50:1 | ✓ passa | texto sobre amarelo forte |
| `ink` | `confirm` | texto (4,5) | 8,18:1 | 4,50:1 | ✓ passa | badge a confirmar (forte) |
| `ink` | `confirm-soft` | texto (4,5) | 14,06:1 | 4,50:1 | ✓ passa | badge exemplo / a confirmar |
| `ink` | `drone-soft` | texto (4,5) | 14,23:1 | 4,50:1 | ✓ passa | badge dado do drone |
| `ink` | `alert-soft` | texto (4,5) | 14,47:1 | 4,50:1 | ✓ passa | fundo de mensagem de erro |
| `ink` | `ok-soft` | texto (4,5) | 14,14:1 | 4,50:1 | ✓ passa | fundo de mensagem de sucesso |
| `brand-900` | `paper` | texto (4,5) | 12,20:1 | 4,50:1 | ✓ passa | títulos |
| `brand-900` | `paper-2` | texto (4,5) | 11,51:1 | 4,50:1 | ✓ passa | títulos no topo |
| `brand-700` | `paper` | texto (4,5) | 7,92:1 | 4,50:1 | ✓ passa | links, navegação |
| `brand-700` | `paper-2` | texto (4,5) | 7,48:1 | 4,50:1 | ✓ passa | navegação ativa na lateral |
| `brand-700` | `brand-50` | texto (4,5) | 7,15:1 | 4,50:1 | ✓ passa | link em área suave |
| `paper` | `brand-700` | texto (4,5) | 7,92:1 | 4,50:1 | ✓ passa | botão principal |
| `paper` | `brand-900` | texto (4,5) | 12,20:1 | 4,50:1 | ✓ passa | botão principal (hover/pressionado) |
| `alert` | `paper` | texto (4,5) | 6,54:1 | 4,50:1 | ✓ passa | mensagem de erro do campo |
| `alert` | `alert-soft` | texto (4,5) | 5,75:1 | 4,50:1 | ✓ passa | título de erro |
| `ok` | `paper` | texto (4,5) | 6,59:1 | 4,50:1 | ✓ passa | estado salvo |
| `ok` | `paper-2` | texto (4,5) | 6,22:1 | 4,50:1 | ✓ passa | estado salvo no topo |
| `ok` | `ok-soft` | texto (4,5) | 5,67:1 | 4,50:1 | ✓ passa | texto de sucesso |
| `paper` | `alert` | texto (4,5) | 6,54:1 | 4,50:1 | ✓ passa | botão destrutivo |
| `brand-500` | `paper` | texto grande (3) | 4,25:1 | 3,00:1 | ✓ passa | número grande de destaque |
| `drone` | `paper` | texto grande (3) | 4,05:1 | 3,00:1 | ✓ passa | número grande de dado do drone |
| `ink` | `paper` | borda/ícone (3) | 16,44:1 | 3,00:1 | ✓ passa | contorno de 2 px do campo editável |
| `brand-700` | `paper` | borda/ícone (3) | 7,92:1 | 3,00:1 | ✓ passa | anel de foco |
| `brand-700` | `input-soft` | borda/ícone (3) | 7,24:1 | 3,00:1 | ✓ passa | anel de foco sobre o campo amarelo |
| `drone` | `paper` | borda/ícone (3) | 4,05:1 | 3,00:1 | ✓ passa | ícone e faixa de dado do drone |
| `brand-500` | `paper` | borda/ícone (3) | 4,25:1 | 3,00:1 | ✓ passa | ícones ativos e gráficos |
| `alert` | `paper` | borda/ícone (3) | 6,54:1 | 3,00:1 | ✓ passa | contorno de erro, carimbo |
| `ok` | `paper` | borda/ícone (3) | 6,59:1 | 3,00:1 | ✓ passa | carimbo de status |
| `line-strong-on-paper` | `paper` | borda/ícone (3) | 3,76:1 | 3,00:1 | ✓ passa | contorno de select e controles |

## Combinações proibidas (documentadas)
| Texto/elemento | Fundo | Contraste | Motivo |
|---|---|---|---|
| `confirm` | `paper` | 2,01:1 | 2,0:1 – usar só como fundo/contorno com texto ink |
| `input` | `paper` | 1,43:1 | 1,4:1 – amarelo nunca é contorno nem texto sobre branco |
| `drone` | `paper` | 4,05:1 | 4,05:1 – só texto grande ou ícone (ADR-0012) |
| `brand-500` | `paper` | 4,25:1 | 4,25:1 – só texto grande ou ícone (ADR-0012) |

## Todas as combinações dos tokens base (informativo)
| | `brand-900` | `brand-700` | `brand-500` | `brand-50` | `paper` | `paper-2` | `ink` | `input` | `input-soft` | `drone` | `confirm` | `alert` | `ok` | `field` | `sprout` | `press` |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| `brand-900` | 1,00 | 1,54 | 2,87 | 11,01 | 12,20 | 11,51 | 1,35 | 8,52 | 11,15 | 3,01 | 6,07 | 1,87 | 1,85 | 1,11 | 9,53 | 4,23 |
| `brand-700` | 1,54 | 1,00 | 1,87 | 7,15 | 7,92 | 7,48 | 2,07 | 5,54 | 7,24 | 1,96 | 3,94 | 1,21 | 1,20 | 1,38 | 6,19 | 2,74 |
| `brand-500` | 2,87 | 1,87 | 1,00 | 3,83 | 4,25 | 4,00 | 3,87 | 2,97 | 3,88 | 1,05 | 2,11 | 1,54 | 1,55 | 2,58 | 3,31 | 1,47 |
| `brand-50` | 11,01 | 7,15 | 3,83 | 1,00 | 1,11 | 1,05 | 14,84 | 1,29 | 1,01 | 3,65 | 1,81 | 5,90 | 5,95 | 9,89 | 1,16 | 2,61 |
| `paper` | 12,20 | 7,92 | 4,25 | 1,11 | 1,00 | 1,06 | 16,44 | 1,43 | 1,09 | 4,05 | 2,01 | 6,54 | 6,59 | 10,96 | 1,28 | 2,89 |
| `paper-2` | 11,51 | 7,48 | 4,00 | 1,05 | 1,06 | 1,00 | 15,51 | 1,35 | 1,03 | 3,82 | 1,90 | 6,17 | 6,22 | 10,34 | 1,21 | 2,72 |
| `ink` | 1,35 | 2,07 | 3,87 | 14,84 | 16,44 | 15,51 | 1,00 | 11,48 | 15,02 | 4,06 | 8,18 | 2,52 | 2,49 | 1,50 | 12,84 | 5,69 |
| `input` | 8,52 | 5,54 | 2,97 | 1,29 | 1,43 | 1,35 | 11,48 | 1,00 | 1,31 | 2,83 | 1,40 | 4,57 | 4,61 | 7,65 | 1,12 | 2,02 |
| `input-soft` | 11,15 | 7,24 | 3,88 | 1,01 | 1,09 | 1,03 | 15,02 | 1,31 | 1,00 | 3,70 | 1,84 | 5,97 | 6,03 | 10,01 | 1,17 | 2,64 |
| `drone` | 3,01 | 1,96 | 1,05 | 3,65 | 4,05 | 3,82 | 4,06 | 2,83 | 3,70 | 1,00 | 2,01 | 1,61 | 1,63 | 2,71 | 3,16 | 1,40 |
| `confirm` | 6,07 | 3,94 | 2,11 | 1,81 | 2,01 | 1,90 | 8,18 | 1,40 | 1,84 | 2,01 | 1,00 | 3,25 | 3,28 | 5,45 | 1,57 | 1,44 |
| `alert` | 1,87 | 1,21 | 1,54 | 5,90 | 6,54 | 6,17 | 2,52 | 4,57 | 5,97 | 1,61 | 3,25 | 1,00 | 1,01 | 1,68 | 5,10 | 2,26 |
| `ok` | 1,85 | 1,20 | 1,55 | 5,95 | 6,59 | 6,22 | 2,49 | 4,61 | 6,03 | 1,63 | 3,28 | 1,01 | 1,00 | 1,66 | 5,15 | 2,28 |
| `field` | 1,11 | 1,38 | 2,58 | 9,89 | 10,96 | 10,34 | 1,50 | 7,65 | 10,01 | 2,71 | 5,45 | 1,68 | 1,66 | 1,00 | 8,56 | 3,80 |
| `sprout` | 9,53 | 6,19 | 3,31 | 1,16 | 1,28 | 1,21 | 12,84 | 1,12 | 1,17 | 3,16 | 1,57 | 5,10 | 5,15 | 8,56 | 1,00 | 2,25 |
| `press` | 4,23 | 2,74 | 1,47 | 2,61 | 2,89 | 2,72 | 5,69 | 2,02 | 2,64 | 1,40 | 1,44 | 2,26 | 2,28 | 3,80 | 2,25 | 1,00 |
