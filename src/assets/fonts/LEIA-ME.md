# Fontes do PDF da proposta

O PDF (`src/pdf/`, biblioteca `@react-pdf/renderer`) precisa dos arquivos da fonte. Na tela do app as mesmas fontes vêm do
`next/font` (`src/styles/fonts.ts`).

| Arquivo | Fonte | Peso | Uso |
|---|---|---|---|
| `AtkinsonHyperlegible-Regular.woff`, `-Bold.woff` | Atkinson Hyperlegible | 400, 700 | Texto e números |
| `BricolageGrotesque-Medium.woff`, `-Bold.woff` | Bricolage Grotesque | 500, 700 | Nome da empresa e valor total |

- Origem: Google Fonts (arquivos estáticos `.woff` completos, baixados em 12/12/2026).
- Licença: SIL Open Font License 1.1 (`OFL-AtkinsonHyperlegible.txt`, `OFL-BricolageGrotesque.txt`). Pode usar, embutir e
  distribuir com o app; não pode vender a fonte sozinha.
- Algarismos: as duas fontes têm algarismos tabulares (`tnum`), mas **por padrão são proporcionais**. No PDF, todo número usa
  `fontFeatureSettings: { tnum: true }` (formato de objeto; a forma `"tnum"` em texto **não** funciona no react-pdf).
- O zero da Atkinson Hyperlegible tem uma barra: é o desenho da fonte, para não confundir com a letra O.
