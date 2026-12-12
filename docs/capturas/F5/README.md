# Capturas da F5 (revisão de design)

Telas em 360, 768 e 1280 px, com o banco local e dados de teste (nenhum dado real). As fotos de página inteira saem sem as
barras fixas (barra de baixo, barra da conta, avisos) porque, numa foto da página toda, elas cairiam no meio do conteúdo.
O que a pessoa vê de verdade, com a página rolada, está nas `janela-*`.

Como refazer: `CAPTURAS=F5 E2E_PORT=3100 pnpm exec playwright test e2e/capturas.spec.ts` (com o servidor de produção na
porta 3100). `servico-inteiro-360.png` junta as cinco etapas lado a lado (Antes, Durante, Após, Compras, Resumo).

| Tela | Arquivos |
|---|---|
| O serviço inteiro em 360 px, de cima a baixo, as cinco etapas lado a lado | `servico-inteiro-360` |
| Lista: vazia, com serviços (um incompleto, um orçado) | `lista-vazia-*`, `lista-*` |
| Novo serviço | `novo-*` |
| Antes: vazio e preenchido; Durante; Após | `antes-vazio-*`, `antes-*`, `durante-*`, `apos-*` |
| Compras | `compras-*` |
| Resumo (preço a praticar, régua, para onde vai cada hectare, o que entra em cada etapa) | `resumo-*` |
| Imprevistos e o diálogo de registrar | `imprevistos-*`, `imprevisto-dialog-*` |
| Cenários: cenário personalizado, cenários guardados e as três grades | `cenarios-*` |
| Mais ações e histórico | `mais-acoes-*`, `historico-*` |
| O que se vê de verdade com a página rolada (faixa de etapas e barra da conta fixas) | `janela-antes-*`, `janela-resumo-*`, `janela-cenarios-*` |

## Autocrítica e o que mudou depois de olhar as capturas

| O que estava ruim | Mudança |
|---|---|
| A faixa de etapas (Antes, Durante, Após…) sumia ao rolar: o bloco em volta dela tinha o tamanho dela, então ela não grudava | A faixa gruda de verdade; a altura do topo (duas linhas no celular, uma no computador) é lida do próprio topo |
| Cenários no celular deixava a página mais larga que a tela (textos escondidos das tabelas escapavam da rolagem) | As tabelas passam a conter esses textos; a página fica em 360 px |
| Lista no celular: os botões de situação alargavam a página inteira | Os botões rolam dentro da própria faixa, com a ponta do próximo à vista |
| No celular, "Compras" e "Resumo" ficavam fora da tela da faixa sem nenhum aviso | A borda direita some aos poucos enquanto houver mais etapas; ao chegar no fim, ela volta |
| O nome do serviço quebrava deixando o "·" sozinho no começo da linha | O "·" fica grudado na palavra de antes |
| Cenários no computador: com o painel ao lado, a grade ficava estreita e escondia colunas (inclusive a célula do serviço) | Nessa tela o painel sai (o preço continua no topo) e as grades usam a largura toda: todas as colunas à vista |
| Canto da grade com "Área (ha) Distância (km) →" em quatro linhas | O título das colunas vira uma linha acima delas; o canto só diz "Área (ha)" |
| A legenda (✓ ● ▲) ficava depois das três grades | Passou para antes da primeira grade |
| Margens com número de casas diferente ("2,8%", "13,44%") | Sempre uma casa decimal |
| Cenários guardados: "Usar" e "Excluir" ficavam fora da tela, na última coluna | Ficam embaixo do nome, na coluna que não sai do lugar |
| Campos do cenário desalinhados quando um rótulo quebra em duas linhas | Alinhados pela base |
| Código, não design: a conta ao vivo usava as compras da página carregada e não as editadas | Passou a usar as compras editadas; linha sem nome não conta (e não é salva) |

## O que ficou como está (de propósito)

- O preço do serviço aparece duas vezes no celular (topo fixo e barra de baixo): o topo mostra o preço por hectare, a barra
  mostra o custo e abre a conta. Cada um responde uma pergunta diferente.
- A unidade "R$" em itens de compra "por pessoa/dia" vem do exemplo da planilha; a pessoa pode trocar.
- No celular, as grades de cenários rolam para os lados com a primeira coluna fixa; no computador cabem inteiras.
- Os valores das grades de preço comparam com o preço que você cobra: ✓ se ele cobre a margem pedida naquele caso, ● se não chega.
  Não existe "▲ abaixo do mínimo" nas grades de preço (o preço mínimo é um só, do serviço); o ▲ vale na grade de margem (prejuízo).
