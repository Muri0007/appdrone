# F7 – Modo campo: diário, dados do app do drone e offline

> Cole este arquivo no Claude Code. Antes: `/clear`, e diga "leia CLAUDE.md, docs/DOMINIO.md, docs/DESIGN.md e as fases anteriores concluídas". Comece em **modo de planejamento**, apresente alternativas e **aguarde minha escolha** antes de implementar. Se surgir problema, pare e pergunte.

## Objetivo
Usar no campo, mesmo sem internet: lançar o diário, imprevistos e as aplicações vindas do app do drone, e sincronizar depois.

## Alternativas a me apresentar
Offline: (A) PWA com Dexie + fila de sincronização + Serwist (recomendado) × (B) outra estratégia. Conflitos: último-a-gravar-vence por linha × mesclar por campo. Importação do app: (A) CSV do DJI SmartFarm/Agras com mapeamento de colunas × (B) apenas digitação. **Peça-me um CSV real exportado do app para desenhar o parser; não invente o formato.**

## Tarefas
- **T7.1** Migrations + RLS: `field_logs` (dia, ha, horas de voo, ciclos, equipe, observações, clima), `field_applications` (data, talhão, produto/calda, dose, calda L/ha, área, voos, horas, altura, velocidade, faixa, temp., umidade, vento, observação), `attachments` (fotos/prints, Storage com URLs assinadas).
- **T7.2** Telas "Hoje no campo": lançar diário em 3 toques; botão grande "+ Aplicação"; "+ Imprevisto"; resumo do dia; botões ≥ 56 px; leitura sob sol (alto contraste).
- **T7.3** Tabela de **aplicações** (cartões no celular, tabela no desktop) com totais/médias e **conferência de hectares** entre app × diário (alerta se divergir > 0,5 ha), como no protótipo.
- **T7.4** **Importar CSV do app do drone**: upload, pré-visualização, mapeamento de colunas, conversão de unidades, detecção de duplicados, desfazer importação.
- **T7.5** PWA instalável (manifest, ícones, splash), service worker, cache do app shell e dos dados do serviço aberto.
- **T7.6** **Fila offline**: tudo digitado offline fica salvo no IndexedDB com indicador "pendente"; sincroniza ao voltar a internet; idempotência (UUID gerado no cliente); resolução de conflito definida.
- **T7.7** Fotos/prints de condições, mapas e relatórios do app (compressão no cliente, limite de tamanho por plano).
- **T7.8** Testes: Playwright com rede offline simulada (lançar → recarregar → sincronizar), conflito de edição, importação de CSV com linhas inválidas.

## Critérios de aceite
- Lançar um dia completo sem internet, fechar o navegador, reabrir e sincronizar sem perda nem duplicidade.
- Importar o CSV real em < 30 s com pré-visualização e relatório de erros por linha.

## Revisão de design (plugin de frontend) – obrigatória nesta fase
Siga o item 7.2 do `CLAUDE.md`: plano com o plugin `frontend-design`, revisão contra `docs/DESIGN.md`, **meu "ok" antes de montar**, capturas 360/768/1280 e autocrítica depois.
- **Escopo visual:** Modo campo: diário, aplicações, importação do app do drone e fila offline.
- **Diretrizes de tela (de `docs/DESIGN.md` §7):**
  - Botões grandes (≥ 56 px) "+ Aplicação" e "+ Imprevisto"; resumo do dia em números grandes; alto contraste para leitura sob sol; texto nunca menor que 16 px.
  - Dado vindo do app do drone em azul-petróleo; lançamento offline com indicador "pendente"; estado de sincronização sempre visível.
  - Tabela de aplicações: cartões no celular e tabela no desktop, com conferência de hectares em vermelho quando divergir.
- **Evidência que quero ver:** Capturas das telas do dia em 360 px com simulação de sol (brilho máximo) e do estado offline.

## Pronto quando
- [ ] Revisão de design feita: plano aprovado por mim, capturas mostradas e críticas resolvidas.
- [ ] Fiz um dia de teste real no campo, com sinal ruim, e nada se perdeu.
