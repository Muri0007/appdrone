# DESIGN.md – Direção visual e de interface do "DroneCusto" (nome provisório)

> **Status: aprovado.** Copie para `docs/DESIGN.md` no repositório. Vale para toda tela. Em conflito com um prompt de fase, vale este documento; em conflito com o `CLAUDE.md`, PARE e pergunte.

## 1. Intenção e porquê
O produto será vendido a prestadores de serviço de drone agrícola. Eles usam o app no campo (sol forte, luvas, internet ruim)
e também precisam de documentos que passem confiança ao agrônomo e ao dono da fazenda. A interface precisa:
1. ser **legível e operável no campo** (sol, pressa, dedo grosso);
2. transmitir **confiança nos números** (é o que o cliente final lê e o que justifica o preço da assinatura);
3. ter **identidade própria**, sem cara de sistema genérico, para sustentar a venda.

## 2. Objetivos, não objetivos e antiobjetivos
**Objetivos:** identidade reconhecível em verde e branco; uso confortável no celular sob sol; documentos (proposta, PDF, relatório)
com aparência profissional; página de venda que mostre o produto funcionando.
**Não objetivos (MVP):** modo escuro; animações decorativas; ilustrações elaboradas; internacionalização visual além do pt-BR.
**Antiobjetivos (seria falha mesmo funcionando):** visual de "template SaaS" (cartões idênticos, sombra cinza em tudo, gradientes
de enfeite); texto pequeno ou de baixo contraste no campo; cor usada só como enfeite; depoimentos, números de clientes ou
selos falsos na página de venda.

## 3. Abordagem escolhida (decidida pelo usuário)
Combinação de três direções que avaliamos:
- **A, "Campo amarelo" = base do aplicativo.** Contraste alto, contornos firmes, o amarelo da planilha ("preencha aqui") como
  marca funcional. Escolhida pela leitura sob sol e porque o usuário já conhece o amarelo.
- **C, "Nota de serviço" = documentos** (proposta pública, PDF, relatório final, relatório interno): números tabulares,
  linhas finas, carimbo de status. Passa confiança em valores.
- **B, "Mapa de talhão" = só a página de venda:** o talhão com faixas de voo como imagem principal.
Descartado: usar só uma delas (A pura fica pesada na venda; C pura vira gimmick no campo; B pura parece app genérico).
**Base de marca definida pelo usuário: verde e branco.** Outras cores entram apenas com função (seção 4).

## 4. Cores (tokens) – cada cor tem um papel
| Token | Hex | Papel |
|---|---|---|
| `brand-900` | `#0F3D2A` | Texto de título, cabeçalhos, fundo do botão principal em contraste máximo |
| `brand-700` | `#1F5C3A` | **Verde da marca**: navegação, links, botão principal |
| `brand-500` | `#2E8B57` | Hover, gráficos, ícones ativos |
| `brand-50` | `#EEF5F0` | Fundo de áreas suaves e linhas alternadas |
| `paper` | `#FFFFFF` / `#F6F9F7` | Fundo do app (branco) e superfícies secundárias |
| `ink` | `#10231A` | Texto principal (nunca preto puro) |
| `input` | `#FFD400` (campo) / `#FFF6BF` (fundo suave) | **Você preenche aqui.** Único uso: campo editável |
| `drone` | `#1F8A9E` | **Dado vindo do app do drone** e faixas de voo (aplicações, horas de voo) |
| `confirm` | `#F2A900` | **A confirmar** / valor de exemplo / atenção leve |
| `alert` | `#B3261E` | Alerta, erro, divergência, carimbo de status em documento |
| `ok` | `#0F6B3A` | Confirmado, salvo, dentro do esperado |

Regras: (a) texto sobre `brand-700` ou `brand-900` é branco; sobre amarelo e âmbar é `ink`; (b) toda combinação texto/fundo ≥ 4,5:1
(texto grande ≥ 3:1), verificar por script; (c) cor nunca é o único sinal (sempre ícone ou texto junto); (d) previsto = contorno
verde, realizado = preenchido verde; (e) **no máximo uma ação principal por tela**.
Observação: os valores acima são propostas; o Claude Code deve validar contraste e me mostrar antes de fixar.

## 5. Tipografia
- **Títulos e números grandes:** Bricolage Grotesque (pesos 500 e 700).
- **Corpo e campos:** Atkinson Hyperlegible (feita para legibilidade; 400 e 700).
- **Números em tabelas, proposta e PDF:** `font-variant-numeric: tabular-nums`. Se uma fonte não tiver numerais tabulares,
  parar e me perguntar (alternativa avaliada: Archivo).
- Carregar com `next/font` (hospedagem própria, sem chamada ao Google em tempo de execução).
- Escala (rem): 0,8125 · 1 · 1,125 · 1,375 · 1,75 · 2,5 · 3,5. **Campos e corpo ≥ 16 px** no celular. O **resultado de preço** usa
  a maior escala da tela. Linhas de texto < 75 caracteres. Texto em frase normal (sem caixa alta em rótulos), sem rótulos pequenos
  acima de títulos.

## 6. Forma, espaço e movimento
- Cantos: **4 px** em campos e botões do app; **2 px** nos documentos; cantos grandes só na página de venda.
- Contorno de 2 px em campos de preenchimento e no foco; foco sempre visível (anel verde + branco).
- Listas densas usam **linhas separadas**, não cartões. Cartão só para um objeto fechado (um serviço, uma proposta).
- Alvos de toque ≥ 44 px no app e **≥ 56 px no modo campo**.
- Sem sombras decorativas e sem gradientes. Profundidade vem de contorno e fundo.
- Movimento só em resposta a ação (salvar, abrir, confirmar) e respeitando `prefers-reduced-motion`. A única animação
  "de entrada" do produto está na página de venda (seção 8).

