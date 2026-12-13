# Changelog

## [Não lançado]
- Visual: conteúdo, topo e telas de entrada centralizados no computador (pedido do dono).
### F7 – Modo campo (em andamento)
- Plano aprovado (`docs/F7-PLANO.md`: 19 decisões, recomendações seguidas; sem CSV real do app do drone por enquanto).
- T7.0: prova de conceito do modo sem internet: service worker (Serwist), manifest e casca própria do `/campo` sem dado
  pessoal no HTML; no build de produção a tela recarrega sem internet (`e2e/campo-offline.spec.ts`). Peso: `sw.js` 11 KB
  comprimido, 1,7 MB de arquivos guardados no aparelho; Dexie + hooks 33 KB comprimidos (entra na T7.2).
- T7.1: migração `campo` (diário, aplicações, lotes e mapeamentos de importação, anexos, bucket privado e a função de envio
  `apply_field_op`, que não duplica e devolve conflito); o primeiro lançamento põe o serviço aprovado em andamento;
  `100-campo.test.sql`; o motor passa a exportar o resumo das aplicações (nenhum número muda).
- T7.2: núcleo sem internet: banco no aparelho (um por usuário), fila que envia em ordem e não duplica, mescla por campo
  no conflito, rotas `/api/campo/pacote` e `/api/campo/sync` (sessão, origem, tamanho e 60 pedidos/min), indicador de envio
  no campo e aviso ao sair com lançamento não enviado.
- T7.3: tela "Hoje no campo": número do dia e régua do serviço, lançar o dia, aplicação e imprevisto sem internet,
  lista com o estado de cada lançamento, telas de conflito e de recusa (nada é apagado sozinho), aviso de que fora
  do Campo é preciso internet, duas colunas e painel lateral no computador.
- Novo visual "Talhão vivo" (escolha do dono, ADR-0019) no "Hoje no campo", no "Início" e no menu: mapa do talhão animado,
  botão amarelo em relevo, blocos coloridos.

### F6 – Proposta ao cliente (em andamento)
- Plano e revisão de design aprovados (`docs/F6-PLANO.md`: 18 decisões, recomendações seguidas).
- T6.0/T6.5: PDF A4 de uma página feito no servidor (`@react-pdf/renderer`, fontes embutidas, logotipo PNG/JPG, número de
  página), baixado pelo dono logado e pelo cliente com o link; o texto do PDF é conferido nos testes.
- T6.1: migração `proposta` (`quote_settings`, `quotes`, `public_links`, `quote_acceptances`, `quote_events`): proposta emitida
  não muda mais, número por empresa sem buraco, nova versão a cada emissão, link público guardado só por impressão digital
  (SHA-256), aceite imutável, 3 funções que só o servidor chama (ver, aceitar, pedir ajuste); `090-proposta.test.sql` (483
  verificações no total).
- T6.2: documento do cliente com formato fechado (`domain/quotes`): nenhuma chave de custo, lucro, margem ou mínimo passa pela
  validação, nem no banco; frases das condições a partir da planilha; total do exemplo R$ 24.000,00.
- T6.3: Modelo da proposta (Mais → Proposta): contato, uma de 6 cores, logotipo, validade, forma de pagamento, rodapé e termos
  com "Já revisei estes termos" (textos-modelo **a confirmar**).
- T6.4: Propostas do serviço: lista, editor com prévia, "Antes de emitir" (exemplo pendente é recusado com atalhos), emitir e
  nova versão; emitir também passa o serviço para "Orçado".
- T6.6: página pública `/p/<link>` sem login: ver, **Aceitar** (nome, CPF/CNPJ opcional, caixa de aceite; guarda data, hora, IP
  e navegador como comprovante, "não é assinatura digital"), **Pedir ajuste**, **Baixar PDF**; estados de link vencido,
  desativado, substituído, já aceito e "Link não encontrado" (404 sempre igual); sem índice de buscador, sem cache, sem
  referência; freio por IP e por link.
- T6.7: Enviar ao cliente (copiar link, WhatsApp com a mensagem pronta, tela de e-mail; envio real fica desligado, em teste cai no
  Mailpit), desativar e gerar link novo, marcar como recusada com motivo, histórico; avisos de aceite e pedido de ajuste no
  Início e na lista; depois do aceite o serviço pede **Aprovar o serviço** (o aceite não aprova sozinho).
