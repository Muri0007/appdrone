# DOMINIO.md – Como a calculadora funciona (especificação de negócio)

> Copie para `docs/DOMINIO.md`. Complementa `reference/formulas-por-aba.md` (fórmula célula a célula).
> Se este resumo e a planilha divergirem, **vale a planilha**; avise-me da divergência.

## 1. Visão geral
Uma empresa presta serviço de **pulverização** (e opcionalmente **mapeamento/monitoramento**) com drones agrícolas (ex.: DJI Agras T70P,
mapeamento com Mavic Enterprise). O serviço tem 3 etapas e um fechamento:

1. **ANTES** – dados do serviço, equipe, deslocamento, visita técnica, planejamento/documentos, mapeamento prévio da área.
2. **DURANTE** – produtividade real por drone, ciclos de bateria, energia, gerador, dias de campo, depreciação, EPIs, apoio, alimentação.
3. **APÓS** – limpeza, embalagens/sobras, relatório, monitoramento pós-aplicação, rateio dos custos fixos.
4. **Fechamento** – previsto × realizado (com dias a mais, imprevistos e compras reais), relatório final e lucro.

Saídas: custo total, **preço por hectare**, **preço por hora de voo**, lucro do dono, margem, cenários, orçamento imprimível, relatórios.

## 2. Entidades (glossário)
| Termo | Significado |
|---|---|
| Parâmetros do negócio | Preços de combustível/energia, pagamento de pessoas, hospedagem, capital, custos fixos mensais, impostos e margem. Valem para a empresa toda. |
| Equipamentos | Até 3 drones de pulverização (+ baterias), gerador, veículo, drone de mapeamento, tabela de EPIs, equipamentos de apoio. Cadastro único, reaproveitado em todo serviço. |
| Serviço (job) | Um trabalho para um cliente/propriedade/talhão. Tem as 3 etapas, compras, imprevistos, diário de campo, dados do app e fechamento. |
| Auxiliar | Paga **por diária** (valor diferente para dia de campo e dia de viagem) + encargos opcionais. 1 ou 2 no serviço. |
| Piloto | Recebe **porcentagem** (cada piloto) sobre uma base escolhida: `Receita bruta`, `Receita sem impostos` ou `Lucro`; opcionalmente diária fixa garantida. 1 ou 2 no serviço. |
| Sortie | Um voo (um tanque/bateria). Produtividade = sorties/hora × ha/sortie, limitada por tanque, bateria, tempo em solo e recarga (gargalo). |
| Categoria de custo | 22 categorias (ver planilha) que classificam cada custo para o previsto × realizado. A soma por categoria **sempre** fecha com o custo direto. |
| Imprevisto | Lançamento livre durante o serviço (água, comida, combustível, conserto, diárias extras, pedágio/frete/hospedagem, outros). |
| Diário de campo | Uma linha por dia: data, hectares, horas de voo, ciclos, equipe, observações. Base do "realizado". |
| Dados do app | Uma linha por aplicação (dia/talhão/produto): dose, calda L/ha, área, voos, horas, altura, velocidade, faixa, temperatura, umidade, vento. Alimenta o relatório ao agrônomo. |

## 3. Fluxo de cálculo (alto nível)
1. **Equipamentos → custos unitários**: depreciação por hora = MAX(por horas de vida útil, por anos); custo de capital; seguro e reserva;
   custo de bateria por ciclo = preço ÷ MIN(ciclos × aproveitamento, anos × ciclos/ano); energia por sortie; custo do gerador por hora;
   custo do veículo por km; EPIs rateados por dia de campo.
2. **Produtividade por drone**: tempo de voo por tanque e por bateria (vale o menor) → ha por sortie; duração do ciclo (voo + solo);
   sorties/hora pedidas × sorties/hora que a recarga entrega (gargalo); produtividade em ha/h; divisão da área entre drones proporcional à produtividade.
3. **Tempo e dias**: horas de campo = pulverização + mapeamento; perda por vento/clima; `dias = ROUNDUP(horas / horas úteis por dia)`;
   horas por hectare incluindo mapeamento (`hha`).
