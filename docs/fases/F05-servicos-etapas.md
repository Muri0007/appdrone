# F5 – Serviços: assistente Antes / Durante / Após

> Cole este arquivo no Claude Code. Antes: `/clear`, e diga "leia CLAUDE.md, docs/DOMINIO.md, docs/DESIGN.md e as fases anteriores concluídas". Comece em **modo de planejamento**, apresente alternativas e **aguarde minha escolha** antes de implementar. Se surgir problema, pare e pergunte.

## Objetivo
O coração da experiência: criar um serviço, preencher as 3 etapas com cálculo ao vivo e ver preço, margem e cenários.

## Tarefas
- **T5.1** Migrations + RLS: `jobs` (status: rascunho → orçado → aprovado → em andamento → concluído → fechado → cancelado), `job_inputs` (JSONB versionado: antes/durante/apos), `job_purchases` (lista de compras com previsto e realizado, base, categoria, Sim/Não), `job_extras` (imprevistos), `job_results` (snapshot do cálculo + `engine_version`).
- **T5.2** Fluxo **Novo serviço** (assistente em 3 etapas + resumo): ANTES (dados, equipe 1–2 pilotos + 0–2 auxiliares, deslocamento, visita, planejamento/documentos, mapeamento prévio) → DURANTE (janela de trabalho, perda por vento, gerador, drones usados) → APÓS (limpeza, embalagens, relatório, monitoramento, custos fixos). Todas as perguntas e ajudas herdadas da planilha.
- **T5.3** **Barra de resumo fixa** (mobile e desktop): custo total, preço/ha, preço/hora de voo, lucro, margem, situação OK/ALERTA; atualiza a cada alteração.
- **T5.4** **Compras e extras**: lista de compras com Sim/Não, base (por pessoa/dia, por dia, por serviço), categoria; linhas livres; "modelos de lista" reaproveitáveis entre serviços.
- **T5.5** **Imprevistos**: lançamentos livres por categoria (aqui e no modo campo); resumo por categoria.
- **T5.6** **Preço a praticar**: usuário informa o preço/ha desejado; ver lucro e margem em tempo real; botão "usar preço sugerido".
- **T5.7** **Cenários**: cenário personalizado + 3 grades (área × distância; vento × margem; margem × preço de mercado) com cores; "salvar como cenário" no serviço.
- **T5.8** **Por que este valor?** Cada linha de custo abre o `explain()` do motor.
- **T5.9** Duplicar serviço, arquivar, filtros e busca por cliente/status/data; autosave com indicador e proteção contra perda de dados (rascunho).
- **T5.10** Regras de transição de status (quem pode mudar, o que trava edição) e histórico/auditoria.
- **T5.11** E2E: criar serviço com dados de exemplo e conferir que o preço/ha = golden da planilha; trocar base do piloto e ver o preço mudar como na planilha.

## Critérios de aceite
- Preço/ha, custo direto e lucro **idênticos** ao golden para os cenários de teste.
- Usabilidade: orçar um serviço novo com equipamentos já cadastrados em ≤ 5 minutos (medir com 3 testes de usuário reais).
- Campos obrigatórios guiam o usuário (nada de `NaN` na tela).

## Fora de escopo
PDF e envio ao cliente (F6), diário (F7).

## Revisão de design (plugin de frontend) – obrigatória nesta fase
Siga o item 7.2 do `CLAUDE.md`: plano com o plugin `frontend-design`, revisão contra `docs/DESIGN.md`, **meu "ok" antes de montar**, capturas 360/768/1280 e autocrítica depois.
- **Escopo visual:** Assistente do serviço (Antes, Durante, Após), calculadora ao vivo e cenários.
- **Diretrizes de tela (de `docs/DESIGN.md` §7):**
  - Seções em lista com divisores e **subtotal fixo ao rolar**; preço por hectare sempre visível no topo.
  - Campo editável amarelo; calculado branco; alerta de divergência em vermelho com ícone e texto.
  - Cenários lado a lado (contorno × preenchido) e botão principal único por passo.
- **Evidência que quero ver:** Capturas do serviço completo em 360 px (rolagem inteira) e do comparativo de cenários em 1280 px.

## Pronto quando
- [ ] Revisão de design feita: plano aprovado por mim, capturas mostradas e críticas resolvidas.
- [ ] Meu serviço real de teste, comparado com a planilha, fecha ao centavo.