- T6.8: testes de segurança: nenhum número interno no banco, na página, no documento e no texto dos dois PDFs; visitante sem
  login não lê tabela nem roda as funções; outra empresa recebe "página não existe" e 404 no PDF; nome com HTML aparece só
  como texto; freio ao errar o endereço. E2E mais estável (login zera os contadores de teste, limpar cadastros apaga os
  serviços antes).
- Revisão de design: `docs/capturas/F6/` (autocrítica no README) e PDF de exemplo.

### F5 – Serviços (concluída)
- Plano e revisão de design aprovados (`docs/F5-PLANO.md`: 12 decisões, recomendações seguidas).
- T5.1: migração `servicos` (`jobs`, `job_inputs`, `job_purchases`, `job_extras`, `job_results`, `job_events`,
  `purchase_templates`), com RLS por empresa, sem DELETE pela API, trava do previsto a partir de "Em andamento", troca de
  situação só pela função do banco (`change_job_status`), duplicar, busca sem acento e limites de linhas;
  `080-servicos.test.sql` e `081-job-purchases.test.sql` (322 verificações no total com os anteriores).
- T5.2/T5.3: o assistente Antes → Durante → Após com a conta ao vivo (o motor roda no navegador e de novo no servidor),
  salvamento automático com aviso de conflito entre aparelhos, cópia local e recuperação, campos Sim/Não que escondem o que
  não se aplica, painel do resultado (computador) e barra fixa com "Ver conta" (celular).
- T5.4: Compras salvas de uma vez no banco com conferência de versão, modelos de lista (até 10) e "realizado" a partir de
  "Em andamento".
- T5.5: Imprevistos (registrar, corrigir, excluir) com total.
- T5.6/T5.8: Resumo com preço a praticar, régua do preço (mínimo, sugerido, você cobra), "para onde vai cada hectare" e
  "Por que este valor?" em cada linha de custo (parcelas × fatores, vindos do motor).
- T5.7: Cenários: cenário personalizado salvo sozinho, até 5 cenários com nome e três grades (área × distância, vento ×
  margem, área × preço cobrado) com ✓ ● ▲ além da cor.
- T5.9/T5.10: situação do serviço (orçar, aprovar, começar, concluir, fechar, cancelar, reabrir) com motivo quando precisa e
  regras por papel, duplicar, arquivar, excluir rascunho e histórico.
- Conferência do serviço de exemplo (200 ha, 45 km, 1 drone): sugerido R$ 119,32/ha, adotado R$ 120,00, custo total
  R$ 10.780,94, lucro do dono R$ 6.061,80 e margem 25,26%, nos testes de ponta a ponta.
- Revisão de design: `docs/capturas/F5/` (autocrítica no README).

### F4 – Cadastros (concluída)
- Plano e revisão de design aprovados (`docs/F4-PLANO.md`: 12 decisões, recomendações seguidas).
- T4.1: migração `cadastros` com `org_settings`, `drones` (até 3, por lugar), `batteries` (kit por drone), `generators`,
  `vehicles`, `mapping_drones`, `ppe_items`, `support_gear`, `clients` e `properties`:
  - RLS: todos da empresa leem; titular/admin gravam parâmetros e equipamentos; qualquer membro edita clientes;
  - sem DELETE pela API (exclusão suave), `CHECK` em todo divisor (nunca zero), limites de 3 drones e 40 EPIs/apoios;
  - chaves compostas: kit e propriedade nunca apontam para outra empresa;
  - busca sem acento (`search_name`), auditoria de parâmetros e de remoções (sem nomes), arquivo de desfazer;
  - `070-cadastros.test.sql` (66 verificações; estragar o limite de drones faz o teste falhar).
- T4.8: regras dos formulários em `src/domain/cadastros/` (parâmetros, equipamentos, clientes, propriedades):
  - nenhum campo divisor aceita 0 (testado em todos os formulários de equipamento);
  - com custo fixo no mês, horas faturadas < 1 é erro e < 20 é aviso com o custo por hora; impostos + piloto + margem que
    deixam menos de 5% do preço é erro (1 piloto) ou aviso (2 pilotos);
  - 18 mensagens novas em `cadastros.errors` e 2 avisos; `tooLarge` agora diz o limite;
  - o motor passa a exportar `computeSettingsDerived`, `computePriceFactors`, `computeEquipmentCosts` (só leitura, sem mudar versão);
  - 4 ações novas de auditoria registradas no código e conferidas contra o banco.
