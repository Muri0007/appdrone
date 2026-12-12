# Capturas da F6 (revisão de design)

Telas em 360, 768 e 1280 px, com o banco local e dados de teste (empresa e cliente de mentira; o logotipo "Pulveriza Exemplo"
foi desenhado só para a captura). As fotos de página inteira saem sem as barras fixas (barra de baixo, barra de ações do
cliente, avisos), que numa foto da página toda cairiam no meio do conteúdo. O que a pessoa vê de verdade, com a página rolada,
está nas `publica-janela-*`.

Como refazer: `CAPTURAS=F6 pnpm exec playwright test e2e/capturas-f6.spec.ts` (com o app de produção na porta 3000 e o banco
local no ar). O PDF vira imagem com `node scripts/pdf-para-png.mjs docs/capturas/F6/proposta-exemplo.pdf docs/capturas/F6`.

| Tela | Arquivos |
|---|---|
| **PDF de exemplo** (A4, uma página) e a imagem dele | `proposta-exemplo.pdf`, `proposta-exemplo-pdf-a4.png` |
| Modelo da proposta (contato, cor, logotipo, validade, termos) | `modelo-*` |
| Propostas do serviço: lista vazia | `lista-vazia-*` |
| Rascunho: itens que aparecem, condições, "Antes de emitir", Emitir | `rascunho-*` |
| Proposta emitida: enviar ao cliente (link, WhatsApp, e-mail), documento, PDF, histórico | `emitida-*` |
| **Página do cliente** (celular e computador) | `publica-*` |
| O que o cliente vê com a página rolada (barra fixa Aceitar / Pedir ajuste / Baixar PDF) | `publica-janela-topo-*`, `publica-janela-fim-360` |
| Diálogos do cliente: aceitar e pedir ajuste | `publica-aceitar-360`, `publica-ajuste-360` |
| Depois do aceite (cliente) | `publica-aceita-*` |
| Link vencido, link desativado, link que não existe | `publica-vencida-*`, `publica-desativada-*`, `publica-nao-encontrado-*` |
| Aviso do aceite no Início, na lista e no serviço (botão **Aprovar o serviço**) | `inicio-aviso-*`, `lista-aceita-*`, `emitida-aceita-*` |

## Autocrítica e o que mudou depois de olhar as capturas

| O que estava ruim | Mudança |
|---|---|
| Os títulos do documento saíam no verde do AgroCusto, ao lado do filete e do total na cor da empresa (azul): duas marcas misturadas num papel que é da empresa | Dentro do documento, títulos em texto normal (`ink`); só a cor da empresa aparece (filete, total e botão **Aceitar**). O AgroCusto não assina a proposta |
| Depois de emitir, o painel **Enviar ao cliente** ficava depois do documento inteiro: o dono rolava um monte para achar o botão que acabou de querer | O painel vem logo acima do documento; o PDF e o histórico ficam embaixo |
| Com o e-mail desligado (produção e CI), a tela de e-mail deixava preencher e só no fim dizia que não enviava | O aviso explica na hora ("desligado até você liberar") e o botão fica desativado; copiar o link e o WhatsApp seguem funcionando |
| O total de R$ 24.000,00 estourava a largura em 360 px | Total quebra a linha e usa tamanho menor no celular (teste de componente cobre) |
| PDF com duas páginas, sem número de página e com uma bolinha que a fonte não tem | Espaçamento natural da fonte (sem altura de linha fixa), marcas desenhadas em vez de "●" e número de página em bloco fixo: uma página A4, "Página 1 de 1" |
| A captura de "vencida" mostrava um carimbo com data no futuro (o teste só mudava a validade do banco, não a do documento) | O ajudante de teste muda as duas datas; a captura conta a mesma história |

## O que ainda dá para melhorar (não bloqueia)

- **Aceite novo** e **Pedido de ajuste novo** usam o selo âmbar (atenção) porque pedem uma ação do dono; o âmbar também marca
  "exemplo / a confirmar" em outras telas. O ícone de alerta num aceite (notícia boa) é um pouco estranho; se o dono estranhar,
  trocamos por um selo neutro "Novo".
- No computador, o aviso **Aprovar o serviço** (faixa do serviço) ocupa a largura toda e a lista embaixo é mais estreita. A
  faixa é a mesma de todas as telas do serviço; deixei assim para não mudar as outras etapas na F6.
- O logotipo pequeno (PNG 320×120) fica pequeno ao lado do nome da empresa no celular. Logotipo quadrado funciona melhor;
  a tela do modelo já explica "PNG ou JPG, até 2 MB". Sugestão para a F7: recortar/ajustar o logotipo na hora de enviar.
- O texto das condições vem do modelo (textos-modelo **a confirmar**): nada foi inventado como regra legal, e o dono marca
  "Já revisei estes termos" antes de emitir.