## 7. Telas e diretrizes (o que o plugin de frontend deve revisar em cada fase)
**Casca do app (F1).** Celular: barra inferior com 5 itens (Início, Serviços, Campo, Clientes, Mais). Desktop: lateral fixa.
Topo com o **preço por hectare sempre visível** e estado de salvamento (salvo, salvando, offline).
**Calculadora/serviço (F5).** Seções em lista com divisores; campo editável em amarelo com contorno; calculado em branco, sem
contorno; texto de ajuda curto sob o campo; subtotal da seção fixo ao rolar. Previsto × realizado lado a lado, por barra
(contorno × preenchido).
**Hoje no campo (F7).** Botões grandes ("+ Aplicação", "+ Imprevisto"), resumo do dia em números grandes, alto contraste, dado do
drone em `drone`, indicador "pendente" nos lançamentos offline. Nada de texto menor que 16 px.
**Proposta pública e PDF (F6).** Estilo "nota de serviço": cabeçalho da empresa (logo do cliente do app), tabela de itens com
números tabulares, total em destaque, validade, carimbo de status (aceita, expirada) em `alert` ou `ok`. Sem custo interno.
**Relatório final e interno (F8).** Mesmo estilo de documento; relatório final em duas partes (agrônomo: aplicação; dono:
resultado) com A4 sem corte. Relatório interno só para a empresa.
**Painel (F9).** Números grandes com pouco ruído; gráficos de barras e linhas simples com as cores do papel de cada dado.
**Login e cadastro (F2), planos (F10).** Formulários curtos, um passo por tela no celular, erros que dizem o que fazer.

**Centralização (pedido do dono em 12/12/2026).** A coluna de conteúdo (até 880 px), o topo e as telas de entrada ficam
centralizados no espaço ao lado da barra lateral; o texto dentro da coluna continua alinhado à esquerda. Substitui o
"alinhado à esquerda" do F2-PLANO §5.3.

## 8. Página de venda (nova fase F13)
- **Primeira dobra:** uma **calculadora real e simples** (hectares, diesel, diária) que devolve o preço por hectare ao vivo,
  sobre um talhão em SVG com faixas de voo desenhadas **uma vez** ao carregar. É o momento memorável; o resto fica quieto.
- Seções: o problema (custo escondido que vira prejuízo), como funciona em 3 passos (esta é uma sequência de verdade),
  modo campo offline, proposta e relatório em PDF, planos, perguntas frequentes, chamada final.
- Conteúdo: **sem depoimentos, números de clientes ou logos inventados**; planos e preços marcados "a definir" até eu decidir.
- Texto em português simples, verbos de ação, sem "revolucione", "solução completa" e similares.
- SEO básico (metadados, Open Graph, sitemap), desempenho (Lighthouse mobile ≥ 90) e acessibilidade AA.

## 9. Como o Claude Code deve usar o plugin de frontend
Em **toda fase que cria ou altera telas** (F1, F2, F4, F5, F6, F7, F8, F9, F10, F13):
1. Antes de codar, rodar o plugin `frontend-design`: propor o plano de design da fase (tokens usados, layout, estados vazio,
   erro e carregando), **revisar contra este documento** e contra o modo padrão de sistema genérico; me mostrar e **esperar meu ok**.
2. Montar a tela.
3. Tirar capturas em 360, 768 e 1280 px, criticar o resultado (contraste, tamanho de toque, hierarquia, alinhamento) e corrigir.
4. Se o plugin não estiver instalado ou der erro, **parar e me avisar**; não improvisar outro caminho.
5. Mudança nos tokens deste documento só com minha aprovação (registrar em ADR).

## 10. Restrições
Stack do `CLAUDE.md` (Tailwind + shadcn/ui, personalizados com estes tokens, sem deixar o visual padrão do shadcn); sem dependências
pesadas de animação; imagens leves; tudo em pt-BR; fontes e ícones com licença livre; ícones em um único conjunto de linha.

## 11. Fica a critério de quem constrói
Nome e logotipo (provisórios, perguntar); biblioteca de ícones; implementação exata dos tokens em Tailwind; ilustração do talhão;
textos finais da página de venda (propor e me submeter).

## 12. Onde este documento entra na ordem de trabalho
Leitura: 3º arquivo, depois de `CLAUDE.md` e `docs/DOMINIO.md` (item 0.1 do `CLAUDE.md`). Execução: F0 confirma nome, logotipo e licenças; F1 implementa os
tokens e componentes; F2, F4 a F10 e F13 aplicam as diretrizes tela a tela; F11 audita a aderência. Regra do plugin: item 7.2 do `CLAUDE.md`.

## 10. Estilo "Talhão vivo" (escolhido pelo dono em 12/12/2026, ADR-0019)
O dono achou o app sem cor e sem movimento e escolheu este estilo entre três maquetes. **Vale sobre as seções 2 e 6**
nas telas do app; **proposta, PDF e relatórios continuam como na seção 7** (são o que o cliente final recebe).
- **Assinatura:** o talhão com o drone percorrendo as faixas e pintando o que já foi feito (`field-map.tsx`). Um por tela.
- **Cores novas:** `field` (painel do talhão), `sprout` (área feita, item ativo, "enviado"), `press` (base do botão amarelo).
- **Botão principal** nas telas já convertidas: amarelo, cantos de 16 px, relevo que afunda ao toque. Continua um por tela.
- **Listas:** blocos arredondados com um ícone colorido por tipo, no lugar de linhas finas.
- **Movimento:** o mapa se desenha quando o número muda e as listas entram em sequência. Respeita "reduzir movimento".
- **Onde já vale:** "Hoje no campo", "Início" e o menu. As outras telas mudam depois que o dono conferir estas.