- T4.2: tela **Parâmetros da empresa** (`/mais/parametros`), com a "conta armada" ao lado:
  - seis seções na ordem da planilha; a empresa nova começa com os 16 exemplos marcados como "exemplo" e com os nomes dos
    10 custos fixos; o valor deixa de ser exemplo quando muda ou quando a pessoa toca em "Manter este valor";
  - a conta (custo fixo por hora; "de cada R$ 100 cobrados": impostos, piloto, margem e o que sobra para os custos) muda
    enquanto a pessoa digita e destaca as linhas que o campo em foco alimenta; no celular fica numa barra fixa com o botão
    de salvar e abre inteira numa folha;
  - botão "Salvar parâmetros" (só titular e admin; os outros só leem), aviso ao sair com mudanças, resumo de erros no topo,
    conflito entre aparelhos ("Ver a versão nova" ou "Salvar as minhas por cima");
  - ação `saveSettingsAction` valida de novo no servidor, só remove marcas de exemplo (nunca coloca) e grava auditoria sem valores;
  - o motor ganhou `priceFromCost` (mesma conta de antes, só exposta para a tela); versão e casos de ouro não mudaram;
  - testes: unidade (formulário, seções, marcas de exemplo) e 5 de ponta a ponta, entre eles "a conta muda em menos de
    100 ms com a CPU 4× mais lenta"; o motor e o formulário somam 9,8 kB comprimidos no navegador.
- T4.4: modelos de drone com fonte (`src/domain/presets/`, `docs/PRESETS-FONTES.md`): T70P, T50, T40, T25, Mavic 3 Enterprise e
  Mavic 3 Multispectral, lidos nas páginas oficiais da DJI em 11/12/2026:
  - cada número guarda o link, a data e a frase da página que o mostra; tudo "a confirmar com o fabricante";
  - o modelo preenche só o nome e o tanque; a faixa de pulverização vira dica (o fabricante diz que depende da lavoura);
    velocidade, autonomia e ciclos da bateria não são publicados e continuam como exemplo; preço nunca entra;
  - a página do T25 se contradiz na capacidade da bateria (15.000 × 30.000 mAh): fica em branco e registrado;
  - testes: fonte oficial em https, número com frase da página, nenhum preço, e o formulário aceita o modelo com os exemplos.
- T4.3 (1/3): motor 1.1.0 com `explainEquipment` (só leitura): as linhas de cada equipamento com o limite que valeu (uso ou
  tempo; ciclos ou calendário) e a base da conta; as linhas somam o total em todos os 59 casos de ouro; nenhum valor mudou
  (mesma impressão digital da 1.0.0).
- T4.3 (2/3 e 3/3): tela Equipamentos em `/mais/equipamentos`, com 7 abas que são rotas (Drones, Baterias, Gerador, Veículo,
  Mapeamento, EPIs, Apoio):
  - formulário único de equipamento (`EquipmentForm`): valores de exemplo marcados, "Manter este valor", conta ao vivo ao
    lado (no celular, na barra de baixo), Salvar explícito, aviso ao sair com mudanças e conflito entre aparelhos;
  - drones: lista com custo por hora e "N valores de exemplo" / "Revisado"; "Cadastrar drone" escolhe o modelo (4 da DJI com
    fonte e data, ou "Outro modelo"), até 3 drones, remover com desfazer por 10 s; o tanque que veio do modelo mostra
    "A confirmar" e a faixa do fabricante aparece como dica (aviso se passar dela);
  - baterias (um kit por drone), gerador e drone de mapeamento com "Não tenho", veículo (obrigatório);
  - EPIs e Apoio: lista com o custo de cada item, total, limite de 40, "Começar pela lista da planilha";
  - só titular e administrador editam; membro só vê;
  - o drone de exemplo dá R$ 320,00 por hora e a bateria R$ 11,67 por ciclo, iguais à planilha (teste E2E);
  - teste do banco (070) não depende mais de linhas de outras empresas no registro de auditoria.
