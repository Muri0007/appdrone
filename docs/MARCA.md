# Marca provisória, fontes e plugin de design (T0.7)

Status: **proposta F0**. Tokens do `DESIGN.md` **não foram alterados**.

## 1. Plugin `frontend-design`
**Não instalado** neste Claude Code (verificado em 10/12/2026). Ele existe no marketplace oficial (`claude-plugins-official`).
Instale antes da F1 pelo comando `/plugin` (marketplace oficial → `frontend-design`) e reinicie a sessão.
Sem ele, a F1 não começa (CLAUDE.md §7.2, item 5).

## 2. Nome e logotipo provisórios
Nome provisório: **AgroCusto** (ADR-0001). Duas propostas de logotipo, só com tokens do DESIGN.md (`brand-900`, `brand-700`, `input`, `paper`):

| | Arquivo | Ideia |
|---|---|---|
| A | `docs/marca/logo-a-talhao.svg` | Quadrado verde com **faixas de voo** brancas (liga ao talhão da página de venda). Nome em Bricolage Grotesque. |
| B | `docs/marca/logo-b-gota.svg` | **Gota** de calda com cruz de rotores, verde com ponto amarelo ("você preenche"). Mais simples, funciona bem como ícone do PWA. |

Recomendação: **A** para o logotipo e uma versão só do símbolo como ícone do app.
Os SVGs usam texto com a fonte do sistema como substituta; na F1 o texto vira contorno com a fonte final.

## 3. Licenças das fontes
| Fonte | Licença | Observação |
|---|---|---|
| Bricolage Grotesque | SIL Open Font License 1.1 (Google Fonts) | Uso comercial e embutir em PDF permitidos |
| Atkinson Hyperlegible | SIL Open Font License 1.1 (Google Fonts; originalmente do Braille Institute) | Uso comercial permitido |

**Confirmado na F1 (10/12/2026)**, lendo os arquivos baixados pelo `next/font`: campo de licença das duas = `https://scripts.sil.org/OFL`.
**Numerais tabulares:** as duas têm o recurso `tnum`, e com ele os 10 dígitos ficam com a mesma largura (Atkinson 639/632, Bricolage 629).
Não é preciso usar Archivo.

## 4. Dúvidas de design
1. Ícones: proposta **Lucide** (linha, licença ISC, um só conjunto, já usado pelo shadcn/ui). Alternativa: Phosphor.
2. `paper` tem dois valores (`#FFFFFF` e `#F6F9F7`): proposta `paper` = branco (fundo do app) e `paper-2` = `#F6F9F7` (superfícies secundárias).
3. `input` tem dois tons: proposta `input` = `#FFD400` (contorno/marcador do campo) e `input-soft` = `#FFF6BF` (fundo do campo), para ler bem sob sol.
4. **Contraste medido (WCAG, 10/12/2026)**. Passam ≥ 4,5:1: `ink`/branco 16,4 · branco/`brand-700` 7,9 · branco/`brand-900` 12,2 ·
   `alert`/branco 6,5 · `ok`/branco 6,6 · `ink`/`input` 11,5 · `ink`/`input-soft` 15,0 · `ink`/`confirm` 8,2 · `ink`/`brand-50` 14,8.
   **Não passam para texto normal:** `brand-500` sobre branco **4,25**, `drone` sobre branco **4,05** (e branco sobre `drone` 4,05),
   `confirm` sobre branco **2,01**. Proposta sem mudar tokens: `brand-500` e `drone` só em ícones, gráficos, contornos e texto grande (≥ 3:1 ok);
   `confirm` só como fundo com texto `ink`. Se você quiser `drone` como cor de texto pequeno, preciso de um tom mais escuro (ex.: ~`#1A7586`),
   **só com sua aprovação e ADR**.
