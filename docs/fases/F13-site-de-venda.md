# F13 – Site de venda (página pública)

> Cole este arquivo no Claude Code. Antes: `/clear`, e diga "leia CLAUDE.md, docs/DOMINIO.md, docs/DESIGN.md e as fases anteriores concluídas". Comece em **modo de planejamento**, apresente alternativas e **aguarde minha escolha** antes de implementar. Se surgir problema, pare e pergunte.
>
> **Quando fazer:** depois da F10 (planos) e antes da F11. Precisa do motor (F3) e dos planos (F10). A F12 só revisa o conteúdo final e publica.

## Objetivo
Uma página pública (grupo de rotas `(marketing)`) que mostre o produto funcionando e leve o visitante ao teste grátis. É a única fase que usa a direção **B, "Mapa de talhão"** do `DESIGN.md` (talhão com faixas de voo), em verde e branco.

## Alternativas a me apresentar
- **Calculadora da primeira dobra:** (A) usa o **motor real** (`engine`) com configuração de exemplo, claramente marcada como exemplo × (B) fórmula simplificada separada. Recomende e explique o risco de divergir do motor.
- **Animação das faixas de voo:** (A) SVG + CSS, desenhada **uma vez** ao carregar (recomendado) × (B) canvas ou Lottie. Respeitar `prefers-reduced-motion` (sem animação, talhão já desenhado).
- **Conteúdo:** (A) JSX/TSX direto × (B) MDX. Textos em arquivo de mensagens (`next-intl`), sem texto solto.

## Revisão de design (plugin de frontend) – obrigatória nesta fase
Siga o item 7.2 do `CLAUDE.md`. Esta é a fase em que o design mais pesa: rode o plugin, proponha **plano de design da página (cores, fontes, layout com esboço em texto)**, revise contra o `DESIGN.md` e o visual genérico de landing de SaaS, e **espere meu "ok"** antes de montar.
- **Primeira dobra:** calculadora real e simples (hectares, preço do diesel, diária do auxiliar) que devolve o **preço por hectare ao vivo**, sobre o talhão em SVG. É o único momento memorável; o resto da página fica quieto.
- **Proibido:** depoimentos, números de clientes, logos ou selos inventados; promessas que o produto não cumpre; "revolucione", "solução completa", "sem esforço".
- **Textos:** português simples, verbos de ação nos botões, frases em caixa normal, linhas < 75 caracteres.
- **Um botão principal** por dobra: "Testar grátis".

## Tarefas
- **T13.1** Estrutura da página e SEO técnico: metadados, Open Graph com imagem, `sitemap.xml`, `robots`, dados estruturados (organização e produto), URLs limpas.
- **T13.2** Primeira dobra: título, subtítulo, calculadora ao vivo com valores de exemplo editáveis e aviso "exemplo, não é orçamento", botão "Testar grátis".
- **T13.3** Talhão em SVG com faixas de voo desenhadas uma vez; versão estática para quem prefere menos movimento.
- **T13.4** Seção "O problema": o custo que escapa (diesel do carro e do gerador, desgaste de drone e bateria, diárias, imprevistos) e como a planilha manual falha. Sem inventar estatística.
- **T13.5** Seção "Como funciona" em 3 passos reais (Antes, Durante, Após) com capturas ou mockups do app, já no visual final.
- **T13.6** Seções de recursos: modo campo offline, proposta em PDF com link e aceite, relatório para agrônomo e dono da fazenda, previsto × realizado.
- **T13.7** Planos e preços lendo da configuração de planos da F10 (preços "a definir" até eu decidir), alternância mensal/anual, perguntas frequentes e chamada final.
- **T13.8** Páginas de apoio e navegação: rodapé com Termos e Privacidade (links para os textos da F12), contato/suporte, cabeçalho simples com "Entrar" e "Testar grátis".
- **T13.9** Desempenho e acessibilidade: Lighthouse mobile ≥ 90 em todas as métricas, imagens otimizadas, fontes com `next/font`, navegação por teclado, contraste AA, teste com leitor de tela.
- **T13.10** Testes: E2E (a calculadora responde, o botão leva ao cadastro, os links funcionam), teste de contraste e verificação de que não há texto fora do arquivo de mensagens.

## Critérios de aceite
- Calculadora da primeira dobra reproduz o resultado do motor para os mesmos dados (teste automático) e mostra claramente que usa valores de exemplo.
- Página legível e sem rolagem horizontal em 360 px; Lighthouse mobile ≥ 90; sem nenhum conteúdo inventado.
- Nenhuma animação além do desenho único do talhão; com redução de movimento, nada anima.

## Fora de escopo
Blog, vídeos de produção, depoimentos (só entram quando existirem reais), integração de analytics (vem na F12, com consentimento).

## Pronto quando
- [ ] Revisão de design feita: plano aprovado por mim, capturas em 360, 768 e 1280 px mostradas e críticas resolvidas.
- [ ] Mostrei a página para 3 prestadores de drone e anotei o que não entenderam.
- [ ] Meu "ok" no texto final e nos preços (ou "a definir" assumido).