- T4.5: Clientes e propriedades em `/clientes` e `/clientes/[id]`:
  - lista com busca no servidor, sem diferença de acento e de maiúscula, por nome ou cidade ("joao" acha "João");
    estados "nenhum cliente ainda" e "nenhum cliente com “busca”" (com "Cadastrar “busca”" já com o nome);
  - cadastrar cliente só com o nome (telefone, e-mail, CPF/CNPJ, cidade/UF e observações são opcionais; CPF/CNPJ e e-mail
    validados); editar, remover com desfazer por 10 s; telefone e e-mail viram links de ligar e escrever;
  - propriedades dentro do cliente: nome, município e UF (já vêm do cliente), área, coordenadas opcionais com "Usar minha
    localização" (GPS do aparelho, sem serviço externo) e "Ver no mapa" por link `geo:`;
  - qualquer membro cadastra e edita (decisão 9); a RLS já garantia isso no banco;
  - a coluna "Último serviço" da lista fica para a F5, quando houver serviço para mostrar.
- T4.6: checklist de configuração no Início ("Faltam 3 passos para orçar com precisão"):
  - lista de status (não é sequência): Parâmetros, Drones e baterias, Gerador e veículo, EPIs e apoio, e Drone de
    mapeamento só para quem faz mapeamento; cada linha mostra "N valores de exemplo", "Nada cadastrado" ou "Tudo revisado" e
    leva ao lugar certo; "Não tenho" conta como pronto;
  - um passo só fica pronto sem nenhum valor de exemplo; com tudo pronto vira "Cadastros completos";
  - decisão a confirmar: o apoio pode ficar vazio (nem toda empresa tem reboque), mas é preciso pelo menos um EPI;
  - a tela Mais mostra o mesmo em cada linha ("Tudo revisado", "16 valores de exemplo", "3 passos pendentes");
  - corrigido: salvar o kit de baterias dava erro, porque a gravação filtrava por uma coluna que o kit não tem
    (`deleted_at`); agora o kit grava e atualiza, com teste E2E.
- Revisão de design da F4 (CLAUDE.md §7.2): 72 capturas em `docs/capturas/F4/` (360, 768 e 1280 px) e autocrítica em
  `docs/capturas/F4/README.md`; ajustes: aba ativa visível no celular, selos de exemplo menos repetidos nos EPIs, vazios
  sem título duplicado, "Remover cliente" no fim da página, custo esmaecido na barra de salvar com campo inválido.
### F3 – Motor de cálculo (concluída em 11/12/2026, PR #11)
- Plano aprovado (`docs/F3-PLANO.md`), ADR-0017 e `docs/GLOSSARIO.md`; `fast-check` instalado só para testes.
- T3.8: `pnpm gen:golden` gera 59 casos de ouro a partir da planilha:
  - o caso padrão;
  - 16 combinações por pares das opções;
  - 4 extremos de área, distância e vento;
  - 24 sorteios com semente fixa;
  - 5 bordas: tanque limita, abaixo da margem, divisor mínimo, zero baterias, sem drone;
  - 8 de previsto × realizado;
  - a área zero.

  Os casos guardam o valor de todas as 1.458 fórmulas. Antes de gravar, o gerador confere que o caso padrão bate com o próprio Excel (1.060 células).
  O CI roda `pnpm gen:golden --check`, e o lint impede o motor de ler disco ou importar os casos de ouro.
- T3.1: entradas do motor:
  - tipos em `src/engine/types.ts`: Parâmetros, Equipamentos, serviço (Antes/Durante/Após/Compras), Cenários e
    fechamento (diário, dados do app, imprevistos);
  - schemas Zod em `src/domain/calc`: unidade, limites (RISCOS-CALCULO §B), marca de exemplo e de premissa;
  - valores de exemplo iguais aos da planilha;
  - rótulos e ajuda de cada campo herdados das notas da planilha (`calcFields`), sem citar Hilux nem T70P;
  - códigos de erro com texto (`calcErrors`).

  Os testes conferem o seguinte:
  - os schemas produzem exatamente os tipos do motor;
  - os 59 casos de ouro passam, menos os 3 que o produto bloqueia de propósito (área 0, nenhum drone, zero baterias).
