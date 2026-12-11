# Capturas da F4 (revisão de design)

Telas em 360, 768 e 1280 px (páginas inteiras; no celular a barra de baixo aparece no meio por causa da captura inteira).
Banco local com dados de teste; nenhum dado real.

| Tela | Arquivos |
|---|---|
| Início com o checklist (empresa nova / parcial) | `inicio-checklist-novo-*`, `inicio-checklist-parcial-*` |
| Mais | `mais-*` |
| Parâmetros da empresa | `parametros-*` |
| Drones: vazio, escolha do modelo, lista, formulário, erro | `drones-vazio-*`, `drones-modelo-*`, `drones-lista-*`, `drone-form-*`, `drone-erro-*` |
| Baterias, gerador, veículo | `baterias-lista-*`, `kit-form-*`, `gerador-*`, `veiculo-*` |
| EPIs e apoio: vazio, lista, item | `epis-vazio-*`, `epis-lista-*`, `epis-item-*`, `apoio-lista-*` |
| Clientes: vazio, lista, sem resultado, novo | `clientes-vazio-*`, `clientes-lista-*`, `clientes-sem-resultado-*`, `cliente-novo-*` |
| Cliente e propriedade | `cliente-sem-propriedade-*`, `propriedade-dialog-*`, `cliente-pagina-*` |

## Autocrítica e o que mudou depois de olhar as capturas

| O que estava ruim | Mudança |
|---|---|
| A dica do fabricante ("O fabricante informa de 4 a 11 m…") ficava colada na ajuda, sem ponto | Cada frase termina em ponto antes de juntar |
| No celular, a aba ativa (EPIs, Apoio) ficava fora da tela e nenhuma aba parecia marcada | A faixa de abas rola até a aba atual ao abrir |
| EPIs: o selo "3 valores de exemplo" repetido em todas as linhas virava ruído | Selo curto "Exemplo" na linha e uma frase no topo: "11 de 11 itens ainda têm valores de exemplo" |
| Cliente: "Serviços" seguido de "Nenhum serviço ainda" eram dois títulos para a mesma coisa | Um título e o texto vazio embaixo; o mesmo em Propriedades |
| Cliente: "Remover cliente" ficava no meio da página, entre os dados e as propriedades | Foi para o fim da página, longe dos botões principais |
| Abas vazias tinham linha dupla (borda da aba e do estado vazio) | O estado vazio dentro das abas não repete a borda de cima |
| Título do checklist com o mesmo tamanho do "Início" no celular | Menor no celular, igual ao do plano no computador |
| Com campo inválido, a barra de salvar mostrava o custo com cara de atual | O custo fica esmaecido enquanto houver campo com erro |
| "Remover drone/cliente" com recuo diferente dos links ao lado | Alinhado à margem |

## O que ficou como está (de propósito)

- A coluna "Último serviço" da lista de clientes (plano 5.11) não entrou: só teria "–" até a F5.
- EPIs e apoio abrem em diálogo em todos os tamanhos, em vez de grade editável no computador (simplificação combinada no resumo da T4.3).
- O formulário do drone tem uma coluna só no computador, com a conta fixa ao lado; campos em duas colunas deixariam os rótulos longos da planilha apertados.
