# F8 – Fechamento e relatórios (agrônomo, dono da fazenda, interno)

> Cole este arquivo no Claude Code. Antes: `/clear`, e diga "leia CLAUDE.md, docs/DOMINIO.md, docs/DESIGN.md e as fases anteriores concluídas". Comece em **modo de planejamento**, apresente alternativas e **aguarde minha escolha** antes de implementar. Se surgir problema, pare e pergunte.

## Objetivo
Fechar o serviço comparando previsto × realizado e emitir os relatórios finais em PDF e link, como no protótipo.

## Tarefas
- **T8.1** Tela **Fechamento**: previsto × realizado por categoria, dias a mais, compras reais, imprevistos, receita real (preço × ha ou valor faturado), lucro e margem reais, custo de um dia a mais, alerta de estouro da contingência.
- **T8.2** **Relatório final (agrônomo + dono da fazenda)** – sem custos internos: identificação (contratada, cliente/propriedade, cultura/alvo, agrônomo, receituário/ART, piloto, aeronave, período), resumo previsto × realizado (área, dias, ha/dia, horas, voos, calda, taxa média), condições (altura, velocidade, faixa, temp., umidade, vento máx.), **tabela de aplicações dia a dia** com condições, resultado financeiro para o dono, observações e **assinaturas**.
- **T8.3** **Relatório interno** (somente dono da empresa): custos por categoria, imprevistos, contingência, dias a mais, lucro, margem, ganho do piloto/auxiliares.
- **T8.4** PDF A4 e **link público** do relatório final (token, expiração, revogação) – nunca expõe dados internos.
- **T8.5** Assinatura simples no link (nome + aceite com data/hora) – avaliar assinatura digital certificada como melhoria futura (me apresentar alternativas e custo).
- **T8.6** Histórico por cliente/propriedade (serviços, relatórios, valores) e reabertura controlada de serviço fechado (com auditoria).
- **T8.7** Mapas e fotos no relatório (opcional): anexar prints do app do drone.
- **T8.8** Testes: golden do previsto × realizado; relatório sem vazamento de campos internos (teste que procura termos/valores proibidos no PDF/HTML público); 2 pilotos e 2 auxiliares.

## Critérios de aceite
- Com nada lançado, realizado = previsto; com 2 dias a mais e imprevistos, bate com a planilha.
- O PDF do relatório final cabe em 1–2 páginas A4 com dados típicos de 5–10 aplicações.

## Revisão de design (plugin de frontend) – obrigatória nesta fase
Siga o item 7.2 do `CLAUDE.md`: plano com o plugin `frontend-design`, revisão contra `docs/DESIGN.md`, **meu "ok" antes de montar**, capturas 360/768/1280 e autocrítica depois.
- **Escopo visual:** Previsto × realizado, relatório final (agrônomo e dono) e relatório interno.
- **Diretrizes de tela (de `docs/DESIGN.md` §7):**
  - Mesmo estilo de documento da F6; relatório final em duas partes (agrônomo: aplicação; dono: resultado do serviço) e A4 sem corte.
  - Previsto × realizado por barras (previsto em contorno verde, realizado preenchido); diferenças acima do limite em vermelho com texto.
  - Relatório interno claramente marcado como interno e fora de qualquer link público.
- **Evidência que quero ver:** PDFs de exemplo (final e interno) e capturas em 360 px e A4.

## Pronto quando
- [ ] Revisão de design feita: plano aprovado por mim, capturas mostradas e críticas resolvidas.
- [ ] Entreguei um relatório real a um agrônomo e ele aprovou o conteúdo e o formato.