- T3.2: `engine/equipment` e `engine/settings`: custo por hora de cada drone, bateria por ciclo, energia por sortie,
  gerador por hora, veículo por km, drone de mapeamento por hora, EPIs por pessoa/dia e apoio por dia de campo,
  além do rateio do custo fixo e das deduções do preço. As 99 células de Parâmetros e Equipamentos batem com a planilha
  nos 59 casos de ouro. O teste de ouro agora compara célula a célula, conforme o mapa `__fixtures__/cell-map.ts`.
- T3.3: `engine/productivity`: o motor agora calcula:
  - por drone: tanque × bateria, sorties por hora, gargalo de recarga e produtividade de campo;
  - a divisão da área entre os drones, proporcional à produtividade de cada um;
  - horas de campo com paradas por clima e dias de campo (`ROUNDUP` com a mesma tolerância da planilha);
  - energia, horas e diesel do gerador, e as conferências de potência e de seleção de drones.

  As 75 células de 2-DURANTE (blocos 2.2 e 2.3) e as horas de mapeamento batem com a planilha nos 59 casos.
- T3.4: `engine/stages` calcula os custos das etapas Antes (22 linhas), Durante (12) e Após (9), além de Compras.
  - Cada linha é dividida pelo que a faz crescer: hectare, hora de campo, dia, viagem, km, fixo ou viagem extra.
  - Cada linha recebe uma das 22 categorias de Resultado, conferida contra a coluna J da planilha.
  - Também saem daqui a equipe e o deslocamento, a calda e os produtos, os custos de cada drone, o monitoramento,
    o rateio dos custos fixos, o previsto da lista de compras e os totais por categoria.
  - Todas as fórmulas de 1-ANTES, 2-DURANTE e 3-APÓS, e o previsto de Compras, batem com a planilha nos 59 casos.
  - As células em branco das tabelas de resumo dão 0 no motor.
- T3.5: `engine/pricing` calcula a aba Resultado.
  - Preço: custo direto, contingência, preço mínimo e sugerido "por dentro" (divisor mínimo de 5%), por ha, por hora
    de voo e por hora de campo.
  - Preço adotado: o sugerido arredondado para cima quando o preço de mercado é 0 (ADR-0010).
  - Ganho do piloto nas três bases e lucro do dono.
  - Situação: prejuízo, abaixo da margem ou OK, com a folga de 0,01 ponto da planilha.
  - Pagamento por pessoa, indicadores e as 22 categorias com a conferência de centavos.
  - Totais por direcionador, que alimentam os Cenários.
  - Também calcula as frações do preço que estão em Parâmetros (B18, B56 a B58).

  Resultado e Parâmetros batem inteiros com a planilha nos 59 casos.
- Correção no mapa de ouro: o comentário de `TEXT_ONLY` tinha sumido numa edição da T3.4 (sem efeito nos testes).
- T3.6: `engine/scenarios` calcula a aba Cenários.
  - Cenário personalizado e teste de integridade (o motor de cenários refaz o custo direto).
  - Três grades: área × distância, vento × margem e área × preço de mercado.
  - As 178 células batem com a planilha nos 59 casos, com duas correções aprovadas pelo dono (ADR-0018):
    - na grade de preço de mercado com a base "Lucro", o prejuízo é todo do dono, como no Resultado;
    - o lucro do cenário personalizado é o lucro real quando o divisor do preço bate no piso de 5%.
  - Sem base (área 0 ou zero horas de campo), as taxas dão 0 em vez de erro.
- T3.7 (1/2): `engine/closing` calcula o fechamento do serviço.
  - Diário de campo e Imprevistos (por categoria e sem categoria).
  - Dados do app: calda e produto por aplicação, médias que ignoram campos vazios, vento máximo e conferência dos
    hectares com o diário.
  - Realizado de Compras e Previsto × Realizado:
    - fatores reais;
    - operação;
    - as 22 categorias reescalonadas pelos fatores ou pelo valor real digitado;
    - imprevistos, folga da contingência e resultado financeiro real;
    - custo de um dia a mais.
  - As 457 células de fechamento batem com a planilha nos 59 casos.