4. **Matriz de custos por etapa** (colunas por item): total, por ha, por hora de campo, por dia, por viagem (pedágio), por km, fixo, viagens extras, categoria.
5. **Custo direto** = ANTES + DURANTE + APÓS (+ compras da aba Compras).
6. **Custo total** = custo direto × (1 + contingência%).
7. **Preço "por dentro"**: `preço = custo_total ÷ divisor`, com
   `divisor = MAX(0,05; 1 − (impostos + inadimplência + taxas + custo financeiro) − parte_piloto − margem_usada)`.
   - `parte_piloto`: base Receita bruta → `pil_tot`; Receita sem impostos → `pil_tot × (1 − imposto)`; Lucro → 0.
   - `margem_usada`: base Lucro → `margem ÷ (1 − pil_tot)`; senão `margem`.
   - `pil_tot = MIN(% do piloto × nº de pilotos; 0,9)`.
8. **Resultado**: preço por hectare, por hora de voo, lucro líquido do dono, margem real, situação (OK/ALERTA).
9. **Cenários**: motor `eng(área, distância, perda por vento, margem)` que reproduz o custo direto a partir de custos unitários;
   grades: área × distância, vento × margem, margem do dono se cobrar o preço de mercado (área × preço).
10. **Previsto × Realizado**: fatores `fa_ha`, `fa_h`, `fa_d`, `fa_v` reescalam custos previstos pelos hectares, horas, dias e viagens reais;
    soma compras reais e imprevistos; recalcula diárias dos dias a mais; compara por categoria; receita real = preço × ha reais
    (ou valor faturado informado); lucro e margem reais; custo de um dia a mais.
11. **Documentos**: Orçamento (cliente, sem custos internos), Relatório final (agrônomo + dono, sem custos internos), Relatório interno (custos e lucro).

## 4. Invariantes que viram testes automáticos
- `soma(custo por categoria) == custo direto` (diferença exatamente 0, tolerância numérica 1e-9).
- Motor de cenários com os dados do serviço atual reproduz o custo direto da aba Resultado (diferença 0).
- Sem nada lançado no diário/compras/imprevistos: **realizado == previsto**.
- Aumentar dias de campo nunca reduz o custo; aumentar margem nunca reduz o preço; preço ≥ custo total quando margem ≥ 0.
- Divisor do preço nunca < 0,05. Porcentagem total dos pilotos ≤ 90%.
- Zero hectares, zero drones ativos, zero baterias e campos vazios não geram `NaN`/`Infinity` (mostrar mensagem de campo obrigatório).

## 5. Regras de produto importantes
- Campos amarelos = entradas; tudo o mais é calculado e **somente leitura**.
- Valores iniciais da planilha são **exemplos** (rotular "exemplo"); no produto, o onboarding leva o usuário a substituí-los.
- Compras: itens com `Sim/Não` (entra ou não no custo), base `Por pessoa/dia`, `Por dia`, `Por serviço`, categoria; cada compra tem previsto e realizado.
- Pagamento de pessoas: auxiliar por diária (campo × viagem) + encargos; piloto por % (modelo real do negócio do usuário).
- O relatório ao cliente nunca mostra custo interno, margem ou ganho do piloto.
- Dados vindos do aplicativo do drone (DJI SmartFarm/Agras, CSV) devem poder ser importados; digitação manual continua existindo.

## 6. Casos de ouro (golden tests)
Gerar com `reference/interpretador-de-formulas.js` + `reference/modelo-excel.json` (oráculo):
1. Cenário padrão da planilha (valores de exemplo): comparar TODAS as células de fórmula com o valor em cache.
2. 30+ cenários variando: área (5 a 5.000 ha), distância (0–600 km), nº de drones (1–3), pilotos (1–2), auxiliares (0–2),
   base do piloto (3 opções), perda por vento (0–40%), mapeamento on/off, visita técnica on/off, volta diária on/off.
3. Previsto × realizado: diário com dias a mais, compras reais, imprevistos em todas as categorias.
Salvar entradas e saídas em `src/engine/__fixtures__/*.json` com um script reproduzível (`pnpm gen:golden`).