- T3.7 (2/2): `engine/documents` calcula os números da proposta (Orçamento) e do Relatório final.
  - O realizado vem do app, e na falta dele do diário.
  - Também calcula hectares por hora de voo, as aplicações visíveis e os dias a mais.
  - O Relatório interno mostra os números do fechamento.
  - Com isso, todas as 1.458 células de fórmula da planilha estão cobertas:
    - 1.358 batem com o motor nos 59 casos;
    - 100 só montam texto de documento (F6/F8) e estão listadas uma a uma, com o motivo.

    Um teste novo falha se alguma célula ficar de fora.
- `computeJob` em `engine/index.ts`: calcula o serviço inteiro numa chamada.
  - Cenários e fechamento são opcionais.
  - Os testes de ouro passam a usar essa função.
- T3.9: 10 testes de propriedade com fast-check, cada um com 200 entradas sorteadas dentro dos limites do formulário (um teste em `src/domain/calc` confere que elas passam nos schemas). O que eles garantem:
  - nenhum número sai NaN ou infinito;
  - a mesma entrada dá sempre o mesmo resultado;
  - categorias, direcionadores e cenários refazem o custo direto;
  - a receita fecha em deduções + custo + piloto + lucro do dono;
  - o preço sugerido cobre o custo;
  - os dias de campo cobrem as horas;
  - a área dividida entre os drones soma a área do serviço;
  - mais área ou mais distância nunca baixam o custo;
  - um fechamento sem dados reais repete o previsto;
  - o cenário personalizado com os dados do serviço dá o preço do Resultado.
- O CI roda os testes com cobertura e falha se o motor (`src/engine`) ficar abaixo de 95%.
- T3.10: `explainCosts` ("Por que este valor?") dá a receita de cada uma das 43 linhas de custo em dados.
  - Cada linha é uma soma de parcelas, e cada parcela é um produto de fatores (valor, unidade e o que é).
  - Quando uma opção do serviço zera a linha, a explicação diz qual opção foi.
  - O texto fica em `messages/pt-BR.json` (`calcExplain` e 8 unidades novas).
  - Um teste confere, nos 59 casos de ouro e em 200 entradas sorteadas, que as parcelas refazem o total de cada linha.
  - Outro teste monta o texto do caso padrão em `src/domain/calc/__snapshots__/explicacao-caso-padrao.md`, para revisão.
- T3.11: motor na versão **1.0.0**.
  - Tempo do cálculo completo (cenários e fechamento):

    | Onde | Caso padrão | Caso máximo |
    | --- | --- | --- |
    | Node | 0,2 ms | 0,4 ms |
    | Edge | 0,2 ms | 0,4 ms |
    | Edge com a CPU 6× mais lenta (celular fraco) | 1,4 ms | 2,9 ms |

    O caso máximo tem 3 drones e todas as listas no limite do formulário. O pior lote medido foi 3,1 ms, abaixo do limite de 5 ms.
  - `pnpm bench:engine` refaz a medição.
  - No CI, um teste falha se o cálculo passar de 5 ms.
  - Regra de versão, escrita no `engine/index.ts`:
    - MAJOR: muda um valor calculado;
    - MINOR: saída nova;
    - PATCH: mesmos resultados.
  - Um teste guarda a impressão digital dos resultados dos 59 casos de ouro para cada versão. Ele falha se um resultado mudar sem a versão subir.
- T3.12: `docs/MOTOR.md` explica o motor:
  - funções com o nome em português;
  - ordem do cálculo;
  - regras herdadas da planilha;
  - as 3 diferenças do ADR-0018;
  - o que cada um dos 70 `IFERROR` vira;
  - testes e desempenho;
  - como mudar uma regra.
- T3.12: dois documentos gerados e conferidos pelo CI:
  - `docs/motor/relatorio-ouro.md`: 79.993 comparações nos 59 casos, todas batendo, com diferença máxima de 2,2e-16;
  - `docs/motor/mapa-celulas.md`: cada uma das 1.458 células de fórmula, com o valor do motor ou o motivo de ficar fora.
- As regras de comparação dos testes de ouro foram para `__fixtures__/compare.ts`, compartilhadas com o relatório.

### F2 – Autenticação e multiempresa (11/12/2026) · concluída
- Plano aprovado (`docs/F2-PLANO.md`) e ADR-0016.
- T2.2 + T2.9: tabelas `profiles`, `organizations`, `memberships`, `invitations`, `audit_log`, `legal_acceptances` e limite de tentativas,
  todas com RLS; funções `create_organization`, `accept_invitation`, `rate_limit_hit`, `my_sessions`; bucket privado de logotipos;
  89 testes pgTAP (cobertura de RLS, isolamento A × B, regras); seed com 2 contas locais; job de CI "RLS e E2E".
- T2.1a: clientes Supabase no servidor com cookie `httpOnly` (verificado), `proxy.ts` renova a sessão, limita a 30 dias e protege
  as rotas; `requireUser`, `requireMember`, `requireRecentLogin`; `next=` só aceita caminho interno; chaves novas do Supabase;
  CSP sem o Supabase em `connect-src`; lint impede a chave secreta fora de `src/server`.
- T2.6: limite de tentativas por ação (login, cadastro, código, recuperação, convite, exportação, reautenticação), contado no
  Postgres com e-mail/IP só em hash; Turnstile (invisível, chaves de teste no local/CI) e `frame-src` da Cloudflare na CSP.
- T2.1b: telas Entrar (senha), Entrar com código (link + 6 dígitos), Criar conta (aceite dos termos gravado com versão),
  Confira seu e-mail, Recuperar senha, Senha nova, Confirmar link (botão, para robôs de e-mail não gastarem o token),
  Link vencido, Termos e Privacidade (texto provisório); e-mails do Supabase em pt-BR; política de senha (10+ caracteres e
  senhas óbvias recusadas); mensagens que não revelam se o e-mail tem conta; Google pronto e oculto até haver credencial.
- T2.3: onboarding em 3 passos (`/boas-vindas`: empresa, estado, serviços), com a URL acompanhando o passo (o "voltar"
  do celular volta um passo) e nada perdido ao voltar; CNPJ/CPF opcional com dígito conferido, incluindo o **CNPJ
  alfanumérico** (IN RFB nº 2.229/2024; migração que libera letras no banco); logotipo PNG/JPG/WebP até 2 MB, conferido
  pelos bytes no servidor, com prévia no cabeçalho da proposta; aceite dos termos pedido aqui para quem entrou pelo Google;
  limite de 10 empresas novas por pessoa por dia; empresa ativa em cookie httpOnly.
- Correção (T2.1b): com a caixa dos termos desmarcada, o Criar conta mostrava um código interno em vez do texto do erro.
- T2.5: casca ligada aos dados reais: exige login e empresa (sem empresa, vai para o onboarding), nome da empresa ativa
  no topo e na lateral, troca de empresa (na lateral no computador; em Mais no celular) conferida no servidor, "Conta" com
  o e-mail; teste automático que exige que toda ação do servidor comece conferindo login/permissão (exceções listadas
  uma a uma) e que `"use server"` só exista em `src/server/actions`.
- T2.8: auditoria completa. O servidor grava login, saída e troca de senha (com IP); gatilhos no banco gravam alteração
  da empresa (quais campos), mudança de papel, saída da empresa e convite criado/cancelado, mesmo se feitos direto pela API
  (autor = quem fez; sem e-mail no registro). Apagar empresa ou conta não gera ruído. Teste que mantém a lista de ações
  do código igual à do banco.
- T2.4: equipe e convites (`/mais/equipe`): lista da equipe com e-mail e papel (função que só responde para membros da
  empresa), "Convidar pessoa" (titular/admin) com o link na hora e "Copiar link", convites pendentes com "Gerar link novo"
  (o antigo para de valer) e "Cancelar convite". Envio de e-mail atrás de uma interface: local cai no Mailpit; fora do
  local fica desligado (nenhum envio real). Tela `/convite/[token]` com os estados (sem conta, outro e-mail, vencido,
  cancelado, usado); quem cria conta pelo convite volta para ele depois de confirmar o e-mail (o destino vai no link do
  e-mail), e "Sair" na tela do convite volta para ela.
- T2.7: Minha conta (`/mais/conta`, também no "Conta" da lateral e em Mais): nome, trocar e-mail (link nos dois e-mails),
  trocar senha, aparelhos conectados (navegador, sistema, último uso com hora; "Sair" de um aparelho ou de todos os outros),
  baixar meus dados (JSON) e excluir conta (digitando o e-mail; empresa só da pessoa vai junto; se houver outras pessoas,
  pede para passar a posse antes; auditoria fica anonimizada). Trocar e-mail ou senha, baixar dados e excluir pedem
  confirmação (senha ou código por e-mail) se o último login passou de 10 minutos. Correção no banco: quem já tinha
  convidado ou aceitado convite não conseguia excluir a conta.
- Correção: o aviso de erro dos formulários, vazio, abria um vão acima do primeiro campo em todas as telas.
- Correção: não havia como sair da conta dentro do app. Agora há "Sair da conta" no fim de Mais e "Sair deste aparelho" em Minha conta.
- Revisão de design (capturas): o anti-robô invisível abria um vão antes do botão principal; em Criar conta, a senha
  fraca só era apontada depois de marcar os termos (agora os dois erros aparecem juntos, com alerta nos requisitos que
  faltam); as contagens "mandar de novo em N s" viraram texto comum em vez de botão apagado, difícil de ler no sol.
- T2.10: testes ponta a ponta com Playwright (`pnpm e2e`): jornada completa de conta nova (cadastro → confirmação pelo
  e-mail no Mailpit → onboarding → sair → entrar → recuperar senha → senha antiga recusada, nova aceita), rotas do app
  exigem login, e isolamento entre empresas visto de fora (cookie de empresa adulterado no app; leitura, alteração e
  inserção na empresa da outra conta pela API). Rodam no job "RLS e E2E" do CI com build de produção.
- Capturas 360/768/1280 de todas as telas da F2 e do erro mais comum de cada formulário (`docs/capturas/F2/`, script
  `scripts/capturas-f2.mjs`), autocrítica em `docs/F2-REVISAO.md` e relatório de RLS em `docs/relatorios/F2-RLS.md`.
### F1 – Fundação (10/12/2026) · concluída
- T1.1 Next.js 16.5 + TS strict + pnpm, ESLint (fronteira do motor testada), Prettier, Husky/lint-staged, Vitest.
- T1.2 Workflow de CI e Dependabot; repositório no GitHub (público, ADR-0015), CI verde e `main` protegida exigindo o check "CI".
- T1.3 Supabase CLI, migração inicial, seed e scripts `db:*`; banco local verificado (`db:start` e `db:reset`).
- T1.4 Tokens do DESIGN.md em CSS, cores padrão do Tailwind removidas, fontes OFL com `tnum` verificado, script de contraste (33 pares).
- T1.5 Componentes base no visual do DESIGN.md (campo amarelo, campo numérico pt-BR, selos, carimbo, estados).
- T1.6 Casca: barra inferior, lateral fixa, topo com preço/ha e estado de salvamento, seletor de empresa.
- T1.7 Formatação pt-BR e leitor de números com testes; catálogo `messages/pt-BR.json`.
- T1.8 404, erro, carregando, ícone, robots, cabeçalhos de segurança e CSP com nonce por requisição (ADR-0014).
- T1.9 Galeria `/dev/ui` (só em desenvolvimento).
- T1.10 RUNBOOK (local; staging adiado). T1.11 Capturas 360/768/1280 em `docs/capturas/F1/` (aprovadas) e `docs/CONTRASTE.md`.
### F0 – Descoberta (10/12/2026)
- Repositório criado com o pacote de prompts (CLAUDE.md, docs, fases, reference).
- T0.1–T0.2: entendimento, riscos e perguntas abertas.
- T0.3: arquitetura (Mermaid) e ADRs 0001–0009.
- T0.4: modelo de dados (ERD) e mapa de 42 telas.
- T0.5: backlog com estimativas e caminho crítico.
- T0.6: riscos de cálculo (3 decisões pendentes, 8 validações contra divisão por zero, 12 premissas).
- ADRs 0010–0012: preço adotado arredondado, área obrigatória, uso de cores por contraste; até 3 drones por serviço.
- T0.7: nome e 2 logotipos provisórios, licenças de fontes, contraste medido dos tokens.
