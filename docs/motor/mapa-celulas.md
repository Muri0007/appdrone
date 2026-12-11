# Mapa das células da planilha no motor

Gerado por `src/engine/motor-docs.test.ts` a partir do mapa usado pelos testes de ouro (`src/engine/__fixtures__/cell-map.ts`).
Cada célula de fórmula aparece com o valor do resultado de `computeJob` que a reproduz. As células de texto de documento aparecem com o motivo.

## Parâmetros

| Célula | Linha | No motor |
| --- | --- | --- |
| B18 | Porcentagem total dos pilotos neste serviço | `pricing.factors.pilotsSharePct` |
| B42 | Total de custos fixos mensais | `settings.monthlyFixedTotal` |
| B44 | Custo fixo rateado por hora de campo | `settings.fixedCostPerFieldHour` |
| B52 | Custo financeiro do prazo | `settings.financingCostPct` |
| B55 | Soma de impostos, inadimplência, taxas e custo financeiro | `settings.deductionsPct` |
| B56 | Parte do preço que vai para o piloto (quando é % da receita) | `pricing.factors.pilotPriceSharePct` |
| B57 | Margem usada na conta do preço | `pricing.factors.pricingMarginPct` |
| B58 | Divisor do preço | `pricing.factors.priceDivisor` |

## Equipamentos

| Célula | Linha | No motor |
| --- | --- | --- |
| B19 | Depreciação por hora | `equipment.sprayDrones[0].depreciationPerHour` |
| C19 | Depreciação por hora | `equipment.sprayDrones[1].depreciationPerHour` |
| D19 | Depreciação por hora | `equipment.sprayDrones[2].depreciationPerHour` |
| B20 | Custo de capital por hora | `equipment.sprayDrones[0].capitalPerHour` |
| C20 | Custo de capital por hora | `equipment.sprayDrones[1].capitalPerHour` |
| D20 | Custo de capital por hora | `equipment.sprayDrones[2].capitalPerHour` |
| B21 | Seguro + reserva de acidentes por hora | `equipment.sprayDrones[0].insuranceReservePerHour` |
| C21 | Seguro + reserva de acidentes por hora | `equipment.sprayDrones[1].insuranceReservePerHour` |
| D21 | Seguro + reserva de acidentes por hora | `equipment.sprayDrones[2].insuranceReservePerHour` |
| B22 | CUSTO TOTAL DO DRONE POR HORA DE VOO | `equipment.sprayDrones[0].costPerFlightHour` |
| C22 | CUSTO TOTAL DO DRONE POR HORA DE VOO | `equipment.sprayDrones[1].costPerFlightHour` |
| D22 | CUSTO TOTAL DO DRONE POR HORA DE VOO | `equipment.sprayDrones[2].costPerFlightHour` |
| B43 | CUSTO DA BATERIA POR CICLO (calculado) | `equipment.sprayDrones[0].batteryCostPerCycle` |
| C43 | CUSTO DA BATERIA POR CICLO (calculado) | `equipment.sprayDrones[1].batteryCostPerCycle` |
| D43 | CUSTO DA BATERIA POR CICLO (calculado) | `equipment.sprayDrones[2].batteryCostPerCycle` |
| B44 | Energia tirada da fonte por sortie (calculado) | `equipment.sprayDrones[0].energyPerSortieKwh` |
| C44 | Energia tirada da fonte por sortie (calculado) | `equipment.sprayDrones[1].energyPerSortieKwh` |
| D44 | Energia tirada da fonte por sortie (calculado) | `equipment.sprayDrones[2].energyPerSortieKwh` |
| B56 | Depreciação por hora | `equipment.generator.depreciationPerHour` |
| B57 | Custo de capital por hora | `equipment.generator.capitalPerHour` |
| B58 | Combustível por hora | `equipment.generator.fuelPerHour` |
| B59 | CUSTO TOTAL DO GERADOR POR HORA LIGADO | `equipment.generator.costPerHour` |
| B71 | Combustível por km | `equipment.vehicle.fuelPerKm` |
| B72 | Depreciação por km | `equipment.vehicle.depreciationPerKm` |
| B73 | Custo de capital por km | `equipment.vehicle.capitalPerKm` |
| B74 | Seguro, IPVA e licenciamento por km | `equipment.vehicle.insurancePerKm` |
| B75 | Depreciação + capital + seguro por km | `equipment.vehicle.ownershipPerKm` |
| B76 | CUSTO TOTAL DO VEÍCULO POR KM | `equipment.vehicle.costPerKm` |
| B91 | Depreciação por hora | `equipment.mappingDrone.depreciationPerHour` |
| B92 | Custo de capital por hora | `equipment.mappingDrone.capitalPerHour` |
| B93 | Seguro por hora | `equipment.mappingDrone.insurancePerHour` |
| B94 | Baterias por hora de voo | `equipment.mappingDrone.batteriesPerHour` |
| B95 | CUSTO TOTAL DO MAPEADOR POR HORA DE VOO | `equipment.mappingDrone.costPerFlightHour` |
| D100 | Macacão hidrorrepelente | `equipment.ppeCostPerPersonDay[0]` |
| D101 | Luvas nitrílicas | `equipment.ppeCostPerPersonDay[1]` |
| D102 | Respirador / máscara (peça) | `equipment.ppeCostPerPersonDay[2]` |
| D103 | Filtros/cartuchos do respirador | `equipment.ppeCostPerPersonDay[3]` |
| D104 | Óculos ou viseira de proteção | `equipment.ppeCostPerPersonDay[4]` |
| D105 | Botas de borracha | `equipment.ppeCostPerPersonDay[5]` |
| D106 | Touca árabe / capuz | `equipment.ppeCostPerPersonDay[6]` |
| D107 | Avental impermeável | `equipment.ppeCostPerPersonDay[7]` |
| D108 | Protetor auricular (gerador) | `equipment.ppeCostPerPersonDay[8]` |
| D109 | Protetor solar e repelente (consumo por dia) | `equipment.ppeCostPerPersonDay[9]` |
| D110 | Boné / chapéu de proteção | `equipment.ppeCostPerPersonDay[10]` |
| D111 |  | `equipment.ppeCostPerPersonDay[11]` |
| D112 |  | `equipment.ppeCostPerPersonDay[12]` |
| B113 | CUSTO DE EPI POR PESSOA POR DIA (rateio) | `equipment.ppeDailyCostPerPerson` |
| B114 | CUSTO DA COMPRA DOS EPIs MARCADOS, POR PESSOA | `equipment.ppePurchaseCostPerPerson` |
| F118 | Reboque / carretinha | `equipment.supportCostPerFieldDay[0]` |
| F119 | Tanque IBC + bomba de abastecimento | `equipment.supportCostPerFieldDay[1]` |
| F120 | Caixas e tanques de mistura de calda | `equipment.supportCostPerFieldDay[2]` |
| F121 | Base RTK / GNSS | `equipment.supportCostPerFieldDay[3]` |
| F122 | Tablet / celular de campo | `equipment.supportCostPerFieldDay[4]` |
| F123 | Rádios de comunicação | `equipment.supportCostPerFieldDay[5]` |
| F124 | Kit de lavagem (mangueiras, bombas, baldes) | `equipment.supportCostPerFieldDay[6]` |
| F125 | Tenda, mesa e cadeiras | `equipment.supportCostPerFieldDay[7]` |
| F126 | Extintor e kit de primeiros socorros | `equipment.supportCostPerFieldDay[8]` |
| F127 | Ferramentas e peças sobressalentes | `equipment.supportCostPerFieldDay[9]` |
| F128 |  | `equipment.supportCostPerFieldDay[10]` |
| F129 |  | `equipment.supportCostPerFieldDay[11]` |
| B130 | CUSTO DE APOIO POR DIA DE CAMPO | `equipment.supportDailyCost` |

## 1-ANTES

| Célula | Linha | No motor |
| --- | --- | --- |
| B14 | Total de pessoas na equipe | `stages.travel.teamSize` |
| B16 | Dias de viagem que serão pagos | `stages.travel.paidHelperTravelDays` |
| B23 | Dias de campo (calculado na etapa Durante) | `productivity.fieldDays` |
| B24 | Viagens de ida e volta com a equipe | `stages.travel.roundTrips` |
| B25 | Km totais de estrada | `stages.travel.roadKm` |
| B26 | Horas de estrada da equipe | `stages.travel.roadHours` |
| B27 | Custo de UMA viagem ida e volta (veículo + pedágio) | `stages.travel.roundTripCost` |
| B32 | Custo de UMA viagem extra (visita ou monitoramento) | `stages.travel.roundTripCost` |
| B33 | Viagens extras no serviço (visita + monitoramento) | `stages.travel.extraTrips` |
| B46 | Horas de voo do mapeamento | `productivity.mappingFlightHours` |
| B52 | Volume total de calda | `stages.sprayVolumeL` |
| E55 | Fungicida (exemplo) | `stages.productCostPerHaByLine[0]` |
| E56 | Adjuvante / redutor de deriva | `stages.productCostPerHaByLine[1]` |
| E57 |  | `stages.productCostPerHaByLine[2]` |
| E58 |  | `stages.productCostPerHaByLine[3]` |
| E59 |  | `stages.productCostPerHaByLine[4]` |
| B60 | Custo dos produtos por hectare | `stages.productCostPerHa` |
| B64 | Veículo (Hilux) – combustível: viagens e km internos | `stages.before.lines[0].total` |
| E64 | Veículo (Hilux) – combustível: viagens e km internos | `stages.before.lines[0].byDriver.perFieldDay` |
| G64 | Veículo (Hilux) – combustível: viagens e km internos | `stages.before.lines[0].byDriver.perKm` |
| B65 | Veículo – manutenção e pneus | `stages.before.lines[1].total` |
| E65 | Veículo – manutenção e pneus | `stages.before.lines[1].byDriver.perFieldDay` |
| G65 | Veículo – manutenção e pneus | `stages.before.lines[1].byDriver.perKm` |
| B66 | Veículo – depreciação, capital, seguro e IPVA | `stages.before.lines[2].total` |
| E66 | Veículo – depreciação, capital, seguro e IPVA | `stages.before.lines[2].byDriver.perFieldDay` |
| G66 | Veículo – depreciação, capital, seguro e IPVA | `stages.before.lines[2].byDriver.perKm` |
| B67 | Pedágios, balsas e fretes | `stages.before.lines[3].total` |
| F67 | Pedágios, balsas e fretes | `stages.before.lines[3].byDriver.perTrip` |
| B68 | Hospedagem da equipe (quando não dorme na fazenda de graça) | `stages.before.lines[4].total` |
| E68 | Hospedagem da equipe (quando não dorme na fazenda de graça) | `stages.before.lines[4].byDriver.perFieldDay` |
| B69 | Auxiliares – diárias dos dias de campo | `stages.before.lines[5].total` |
| E69 | Auxiliares – diárias dos dias de campo | `stages.before.lines[5].byDriver.perFieldDay` |
| B70 | Auxiliares – diárias dos dias de viagem | `stages.before.lines[6].total` |
| H70 | Auxiliares – diárias dos dias de viagem | `stages.before.lines[6].byDriver.fixed` |
| B71 | Pilotos – diária fixa garantida (se houver) | `stages.before.lines[7].total` |
| E71 | Pilotos – diária fixa garantida (se houver) | `stages.before.lines[7].byDriver.perFieldDay` |
| B72 | Planejamento (horas × valor da hora fora do campo) | `stages.before.lines[8].total` |
| H72 | Planejamento (horas × valor da hora fora do campo) | `stages.before.lines[8].byDriver.fixed` |
| B73 | Visita técnica prévia – viagem | `stages.before.lines[9].total` |
| I73 | Visita técnica prévia – viagem | `stages.before.lines[9].byDriver.extraTrips` |
| B74 | Visita técnica prévia – horas no local | `stages.before.lines[10].total` |
| H74 | Visita técnica prévia – horas no local | `stages.before.lines[10].byDriver.fixed` |
| B75 | Autorizações e taxas (SARPAS e outras) | `stages.before.lines[11].total` |
| H75 | Autorizações e taxas (SARPAS e outras) | `stages.before.lines[11].byDriver.fixed` |
| B76 | Receituário agronômico / ART | `stages.before.lines[12].total` |
| H76 | Receituário agronômico / ART | `stages.before.lines[12].byDriver.fixed` |
| B77 | Seguro adicional do serviço | `stages.before.lines[13].total` |
| H77 | Seguro adicional do serviço | `stages.before.lines[13].byDriver.fixed` |
| B78 | Mapeamento (Mavic Enterprise) – voo | `stages.before.lines[14].total` |
| C78 | Mapeamento (Mavic Enterprise) – voo | `stages.before.lines[14].byDriver.perHa` |
| B79 | Mapeamento – processamento e análise | `stages.before.lines[15].total` |
| C79 | Mapeamento – processamento e análise | `stages.before.lines[15].byDriver.perHa` |
| B80 | Mapeamento – entrega e licença de software | `stages.before.lines[16].total` |
| H80 | Mapeamento – entrega e licença de software | `stages.before.lines[16].byDriver.fixed` |
| B81 | Água da calda | `stages.before.lines[17].total` |
| C81 | Água da calda | `stages.before.lines[17].byDriver.perHa` |
| B82 | Produtos (defensivos e adjuvantes) fornecidos por você | `stages.before.lines[18].total` |
| C82 | Produtos (defensivos e adjuvantes) fornecidos por você | `stages.before.lines[18].byDriver.perHa` |
| B83 | Compras – alimentação e água da equipe (aba Compras) | `stages.before.lines[19].total` |
| E83 | Compras – alimentação e água da equipe (aba Compras) | `stages.before.lines[19].byDriver.perFieldDay` |
| H83 | Compras – alimentação e água da equipe (aba Compras) | `stages.before.lines[19].byDriver.fixed` |
| B84 | Compras – materiais e itens da fazenda (aba Compras) | `stages.before.lines[20].total` |
| E84 | Compras – materiais e itens da fazenda (aba Compras) | `stages.before.lines[20].byDriver.perFieldDay` |
| H84 | Compras – materiais e itens da fazenda (aba Compras) | `stages.before.lines[20].byDriver.fixed` |
| B85 | Compras – materiais de limpeza dos drones (aba Compras) | `stages.before.lines[21].total` |
| E85 | Compras – materiais de limpeza dos drones (aba Compras) | `stages.before.lines[21].byDriver.perFieldDay` |
| H85 | Compras – materiais de limpeza dos drones (aba Compras) | `stages.before.lines[21].byDriver.fixed` |
| B86 | TOTAL DA ETAPA 1 – ANTES | `stages.before.total` |
| C86 | TOTAL DA ETAPA 1 – ANTES | `stages.before.byDriver.perHa` |
| D86 | TOTAL DA ETAPA 1 – ANTES | `stages.before.byDriver.perFieldHour` |
| E86 | TOTAL DA ETAPA 1 – ANTES | `stages.before.byDriver.perFieldDay` |
| F86 | TOTAL DA ETAPA 1 – ANTES | `stages.before.byDriver.perTrip` |
| G86 | TOTAL DA ETAPA 1 – ANTES | `stages.before.byDriver.perKm` |
| H86 | TOTAL DA ETAPA 1 – ANTES | `stages.before.byDriver.fixed` |
| I86 | TOTAL DA ETAPA 1 – ANTES | `stages.before.byDriver.extraTrips` |

## Compras

| Célula | Linha | No motor |
| --- | --- | --- |
| H7 | Carne | `stages.purchases.plannedByLine[0]` |
| J7 | Carne | `closing.purchases.differenceByLine[0]` |
| H8 | Arroz, feijão, pão, café e outros mantimentos | `stages.purchases.plannedByLine[1]` |
| J8 | Arroz, feijão, pão, café e outros mantimentos | `closing.purchases.differenceByLine[1]` |
| H9 | Água potável (galão ou garrafão) | `stages.purchases.plannedByLine[2]` |
| J9 | Água potável (galão ou garrafão) | `closing.purchases.differenceByLine[2]` |
| H10 | Gelo, bebidas e lanches | `stages.purchases.plannedByLine[3]` |
| J10 | Gelo, bebidas e lanches | `closing.purchases.differenceByLine[3]` |
| H11 | Gás, carvão e utensílios de cozinha | `stages.purchases.plannedByLine[4]` |
| J11 | Gás, carvão e utensílios de cozinha | `closing.purchases.differenceByLine[4]` |
| H12 | Materiais para ficar na fazenda (lona, extensão, lanterna, repelente...) | `stages.purchases.plannedByLine[5]` |
| J12 | Materiais para ficar na fazenda (lona, extensão, lanterna, repelente...) | `closing.purchases.differenceByLine[5]` |
| H13 | Ferramentas e peças de reposição levadas | `stages.purchases.plannedByLine[6]` |
| J13 | Ferramentas e peças de reposição levadas | `closing.purchases.differenceByLine[6]` |
| H14 | T70P – detergente e descontaminante | `stages.purchases.plannedByLine[7]` |
| J14 | T70P – detergente e descontaminante | `closing.purchases.differenceByLine[7]` |
| H15 | T70P – panos, escovas e esponjas | `stages.purchases.plannedByLine[8]` |
| J15 | T70P – panos, escovas e esponjas | `closing.purchases.differenceByLine[8]` |
| H16 | Mavic Enterprise – panos de microfibra, álcool e limpa-lente | `stages.purchases.plannedByLine[9]` |
| J16 | Mavic Enterprise – panos de microfibra, álcool e limpa-lente | `closing.purchases.differenceByLine[9]` |
| H17 |  | `stages.purchases.plannedByLine[10]` |
| J17 |  | `closing.purchases.differenceByLine[10]` |
| H18 |  | `stages.purchases.plannedByLine[11]` |
| J18 |  | `closing.purchases.differenceByLine[11]` |
| H19 |  | `stages.purchases.plannedByLine[12]` |
| J19 |  | `closing.purchases.differenceByLine[12]` |
| H20 |  | `stages.purchases.plannedByLine[13]` |
| J20 |  | `closing.purchases.differenceByLine[13]` |
| H21 |  | `stages.purchases.plannedByLine[14]` |
| J21 |  | `closing.purchases.differenceByLine[14]` |
| H22 |  | `stages.purchases.plannedByLine[15]` |
| J22 |  | `closing.purchases.differenceByLine[15]` |
| H23 |  | `stages.purchases.plannedByLine[16]` |
| J23 |  | `closing.purchases.differenceByLine[16]` |
| H24 |  | `stages.purchases.plannedByLine[17]` |
| J24 |  | `closing.purchases.differenceByLine[17]` |
| H25 | TOTAL DA LISTA | `stages.purchases.plannedTotal` |
| I25 | TOTAL DA LISTA | `closing.purchases.actualTotal` |
| J25 | TOTAL DA LISTA | `closing.purchases.totalDifference` |
| C28 | Alimentação e água da equipe | `stages.purchases.byCategory.team_food.perFieldDay` |
| E28 | Alimentação e água da equipe | `stages.purchases.byCategory.team_food.perJob` |
| G28 | Alimentação e água da equipe | `closing.purchases.actualByCategory.team_food` |
| C29 | Materiais e compras da fazenda | `stages.purchases.byCategory.farm_supplies.perFieldDay` |
| E29 | Materiais e compras da fazenda | `stages.purchases.byCategory.farm_supplies.perJob` |
| G29 | Materiais e compras da fazenda | `closing.purchases.actualByCategory.farm_supplies` |
| C30 | Materiais de limpeza dos drones | `stages.purchases.byCategory.drone_cleaning.perFieldDay` |
| E30 | Materiais de limpeza dos drones | `stages.purchases.byCategory.drone_cleaning.perJob` |
| G30 | Materiais de limpeza dos drones | `closing.purchases.actualByCategory.drone_cleaning` |
| B35 | Diesel da Hilux | `closing.purchases.vehicleDiesel.plannedLiters` |
| H35 | Diesel da Hilux | `closing.purchases.vehicleDiesel.planned` |
| J35 | Diesel da Hilux | `closing.purchases.vehicleDiesel.difference` |
| B36 | Diesel do gerador | `closing.purchases.generatorDiesel.plannedLiters` |
| H36 | Diesel do gerador | `closing.purchases.generatorDiesel.planned` |
| J36 | Diesel do gerador | `closing.purchases.generatorDiesel.difference` |
| H37 | EPIs (rateio ou compra, conforme escolhido) | `closing.purchases.ppe.planned` |
| J37 | EPIs (rateio ou compra, conforme escolhido) | `closing.purchases.ppe.difference` |
| B38 | Água da calda, produtos e embalagens devolvidas | `closing.purchases.waterProducts.plannedSprayM3` |
| H38 | Água da calda, produtos e embalagens devolvidas | `closing.purchases.waterProducts.planned` |
| J38 | Água da calda, produtos e embalagens devolvidas | `closing.purchases.waterProducts.difference` |

## 2-DURANTE

| Célula | Linha | No motor |
| --- | --- | --- |
| B12 | Modelo | texto do documento: repete o nome do drone digitado em Equipamentos |
| C12 | Modelo | texto do documento: repete o nome do drone digitado em Equipamentos |
| D12 | Modelo | texto do documento: repete o nome do drone digitado em Equipamentos |
| B13 | Hectares que um tanque cheio cobre | `productivity.drones[0].haPerTank` |
| C13 | Hectares que um tanque cheio cobre | `productivity.drones[1].haPerTank` |
| D13 | Hectares que um tanque cheio cobre | `productivity.drones[2].haPerTank` |
| B14 | Capacidade teórica (faixa × velocidade) | `productivity.drones[0].theoreticalHaPerHour` |
| C14 | Capacidade teórica (faixa × velocidade) | `productivity.drones[1].theoreticalHaPerHour` |
| D14 | Capacidade teórica (faixa × velocidade) | `productivity.drones[2].theoreticalHaPerHour` |
| B15 | Capacidade efetiva (com eficiência de campo) | `productivity.drones[0].effectiveHaPerHour` |
| C15 | Capacidade efetiva (com eficiência de campo) | `productivity.drones[1].effectiveHaPerHour` |
| D15 | Capacidade efetiva (com eficiência de campo) | `productivity.drones[2].effectiveHaPerHour` |
| B16 | Tempo de voo para esvaziar um tanque | `productivity.drones[0].tankFlightMin` |
| C16 | Tempo de voo para esvaziar um tanque | `productivity.drones[1].tankFlightMin` |
| D16 | Tempo de voo para esvaziar um tanque | `productivity.drones[2].tankFlightMin` |
| B17 | Tempo de voo por sortie (menor entre tanque e bateria) | `productivity.drones[0].sortieFlightMin` |
| C17 | Tempo de voo por sortie (menor entre tanque e bateria) | `productivity.drones[1].sortieFlightMin` |
| D17 | Tempo de voo por sortie (menor entre tanque e bateria) | `productivity.drones[2].sortieFlightMin` |
| B18 | O que limita a sortie | texto a partir de `productivity.drones[0].limitedBy` |
| C18 | O que limita a sortie | texto a partir de `productivity.drones[1].limitedBy` |
| D18 | O que limita a sortie | texto a partir de `productivity.drones[2].limitedBy` |
| B19 | Hectares aplicados por sortie | `productivity.drones[0].haPerSortie` |
| C19 | Hectares aplicados por sortie | `productivity.drones[1].haPerSortie` |
| D19 | Hectares aplicados por sortie | `productivity.drones[2].haPerSortie` |
| B20 | Duração do ciclo (voo + solo) | `productivity.drones[0].cycleMin` |
| C20 | Duração do ciclo (voo + solo) | `productivity.drones[1].cycleMin` |
| D20 | Duração do ciclo (voo + solo) | `productivity.drones[2].cycleMin` |
| B21 | Sorties por hora que o drone pediria | `productivity.drones[0].demandedSortiesPerHour` |
| C21 | Sorties por hora que o drone pediria | `productivity.drones[1].demandedSortiesPerHour` |
| D21 | Sorties por hora que o drone pediria | `productivity.drones[2].demandedSortiesPerHour` |
| B22 | Sorties por hora que a recarga consegue entregar | `productivity.drones[0].rechargeSortiesPerHour` |
| C22 | Sorties por hora que a recarga consegue entregar | `productivity.drones[1].rechargeSortiesPerHour` |
| D22 | Sorties por hora que a recarga consegue entregar | `productivity.drones[2].rechargeSortiesPerHour` |
| B23 | Sorties por hora realmente possíveis | `productivity.drones[0].sortiesPerHour` |
| C23 | Sorties por hora realmente possíveis | `productivity.drones[1].sortiesPerHour` |
| D23 | Sorties por hora realmente possíveis | `productivity.drones[2].sortiesPerHour` |
| B24 | Gargalo | texto a partir de `productivity.drones[0].rechargeBottleneck` |
| C24 | Gargalo | texto a partir de `productivity.drones[1].rechargeBottleneck` |
| D24 | Gargalo | texto a partir de `productivity.drones[2].rechargeBottleneck` |
| B25 | Produtividade de campo (relógio) | `productivity.drones[0].haPerFieldHour` |
| C25 | Produtividade de campo (relógio) | `productivity.drones[1].haPerFieldHour` |
| D25 | Produtividade de campo (relógio) | `productivity.drones[2].haPerFieldHour` |
| E25 | Produtividade de campo (relógio) | `productivity.haPerFieldHour` |
| B27 | Área aplicada por drone | `productivity.drones[0].areaHa` |
| C27 | Área aplicada por drone | `productivity.drones[1].areaHa` |
| D27 | Área aplicada por drone | `productivity.drones[2].areaHa` |
| E27 | Área aplicada por drone | `productivity.dronesAreaHa` |
| B28 | Sorties (voos) de cada drone | `productivity.drones[0].sorties` |
| C28 | Sorties (voos) de cada drone | `productivity.drones[1].sorties` |
| D28 | Sorties (voos) de cada drone | `productivity.drones[2].sorties` |
| E28 | Sorties (voos) de cada drone | `productivity.sorties` |
| B29 | Horas de voo de cada drone | `productivity.drones[0].flightHours` |
| C29 | Horas de voo de cada drone | `productivity.drones[1].flightHours` |
| D29 | Horas de voo de cada drone | `productivity.drones[2].flightHours` |
| E29 | Horas de voo de cada drone | `productivity.flightHours` |
| B30 | Energia consumida para recarregar as baterias | `productivity.drones[0].rechargeEnergyKwh` |
| C30 | Energia consumida para recarregar as baterias | `productivity.drones[1].rechargeEnergyKwh` |
| D30 | Energia consumida para recarregar as baterias | `productivity.drones[2].rechargeEnergyKwh` |
| E30 | Energia consumida para recarregar as baterias | `productivity.rechargeEnergyKwh` |
| B31 | Potência dos carregadores em uso | `productivity.drones[0].chargerPowerKw` |
| C31 | Potência dos carregadores em uso | `productivity.drones[1].chargerPowerKw` |
| D31 | Potência dos carregadores em uso | `productivity.drones[2].chargerPowerKw` |
| E31 | Potência dos carregadores em uso | `productivity.chargerPowerKw` |
| B33 | Depreciação | `stages.droneCosts[0].depreciation` |
| C33 | Depreciação | `stages.droneCosts[1].depreciation` |
| D33 | Depreciação | `stages.droneCosts[2].depreciation` |
| E33 | Depreciação | `stages.droneCostsTotal.depreciation` |
| B34 | Custo de capital | `stages.droneCosts[0].capital` |
| C34 | Custo de capital | `stages.droneCosts[1].capital` |
| D34 | Custo de capital | `stages.droneCosts[2].capital` |
| E34 | Custo de capital | `stages.droneCostsTotal.capital` |
| B35 | Manutenção e consumíveis | `stages.droneCosts[0].maintenance` |
| C35 | Manutenção e consumíveis | `stages.droneCosts[1].maintenance` |
| D35 | Manutenção e consumíveis | `stages.droneCosts[2].maintenance` |
| E35 | Manutenção e consumíveis | `stages.droneCostsTotal.maintenance` |
| B36 | Seguro e reserva de acidentes | `stages.droneCosts[0].insuranceReserve` |
| C36 | Seguro e reserva de acidentes | `stages.droneCosts[1].insuranceReserve` |
| D36 | Seguro e reserva de acidentes | `stages.droneCosts[2].insuranceReserve` |
| E36 | Seguro e reserva de acidentes | `stages.droneCostsTotal.insuranceReserve` |
| B37 | Desgaste das baterias | `stages.droneCosts[0].batteryWear` |
| C37 | Desgaste das baterias | `stages.droneCosts[1].batteryWear` |
| D37 | Desgaste das baterias | `stages.droneCosts[2].batteryWear` |
| E37 | Desgaste das baterias | `stages.droneCostsTotal.batteryWear` |
| B40 | Horas de campo por hectare (pulverização + mapeamento) | `productivity.fieldHoursPerHa` |
| B41 | Horas de mapeamento no campo | `productivity.mappingFlightHours` |
| B42 | Horas de campo com tempo bom | `productivity.goodWeatherFieldHours` |
| B43 | Horas de campo com paradas por clima | `productivity.fieldHours` |
| B44 | Horas paradas esperando condição | `productivity.weatherStopHours` |
| B45 | Dias de campo | `productivity.fieldDays` |
| B46 | Hectares por dia | `productivity.haPerDay` |
| B47 | Jornada estimada por dia (montagem + voo + limpeza) | `productivity.workdayHours` |
| B48 | Energia total de recarga | `productivity.rechargeEnergyKwh` |
| B49 | Parte gerada no gerador | `productivity.generatorEnergyKwh` |
| B50 | Parte comprada da rede | `productivity.gridEnergyKwh` |
| B51 | Horas de gerador ligado | `productivity.generatorHours` |
| B52 | Diesel gasto no gerador | `productivity.generatorDieselL` |
| B53 | Conferência de potência (carregadores × gerador) | texto a partir de `productivity.powerCheck` |
| B54 | Conferência de seleção de drones | texto a partir de `productivity.dronesSelected` |
| B58 | Drones – depreciação | `stages.during.lines[0].total` |
| C58 | Drones – depreciação | `stages.during.lines[0].byDriver.perHa` |
| B59 | Drones – custo de capital (juros) | `stages.during.lines[1].total` |
| C59 | Drones – custo de capital (juros) | `stages.during.lines[1].byDriver.perHa` |
| B60 | Drones – manutenção e consumíveis | `stages.during.lines[2].total` |
| C60 | Drones – manutenção e consumíveis | `stages.during.lines[2].byDriver.perHa` |
| B61 | Drones – seguro e reserva de acidentes | `stages.during.lines[3].total` |
| C61 | Drones – seguro e reserva de acidentes | `stages.during.lines[3].byDriver.perHa` |
| B62 | Baterias – desgaste por ciclo | `stages.during.lines[4].total` |
| C62 | Baterias – desgaste por ciclo | `stages.during.lines[4].byDriver.perHa` |
| B63 | Energia elétrica da rede para recarga | `stages.during.lines[5].total` |
| C63 | Energia elétrica da rede para recarga | `stages.during.lines[5].byDriver.perHa` |
| B64 | Gerador – diesel | `stages.during.lines[6].total` |
| D64 | Gerador – diesel | `stages.during.lines[6].byDriver.perFieldHour` |
| B65 | Gerador – depreciação e capital | `stages.during.lines[7].total` |
| D65 | Gerador – depreciação e capital | `stages.during.lines[7].byDriver.perFieldHour` |
| B66 | Gerador – manutenção (óleo, filtros, reparos) | `stages.during.lines[8].total` |
| D66 | Gerador – manutenção (óleo, filtros, reparos) | `stages.during.lines[8].byDriver.perFieldHour` |
| B67 | EPIs – rateio pela vida útil | `stages.during.lines[9].total` |
| E67 | EPIs – rateio pela vida útil | `stages.during.lines[9].byDriver.perFieldDay` |
| B68 | EPIs – compra feita para este serviço | `stages.during.lines[10].total` |
| H68 | EPIs – compra feita para este serviço | `stages.during.lines[10].byDriver.fixed` |
| B69 | Equipamentos de apoio (reboque, bomba, tanques, rádio...) | `stages.during.lines[11].total` |
| E69 | Equipamentos de apoio (reboque, bomba, tanques, rádio...) | `stages.during.lines[11].byDriver.perFieldDay` |
| B70 | TOTAL DA ETAPA 2 – DURANTE | `stages.during.total` |
| C70 | TOTAL DA ETAPA 2 – DURANTE | `stages.during.byDriver.perHa` |
| D70 | TOTAL DA ETAPA 2 – DURANTE | `stages.during.byDriver.perFieldHour` |
| E70 | TOTAL DA ETAPA 2 – DURANTE | `stages.during.byDriver.perFieldDay` |
| F70 | TOTAL DA ETAPA 2 – DURANTE | `stages.during.byDriver.perTrip` |
| G70 | TOTAL DA ETAPA 2 – DURANTE | `stages.during.byDriver.perKm` |
| H70 | TOTAL DA ETAPA 2 – DURANTE | `stages.during.byDriver.fixed` |
| I70 | TOTAL DA ETAPA 2 – DURANTE | `stages.during.byDriver.extraTrips` |

## 3-APÓS

| Célula | Linha | No motor |
| --- | --- | --- |
| B22 | Área monitorada | `stages.monitoredAreaHa` |
| B23 | Horas de voo do monitoramento | `stages.monitoringFlightHours` |
| B26 | Custo fixo por hora de campo | `settings.fixedCostPerFieldHour` |
| B27 | Parte dos custos fixos que este serviço deve pagar | `stages.fixedCostShare` |
| B31 | Lavagem dos EPIs | `stages.after.lines[0].total` |
| E31 | Lavagem dos EPIs | `stages.after.lines[0].byDriver.perFieldDay` |
| B32 | Devolução de embalagens vazias | `stages.after.lines[1].total` |
| C32 | Devolução de embalagens vazias | `stages.after.lines[1].byDriver.perHa` |
| B33 | Sobras de calda e efluentes | `stages.after.lines[2].total` |
| H33 | Sobras de calda e efluentes | `stages.after.lines[2].byDriver.fixed` |
| B34 | Relatório de aplicação (horas × valor da hora) | `stages.after.lines[3].total` |
| H34 | Relatório de aplicação (horas × valor da hora) | `stages.after.lines[3].byDriver.fixed` |
| B35 | Monitoramento – voo (Mavic Enterprise) | `stages.after.lines[4].total` |
| C35 | Monitoramento – voo (Mavic Enterprise) | `stages.after.lines[4].byDriver.perHa` |
| B36 | Monitoramento – processamento e análise | `stages.after.lines[5].total` |
| C36 | Monitoramento – processamento e análise | `stages.after.lines[5].byDriver.perHa` |
| B37 | Monitoramento – entrega e licença | `stages.after.lines[6].total` |
| H37 | Monitoramento – entrega e licença | `stages.after.lines[6].byDriver.fixed` |
| B38 | Monitoramento – viagem extra | `stages.after.lines[7].total` |
| I38 | Monitoramento – viagem extra | `stages.after.lines[7].byDriver.extraTrips` |
| B39 | Custos fixos do negócio (rateio por hora de campo) | `stages.after.lines[8].total` |
| D39 | Custos fixos do negócio (rateio por hora de campo) | `stages.after.lines[8].byDriver.perFieldHour` |
| B40 | TOTAL DA ETAPA 3 – APÓS | `stages.after.total` |
| C40 | TOTAL DA ETAPA 3 – APÓS | `stages.after.byDriver.perHa` |
| D40 | TOTAL DA ETAPA 3 – APÓS | `stages.after.byDriver.perFieldHour` |
| E40 | TOTAL DA ETAPA 3 – APÓS | `stages.after.byDriver.perFieldDay` |
| F40 | TOTAL DA ETAPA 3 – APÓS | `stages.after.byDriver.perTrip` |
| G40 | TOTAL DA ETAPA 3 – APÓS | `stages.after.byDriver.perKm` |
| H40 | TOTAL DA ETAPA 3 – APÓS | `stages.after.byDriver.fixed` |
| I40 | TOTAL DA ETAPA 3 – APÓS | `stages.after.byDriver.extraTrips` |

## Resultado

| Célula | Linha | No motor |
| --- | --- | --- |
| B6 | 1 – ANTES (deslocamento, compras, equipe, planejamento, mapeamento) | `pricing.stages.before.cost` |
| C6 | 1 – ANTES (deslocamento, compras, equipe, planejamento, mapeamento) | `pricing.stages.before.perHa` |
| D6 | 1 – ANTES (deslocamento, compras, equipe, planejamento, mapeamento) | `pricing.stages.before.shareOfDirect` |
| B7 | 2 – DURANTE (drones, baterias, gerador, EPIs, apoio) | `pricing.stages.during.cost` |
| C7 | 2 – DURANTE (drones, baterias, gerador, EPIs, apoio) | `pricing.stages.during.perHa` |
| D7 | 2 – DURANTE (drones, baterias, gerador, EPIs, apoio) | `pricing.stages.during.shareOfDirect` |
| B8 | 3 – APÓS (limpeza, descarte, relatório, custos fixos) | `pricing.stages.after.cost` |
| C8 | 3 – APÓS (limpeza, descarte, relatório, custos fixos) | `pricing.stages.after.perHa` |
| D8 | 3 – APÓS (limpeza, descarte, relatório, custos fixos) | `pricing.stages.after.shareOfDirect` |
| B9 | CUSTO DIRETO TOTAL | `pricing.directCost` |
| C9 | CUSTO DIRETO TOTAL | `pricing.directCostPerHa` |
| B10 | Contingência e garantia | `pricing.contingency` |
| C10 | Contingência e garantia | `pricing.contingencyPerHa` |
| B11 | CUSTO TOTAL PREVISTO (sem a porcentagem do piloto) | `pricing.totalCost` |
| C11 | CUSTO TOTAL PREVISTO (sem a porcentagem do piloto) | `pricing.totalCostPerHa` |
| B14 | Preço mínimo (lucro zero, já pagando impostos, taxas e piloto) | `pricing.minimumPrice` |
| B15 | PREÇO SUGERIDO DO SERVIÇO (com a margem desejada) | `pricing.suggestedPrice` |
| B16 | Preço mínimo por hectare | `pricing.minimumPricePerHa` |
| B17 | PREÇO SUGERIDO POR HECTARE | `pricing.suggestedPricePerHa` |
| B18 | Preço sugerido por hora de voo (drones de pulverização) | `pricing.suggestedPricePerFlightHour` |
| B19 | Preço sugerido por hora de campo (relógio da equipe) | `pricing.suggestedPricePerFieldHour` |
| B20 | Markup sobre o custo total | `pricing.markupPct` |
| B24 | Preço por hectare adotado | `pricing.adoptedPricePerHa` |
| B25 | Receita do serviço | `pricing.revenue` |
| B26 | Impostos, inadimplência, taxas e custo financeiro | `pricing.deductions` |
| B27 | Custo total do serviço (sem a porcentagem do piloto) | `pricing.totalCost` |
| B28 | GANHO DO(S) PILOTO(S) | `pricing.pilotEarnings` |
| B29 | LUCRO LÍQUIDO DO DONO (depois de pagar o piloto) | `pricing.ownerProfit` |
| B30 | Margem líquida real do dono | `pricing.ownerMarginPct` |
| B31 | Lucro do dono por dia de campo | `pricing.ownerProfitPerFieldDay` |
| B32 | Situação | texto a partir de `pricing.status` |
| B35 | Auxiliar(es) – total de diárias | `pricing.helpersTotal` |
| B36 | Cada auxiliar recebe | `pricing.perHelper` |
| B37 | Cada piloto recebe (porcentagem + diária fixa) | `pricing.perPilot` |
| B38 | Cada piloto por dia de campo | `pricing.perPilotPerFieldDay` |
| B41 | Dias de campo | `productivity.fieldDays` |
| B42 | Horas de campo (relógio) | `productivity.fieldHours` |
| B43 | Horas de voo (drones de pulverização) | `productivity.flightHours` |
| B44 | Hectares por dia | `productivity.haPerDay` |
| B45 | Hectares por hora de campo (equipe) | `pricing.haPerFieldHour` |
| B46 | Sorties (voos) e ciclos de bateria no serviço | `productivity.sorties` |
| B47 | Volume de calda | `stages.sprayVolumeL` |
| B48 | Energia para recarregar as baterias | `productivity.rechargeEnergyKwh` |
| B49 | Diesel do GERADOR a levar | `productivity.generatorDieselL` |
| B50 | Km rodados pela Hilux (viagens, internos, visitas) | `pricing.vehicleKm` |
| B51 | Diesel da HILUX gasto | `pricing.vehicleDieselL` |
| B52 | Custo total por hectare | `pricing.totalCostPerHa` |
| B53 | Compras da lista (comida, água, materiais e limpeza) | `stages.purchases.plannedTotal` |
| B57 | Mão de obra (auxiliares e piloto fixo) | `pricing.categories[0].cost` |
| C57 | Mão de obra (auxiliares e piloto fixo) | `pricing.categories[0].perHa` |
| D57 | Mão de obra (auxiliares e piloto fixo) | `pricing.categories[0].shareOfDirect` |
| B58 | Combustível – veículo | `pricing.categories[1].cost` |
| C58 | Combustível – veículo | `pricing.categories[1].perHa` |
| D58 | Combustível – veículo | `pricing.categories[1].shareOfDirect` |
| B59 | Veículo – manutenção, depreciação e seguro | `pricing.categories[2].cost` |
| C59 | Veículo – manutenção, depreciação e seguro | `pricing.categories[2].perHa` |
| D59 | Veículo – manutenção, depreciação e seguro | `pricing.categories[2].shareOfDirect` |
| B60 | Pedágios e hospedagem | `pricing.categories[3].cost` |
| C60 | Pedágios e hospedagem | `pricing.categories[3].perHa` |
| D60 | Pedágios e hospedagem | `pricing.categories[3].shareOfDirect` |
| B61 | Alimentação e água da equipe | `pricing.categories[4].cost` |
| C61 | Alimentação e água da equipe | `pricing.categories[4].perHa` |
| D61 | Alimentação e água da equipe | `pricing.categories[4].shareOfDirect` |
| B62 | Materiais e compras da fazenda | `pricing.categories[5].cost` |
| C62 | Materiais e compras da fazenda | `pricing.categories[5].perHa` |
| D62 | Materiais e compras da fazenda | `pricing.categories[5].shareOfDirect` |
| B63 | Viagens extras (visita e monitoramento) | `pricing.categories[6].cost` |
| C63 | Viagens extras (visita e monitoramento) | `pricing.categories[6].perHa` |
| D63 | Viagens extras (visita e monitoramento) | `pricing.categories[6].shareOfDirect` |
| B64 | Combustível – gerador | `pricing.categories[7].cost` |
| C64 | Combustível – gerador | `pricing.categories[7].perHa` |
| D64 | Combustível – gerador | `pricing.categories[7].shareOfDirect` |
| B65 | Gerador – depreciação, capital e manutenção | `pricing.categories[8].cost` |
| C65 | Gerador – depreciação, capital e manutenção | `pricing.categories[8].perHa` |
| D65 | Gerador – depreciação, capital e manutenção | `pricing.categories[8].shareOfDirect` |
| B66 | Energia elétrica (rede) | `pricing.categories[9].cost` |
| C66 | Energia elétrica (rede) | `pricing.categories[9].perHa` |
| D66 | Energia elétrica (rede) | `pricing.categories[9].shareOfDirect` |
| B67 | Drones – depreciação e capital | `pricing.categories[10].cost` |
| C67 | Drones – depreciação e capital | `pricing.categories[10].perHa` |
| D67 | Drones – depreciação e capital | `pricing.categories[10].shareOfDirect` |
| B68 | Drones – manutenção e consumíveis | `pricing.categories[11].cost` |
| C68 | Drones – manutenção e consumíveis | `pricing.categories[11].perHa` |
| D68 | Drones – manutenção e consumíveis | `pricing.categories[11].shareOfDirect` |
| B69 | Drones – seguro e reserva de acidentes | `pricing.categories[12].cost` |
| C69 | Drones – seguro e reserva de acidentes | `pricing.categories[12].perHa` |
| D69 | Drones – seguro e reserva de acidentes | `pricing.categories[12].shareOfDirect` |
| B70 | Baterias (desgaste por ciclo) | `pricing.categories[13].cost` |
| C70 | Baterias (desgaste por ciclo) | `pricing.categories[13].perHa` |
| D70 | Baterias (desgaste por ciclo) | `pricing.categories[13].shareOfDirect` |
| B71 | EPIs | `pricing.categories[14].cost` |
| C71 | EPIs | `pricing.categories[14].perHa` |
| D71 | EPIs | `pricing.categories[14].shareOfDirect` |
| B72 | Equipamentos de apoio | `pricing.categories[15].cost` |
| C72 | Equipamentos de apoio | `pricing.categories[15].perHa` |
| D72 | Equipamentos de apoio | `pricing.categories[15].shareOfDirect` |
| B73 | Água, produtos e embalagens | `pricing.categories[16].cost` |
| C73 | Água, produtos e embalagens | `pricing.categories[16].perHa` |
| D73 | Água, produtos e embalagens | `pricing.categories[16].shareOfDirect` |
| B74 | Taxas, ART e documentos | `pricing.categories[17].cost` |
| C74 | Taxas, ART e documentos | `pricing.categories[17].perHa` |
| D74 | Taxas, ART e documentos | `pricing.categories[17].shareOfDirect` |
| B75 | Mapeamento e monitoramento | `pricing.categories[18].cost` |
| C75 | Mapeamento e monitoramento | `pricing.categories[18].perHa` |
| D75 | Mapeamento e monitoramento | `pricing.categories[18].shareOfDirect` |
| B76 | Materiais de limpeza dos drones | `pricing.categories[19].cost` |
| C76 | Materiais de limpeza dos drones | `pricing.categories[19].perHa` |
| D76 | Materiais de limpeza dos drones | `pricing.categories[19].shareOfDirect` |
| B77 | Limpeza, descarte e efluentes | `pricing.categories[20].cost` |
| C77 | Limpeza, descarte e efluentes | `pricing.categories[20].perHa` |
| D77 | Limpeza, descarte e efluentes | `pricing.categories[20].shareOfDirect` |
| B78 | Custos fixos rateados | `pricing.categories[21].cost` |
| C78 | Custos fixos rateados | `pricing.categories[21].perHa` |
| D78 | Custos fixos rateados | `pricing.categories[21].shareOfDirect` |
| B79 | TOTAL (deve ser igual ao custo direto) | `pricing.categoriesTotal.cost` |
| C79 | TOTAL (deve ser igual ao custo direto) | `pricing.categoriesTotal.perHa` |
| D79 | TOTAL (deve ser igual ao custo direto) | `pricing.categoriesTotal.shareOfDirect` |
| B80 | Conferência: categorias × custo direto (diferença) | `pricing.categoriesCheck` |
| B84 | Cresce com os hectares | `pricing.costByDriver.perHa` |
| B85 | Cresce com as horas de campo | `pricing.costByDriver.perFieldHour` |
| B86 | Cresce com os dias de campo | `pricing.costByDriver.perFieldDay` |
| B87 | Pedágios por viagem | `pricing.costByDriver.perTrip` |
| B88 | Custo por km rodado | `pricing.costByDriver.perKm` |
| B89 | Fixo por serviço | `pricing.costByDriver.fixed` |
| B90 | Viagens extras | `pricing.costByDriver.extraTrips` |

## Cenários

| Célula | Linha | No motor |
| --- | --- | --- |
| B9 | Horas de campo | `scenarios.custom.fieldHours` |
| B10 | Dias de campo | `scenarios.custom.fieldDays` |
| B11 | Custo direto | `scenarios.custom.directCost` |
| B12 | Custo total (com contingência) | `scenarios.custom.totalCost` |
| B13 | Preço total do serviço | `scenarios.custom.price` |
| B14 | PREÇO POR HECTARE | `scenarios.custom.pricePerHa` |
| B15 | Lucro líquido do dono | `scenarios.custom.ownerProfit` (corrigida: ADR-0018 §2) |
| B18 | Custo direto pelo motor com os dados do serviço atual | `scenarios.integrityCost` |
| B19 | Diferença para o custo direto da aba Resultado | `scenarios.integrityCheck` |
| B24 |  | `scenarios.areaDistance[0].fieldHours` |
| C24 |  | `scenarios.areaDistance[0].fieldDays` |
| D24 |  | `scenarios.areaDistance[0].cells[0]` |
| E24 |  | `scenarios.areaDistance[0].cells[1]` |
| F24 |  | `scenarios.areaDistance[0].cells[2]` |
| G24 |  | `scenarios.areaDistance[0].cells[3]` |
| H24 |  | `scenarios.areaDistance[0].cells[4]` |
| B25 |  | `scenarios.areaDistance[1].fieldHours` |
| C25 |  | `scenarios.areaDistance[1].fieldDays` |
| D25 |  | `scenarios.areaDistance[1].cells[0]` |
| E25 |  | `scenarios.areaDistance[1].cells[1]` |
| F25 |  | `scenarios.areaDistance[1].cells[2]` |
| G25 |  | `scenarios.areaDistance[1].cells[3]` |
| H25 |  | `scenarios.areaDistance[1].cells[4]` |
| B26 |  | `scenarios.areaDistance[2].fieldHours` |
| C26 |  | `scenarios.areaDistance[2].fieldDays` |
| D26 |  | `scenarios.areaDistance[2].cells[0]` |
| E26 |  | `scenarios.areaDistance[2].cells[1]` |
| F26 |  | `scenarios.areaDistance[2].cells[2]` |
| G26 |  | `scenarios.areaDistance[2].cells[3]` |
| H26 |  | `scenarios.areaDistance[2].cells[4]` |
| B27 |  | `scenarios.areaDistance[3].fieldHours` |
| C27 |  | `scenarios.areaDistance[3].fieldDays` |
| D27 |  | `scenarios.areaDistance[3].cells[0]` |
| E27 |  | `scenarios.areaDistance[3].cells[1]` |
| F27 |  | `scenarios.areaDistance[3].cells[2]` |
| G27 |  | `scenarios.areaDistance[3].cells[3]` |
| H27 |  | `scenarios.areaDistance[3].cells[4]` |
| B28 |  | `scenarios.areaDistance[4].fieldHours` |
| C28 |  | `scenarios.areaDistance[4].fieldDays` |
| D28 |  | `scenarios.areaDistance[4].cells[0]` |
| E28 |  | `scenarios.areaDistance[4].cells[1]` |
| F28 |  | `scenarios.areaDistance[4].cells[2]` |
| G28 |  | `scenarios.areaDistance[4].cells[3]` |
| H28 |  | `scenarios.areaDistance[4].cells[4]` |
| B29 |  | `scenarios.areaDistance[5].fieldHours` |
| C29 |  | `scenarios.areaDistance[5].fieldDays` |
| D29 |  | `scenarios.areaDistance[5].cells[0]` |
| E29 |  | `scenarios.areaDistance[5].cells[1]` |
| F29 |  | `scenarios.areaDistance[5].cells[2]` |
| G29 |  | `scenarios.areaDistance[5].cells[3]` |
| H29 |  | `scenarios.areaDistance[5].cells[4]` |
| B30 |  | `scenarios.areaDistance[6].fieldHours` |
| C30 |  | `scenarios.areaDistance[6].fieldDays` |
| D30 |  | `scenarios.areaDistance[6].cells[0]` |
| E30 |  | `scenarios.areaDistance[6].cells[1]` |
| F30 |  | `scenarios.areaDistance[6].cells[2]` |
| G30 |  | `scenarios.areaDistance[6].cells[3]` |
| H30 |  | `scenarios.areaDistance[6].cells[4]` |
| B31 |  | `scenarios.areaDistance[7].fieldHours` |
| C31 |  | `scenarios.areaDistance[7].fieldDays` |
| D31 |  | `scenarios.areaDistance[7].cells[0]` |
| E31 |  | `scenarios.areaDistance[7].cells[1]` |
| F31 |  | `scenarios.areaDistance[7].cells[2]` |
| G31 |  | `scenarios.areaDistance[7].cells[3]` |
| H31 |  | `scenarios.areaDistance[7].cells[4]` |
| B36 |  | `scenarios.weatherMargin[0].fieldHours` |
| C36 |  | `scenarios.weatherMargin[0].fieldDays` |
| D36 |  | `scenarios.weatherMargin[0].cells[0]` |
| E36 |  | `scenarios.weatherMargin[0].cells[1]` |
| F36 |  | `scenarios.weatherMargin[0].cells[2]` |
| G36 |  | `scenarios.weatherMargin[0].cells[3]` |
| H36 |  | `scenarios.weatherMargin[0].cells[4]` |
| I36 |  | `scenarios.weatherMargin[0].cells[5]` |
| B37 |  | `scenarios.weatherMargin[1].fieldHours` |
| C37 |  | `scenarios.weatherMargin[1].fieldDays` |
| D37 |  | `scenarios.weatherMargin[1].cells[0]` |
| E37 |  | `scenarios.weatherMargin[1].cells[1]` |
| F37 |  | `scenarios.weatherMargin[1].cells[2]` |
| G37 |  | `scenarios.weatherMargin[1].cells[3]` |
| H37 |  | `scenarios.weatherMargin[1].cells[4]` |
| I37 |  | `scenarios.weatherMargin[1].cells[5]` |
| B38 |  | `scenarios.weatherMargin[2].fieldHours` |
| C38 |  | `scenarios.weatherMargin[2].fieldDays` |
| D38 |  | `scenarios.weatherMargin[2].cells[0]` |
| E38 |  | `scenarios.weatherMargin[2].cells[1]` |
| F38 |  | `scenarios.weatherMargin[2].cells[2]` |
| G38 |  | `scenarios.weatherMargin[2].cells[3]` |
| H38 |  | `scenarios.weatherMargin[2].cells[4]` |
| I38 |  | `scenarios.weatherMargin[2].cells[5]` |
| B39 |  | `scenarios.weatherMargin[3].fieldHours` |
| C39 |  | `scenarios.weatherMargin[3].fieldDays` |
| D39 |  | `scenarios.weatherMargin[3].cells[0]` |
| E39 |  | `scenarios.weatherMargin[3].cells[1]` |
| F39 |  | `scenarios.weatherMargin[3].cells[2]` |
| G39 |  | `scenarios.weatherMargin[3].cells[3]` |
| H39 |  | `scenarios.weatherMargin[3].cells[4]` |
| I39 |  | `scenarios.weatherMargin[3].cells[5]` |
| B40 |  | `scenarios.weatherMargin[4].fieldHours` |
| C40 |  | `scenarios.weatherMargin[4].fieldDays` |
| D40 |  | `scenarios.weatherMargin[4].cells[0]` |
| E40 |  | `scenarios.weatherMargin[4].cells[1]` |
| F40 |  | `scenarios.weatherMargin[4].cells[2]` |
| G40 |  | `scenarios.weatherMargin[4].cells[3]` |
| H40 |  | `scenarios.weatherMargin[4].cells[4]` |
| I40 |  | `scenarios.weatherMargin[4].cells[5]` |
| B41 |  | `scenarios.weatherMargin[5].fieldHours` |
| C41 |  | `scenarios.weatherMargin[5].fieldDays` |
| D41 |  | `scenarios.weatherMargin[5].cells[0]` |
| E41 |  | `scenarios.weatherMargin[5].cells[1]` |
| F41 |  | `scenarios.weatherMargin[5].cells[2]` |
| G41 |  | `scenarios.weatherMargin[5].cells[3]` |
| H41 |  | `scenarios.weatherMargin[5].cells[4]` |
| I41 |  | `scenarios.weatherMargin[5].cells[5]` |
| B42 |  | `scenarios.weatherMargin[6].fieldHours` |
| C42 |  | `scenarios.weatherMargin[6].fieldDays` |
| D42 |  | `scenarios.weatherMargin[6].cells[0]` |
| E42 |  | `scenarios.weatherMargin[6].cells[1]` |
| F42 |  | `scenarios.weatherMargin[6].cells[2]` |
| G42 |  | `scenarios.weatherMargin[6].cells[3]` |
| H42 |  | `scenarios.weatherMargin[6].cells[4]` |
| I42 |  | `scenarios.weatherMargin[6].cells[5]` |
| B47 |  | `scenarios.marketPrice[0].fieldHours` |
| C47 |  | `scenarios.marketPrice[0].fieldDays` |
| D47 |  | `scenarios.marketPrice[0].cells[0]` (corrigida: ADR-0018 §1) |
| E47 |  | `scenarios.marketPrice[0].cells[1]` (corrigida: ADR-0018 §1) |
| F47 |  | `scenarios.marketPrice[0].cells[2]` (corrigida: ADR-0018 §1) |
| G47 |  | `scenarios.marketPrice[0].cells[3]` (corrigida: ADR-0018 §1) |
| H47 |  | `scenarios.marketPrice[0].cells[4]` (corrigida: ADR-0018 §1) |
| B48 |  | `scenarios.marketPrice[1].fieldHours` |
| C48 |  | `scenarios.marketPrice[1].fieldDays` |
| D48 |  | `scenarios.marketPrice[1].cells[0]` (corrigida: ADR-0018 §1) |
| E48 |  | `scenarios.marketPrice[1].cells[1]` (corrigida: ADR-0018 §1) |
| F48 |  | `scenarios.marketPrice[1].cells[2]` (corrigida: ADR-0018 §1) |
| G48 |  | `scenarios.marketPrice[1].cells[3]` (corrigida: ADR-0018 §1) |
| H48 |  | `scenarios.marketPrice[1].cells[4]` (corrigida: ADR-0018 §1) |
| B49 |  | `scenarios.marketPrice[2].fieldHours` |
| C49 |  | `scenarios.marketPrice[2].fieldDays` |
| D49 |  | `scenarios.marketPrice[2].cells[0]` (corrigida: ADR-0018 §1) |
| E49 |  | `scenarios.marketPrice[2].cells[1]` (corrigida: ADR-0018 §1) |
| F49 |  | `scenarios.marketPrice[2].cells[2]` (corrigida: ADR-0018 §1) |
| G49 |  | `scenarios.marketPrice[2].cells[3]` (corrigida: ADR-0018 §1) |
| H49 |  | `scenarios.marketPrice[2].cells[4]` (corrigida: ADR-0018 §1) |
| B50 |  | `scenarios.marketPrice[3].fieldHours` |
| C50 |  | `scenarios.marketPrice[3].fieldDays` |
| D50 |  | `scenarios.marketPrice[3].cells[0]` (corrigida: ADR-0018 §1) |
| E50 |  | `scenarios.marketPrice[3].cells[1]` (corrigida: ADR-0018 §1) |
| F50 |  | `scenarios.marketPrice[3].cells[2]` (corrigida: ADR-0018 §1) |
| G50 |  | `scenarios.marketPrice[3].cells[3]` (corrigida: ADR-0018 §1) |
| H50 |  | `scenarios.marketPrice[3].cells[4]` (corrigida: ADR-0018 §1) |
| B51 |  | `scenarios.marketPrice[4].fieldHours` |
| C51 |  | `scenarios.marketPrice[4].fieldDays` |
| D51 |  | `scenarios.marketPrice[4].cells[0]` (corrigida: ADR-0018 §1) |
| E51 |  | `scenarios.marketPrice[4].cells[1]` (corrigida: ADR-0018 §1) |
| F51 |  | `scenarios.marketPrice[4].cells[2]` (corrigida: ADR-0018 §1) |
| G51 |  | `scenarios.marketPrice[4].cells[3]` (corrigida: ADR-0018 §1) |
| H51 |  | `scenarios.marketPrice[4].cells[4]` (corrigida: ADR-0018 §1) |
| B52 |  | `scenarios.marketPrice[5].fieldHours` |
| C52 |  | `scenarios.marketPrice[5].fieldDays` |
| D52 |  | `scenarios.marketPrice[5].cells[0]` (corrigida: ADR-0018 §1) |
| E52 |  | `scenarios.marketPrice[5].cells[1]` (corrigida: ADR-0018 §1) |
| F52 |  | `scenarios.marketPrice[5].cells[2]` (corrigida: ADR-0018 §1) |
| G52 |  | `scenarios.marketPrice[5].cells[3]` (corrigida: ADR-0018 §1) |
| H52 |  | `scenarios.marketPrice[5].cells[4]` (corrigida: ADR-0018 §1) |
| B53 |  | `scenarios.marketPrice[6].fieldHours` |
| C53 |  | `scenarios.marketPrice[6].fieldDays` |
| D53 |  | `scenarios.marketPrice[6].cells[0]` (corrigida: ADR-0018 §1) |
| E53 |  | `scenarios.marketPrice[6].cells[1]` (corrigida: ADR-0018 §1) |
| F53 |  | `scenarios.marketPrice[6].cells[2]` (corrigida: ADR-0018 §1) |
| G53 |  | `scenarios.marketPrice[6].cells[3]` (corrigida: ADR-0018 §1) |
| H53 |  | `scenarios.marketPrice[6].cells[4]` (corrigida: ADR-0018 §1) |
| B54 |  | `scenarios.marketPrice[7].fieldHours` |
| C54 |  | `scenarios.marketPrice[7].fieldDays` |
| D54 |  | `scenarios.marketPrice[7].cells[0]` (corrigida: ADR-0018 §1) |
| E54 |  | `scenarios.marketPrice[7].cells[1]` (corrigida: ADR-0018 §1) |
| F54 |  | `scenarios.marketPrice[7].cells[2]` (corrigida: ADR-0018 §1) |
| G54 |  | `scenarios.marketPrice[7].cells[3]` (corrigida: ADR-0018 §1) |
| H54 |  | `scenarios.marketPrice[7].cells[4]` (corrigida: ADR-0018 §1) |
| B56 | Margem desejada (referência para o destaque verde) | `scenarios.targetMarginPct` |

## Diário de campo

| Célula | Linha | No motor |
| --- | --- | --- |
| C26 | TOTAL | `closing.fieldLog.fieldDays` |
| D26 | TOTAL | `closing.fieldLog.travelDays` |
| E26 | TOTAL | `closing.fieldLog.hectares` |
| F26 | TOTAL | `closing.fieldLog.sprayFlightHours` |
| G26 | TOTAL | `closing.fieldLog.mappingFlightHours` |
| H26 | TOTAL | `closing.fieldLog.crewHours` |
| I26 | TOTAL | `closing.fieldLog.batteryCycles` |
| J26 | TOTAL | `closing.fieldLog.generatorDieselL` |
| K26 | TOTAL | `closing.fieldLog.vehicleDieselL` |
| L26 | TOTAL | `closing.fieldLog.km` |

## Dados do app

| Célula | Linha | No motor |
| --- | --- | --- |
| H6 |  | `closing.applications.sprayVolumeLByLine[0]` |
| I6 |  | `closing.applications.productUsedByLine[0]` |
| H7 |  | `closing.applications.sprayVolumeLByLine[1]` |
| I7 |  | `closing.applications.productUsedByLine[1]` |
| H8 |  | `closing.applications.sprayVolumeLByLine[2]` |
| I8 |  | `closing.applications.productUsedByLine[2]` |
| H9 |  | `closing.applications.sprayVolumeLByLine[3]` |
| I9 |  | `closing.applications.productUsedByLine[3]` |
| H10 |  | `closing.applications.sprayVolumeLByLine[4]` |
| I10 |  | `closing.applications.productUsedByLine[4]` |
| H11 |  | `closing.applications.sprayVolumeLByLine[5]` |
| I11 |  | `closing.applications.productUsedByLine[5]` |
| H12 |  | `closing.applications.sprayVolumeLByLine[6]` |
| I12 |  | `closing.applications.productUsedByLine[6]` |
| H13 |  | `closing.applications.sprayVolumeLByLine[7]` |
| I13 |  | `closing.applications.productUsedByLine[7]` |
| H14 |  | `closing.applications.sprayVolumeLByLine[8]` |
| I14 |  | `closing.applications.productUsedByLine[8]` |
| H15 |  | `closing.applications.sprayVolumeLByLine[9]` |
| I15 |  | `closing.applications.productUsedByLine[9]` |
| H16 |  | `closing.applications.sprayVolumeLByLine[10]` |
| I16 |  | `closing.applications.productUsedByLine[10]` |
| H17 |  | `closing.applications.sprayVolumeLByLine[11]` |
| I17 |  | `closing.applications.productUsedByLine[11]` |
| H18 |  | `closing.applications.sprayVolumeLByLine[12]` |
| I18 |  | `closing.applications.productUsedByLine[12]` |
| H19 |  | `closing.applications.sprayVolumeLByLine[13]` |
| I19 |  | `closing.applications.productUsedByLine[13]` |
| H20 |  | `closing.applications.sprayVolumeLByLine[14]` |
| I20 |  | `closing.applications.productUsedByLine[14]` |
| F21 | TOTAL / MÉDIA | `closing.applications.averageSprayRateLHa` |
| G21 | TOTAL / MÉDIA | `closing.applications.areaHa` |
| H21 | TOTAL / MÉDIA | `closing.applications.sprayVolumeL` |
| J21 | TOTAL / MÉDIA | `closing.applications.flights` |
| K21 | TOTAL / MÉDIA | `closing.applications.flightHours` |
| L21 | TOTAL / MÉDIA | `closing.applications.averageHeightM` |
| M21 | TOTAL / MÉDIA | `closing.applications.averageSpeedMs` |
| N21 | TOTAL / MÉDIA | `closing.applications.averageSwathM` |
| O21 | TOTAL / MÉDIA | `closing.applications.averageTemperatureC` |
| P21 | TOTAL / MÉDIA | `closing.applications.averageHumidityPct` |
| Q21 | TOTAL / MÉDIA | `closing.applications.maxWindKmh` |
| G24 | Hectares somados nesta aba | `closing.applications.areaHa` |
| G25 | Hectares no Diário de campo | `closing.applications.logAreaHa` |
| G26 | Diferença | `closing.applications.areaDifferenceHa` |
| A27 |  | texto a partir de `closing.applications.areaCheck` |

## Imprevistos

| Célula | Linha | No motor |
| --- | --- | --- |
| C6 |  | `closing.extras.byCategory.water_food` |
| C7 |  | `closing.extras.byCategory.fuel` |
| C8 |  | `closing.extras.byCategory.repairs` |
| C9 |  | `closing.extras.byCategory.materials` |
| C10 |  | `closing.extras.byCategory.extra_labor` |
| C11 |  | `closing.extras.byCategory.tolls_freight_lodging` |
| C12 |  | `closing.extras.byCategory.other` |
| C13 |  | `closing.extras.total` |

## Previsto x Realizado

| Célula | Linha | No motor |
| --- | --- | --- |
| B7 | Situação do diário de campo | texto a partir de `closing.fieldLogFilled`, `closing.fieldLog.fieldDays` |
| B11 | Hectares aplicados | `closing.factors.areaHa` |
| B12 | Dias de campo reais | `closing.factors.fieldDays` |
| B13 | Dias de viagem reais | `closing.factors.travelDays` |
| B14 | Horas de campo reais | `closing.factors.fieldHours` |
| B15 | Fator de hectares (real ÷ previsto) | `closing.factors.haFactor` |
| B16 | Fator de horas (real ÷ previsto) | `closing.factors.hourFactor` |
| B17 | Fator de dias (real ÷ previsto) | `closing.factors.dayFactor` |
| B18 | Fator de viagens (igual aos dias se voltam todo dia) | `closing.factors.tripFactor` |
| B22 | Dias de campo | `closing.operation.fieldDays.planned` |
| C22 | Dias de campo | `closing.operation.fieldDays.actual` |
| D22 | Dias de campo | `closing.operation.fieldDays.difference` |
| E22 | Dias de campo | `closing.operation.fieldDays.changePct` |
| B23 | Hectares aplicados | `closing.operation.hectares.planned` |
| C23 | Hectares aplicados | `closing.operation.hectares.actual` |
| D23 | Hectares aplicados | `closing.operation.hectares.difference` |
| E23 | Hectares aplicados | `closing.operation.hectares.changePct` |
| B24 | Hectares por dia | `closing.operation.haPerDay.planned` |
| C24 | Hectares por dia | `closing.operation.haPerDay.actual` |
| D24 | Hectares por dia | `closing.operation.haPerDay.difference` |
| E24 | Hectares por dia | `closing.operation.haPerDay.changePct` |
| B25 | Horas de voo de pulverização | `closing.operation.sprayFlightHours.planned` |
| C25 | Horas de voo de pulverização | `closing.operation.sprayFlightHours.actual` |
| D25 | Horas de voo de pulverização | `closing.operation.sprayFlightHours.difference` |
| E25 | Horas de voo de pulverização | `closing.operation.sprayFlightHours.changePct` |
| B26 | Horas de voo de mapeamento | `closing.operation.mappingFlightHours.planned` |
| C26 | Horas de voo de mapeamento | `closing.operation.mappingFlightHours.actual` |
| D26 | Horas de voo de mapeamento | `closing.operation.mappingFlightHours.difference` |
| E26 | Horas de voo de mapeamento | `closing.operation.mappingFlightHours.changePct` |
| B27 | Horas da equipe em campo (relógio) | `closing.operation.crewHours.planned` |
| C27 | Horas da equipe em campo (relógio) | `closing.operation.crewHours.actual` |
| D27 | Horas da equipe em campo (relógio) | `closing.operation.crewHours.difference` |
| E27 | Horas da equipe em campo (relógio) | `closing.operation.crewHours.changePct` |
| B28 | Ciclos de bateria | `closing.operation.batteryCycles.planned` |
| C28 | Ciclos de bateria | `closing.operation.batteryCycles.actual` |
| D28 | Ciclos de bateria | `closing.operation.batteryCycles.difference` |
| E28 | Ciclos de bateria | `closing.operation.batteryCycles.changePct` |
| B29 | Diesel do gerador (L) | `closing.operation.generatorDieselL.planned` |
| C29 | Diesel do gerador (L) | `closing.operation.generatorDieselL.actual` |
| D29 | Diesel do gerador (L) | `closing.operation.generatorDieselL.difference` |
| E29 | Diesel do gerador (L) | `closing.operation.generatorDieselL.changePct` |
| B30 | Diesel da Hilux (L) | `closing.operation.vehicleDieselL.planned` |
| C30 | Diesel da Hilux (L) | `closing.operation.vehicleDieselL.actual` |
| D30 | Diesel da Hilux (L) | `closing.operation.vehicleDieselL.difference` |
| E30 | Diesel da Hilux (L) | `closing.operation.vehicleDieselL.changePct` |
| B31 | Km rodados | `closing.operation.km.planned` |
| C31 | Km rodados | `closing.operation.km.actual` |
| D31 | Km rodados | `closing.operation.km.difference` |
| E31 | Km rodados | `closing.operation.km.changePct` |
| B35 | Mão de obra (auxiliares e piloto fixo) | `closing.categories[0].planned` |
| C35 | Mão de obra (auxiliares e piloto fixo) | `closing.categories[0].actual` |
| D35 | Mão de obra (auxiliares e piloto fixo) | `closing.categories[0].difference` |
| E35 | Mão de obra (auxiliares e piloto fixo) | `closing.categories[0].changePct` |
| G35 | Mão de obra (auxiliares e piloto fixo) | `closing.categories[0].plannedByDriver.perHa` |
| H35 | Mão de obra (auxiliares e piloto fixo) | `closing.categories[0].plannedByDriver.perFieldHour` |
| I35 | Mão de obra (auxiliares e piloto fixo) | `closing.categories[0].plannedByDriver.perFieldDay` |
| J35 | Mão de obra (auxiliares e piloto fixo) | `closing.categories[0].plannedByDriver.perTrip` |
| K35 | Mão de obra (auxiliares e piloto fixo) | `closing.categories[0].plannedByDriver.perKm` |
| L35 | Mão de obra (auxiliares e piloto fixo) | `closing.categories[0].plannedByDriver.fixed` |
| M35 | Mão de obra (auxiliares e piloto fixo) | `closing.categories[0].plannedByDriver.extraTrips` |
| B36 | Combustível – veículo | `closing.categories[1].planned` |
| C36 | Combustível – veículo | `closing.categories[1].actual` |
| D36 | Combustível – veículo | `closing.categories[1].difference` |
| E36 | Combustível – veículo | `closing.categories[1].changePct` |
| G36 | Combustível – veículo | `closing.categories[1].plannedByDriver.perHa` |
| H36 | Combustível – veículo | `closing.categories[1].plannedByDriver.perFieldHour` |
| I36 | Combustível – veículo | `closing.categories[1].plannedByDriver.perFieldDay` |
| J36 | Combustível – veículo | `closing.categories[1].plannedByDriver.perTrip` |
| K36 | Combustível – veículo | `closing.categories[1].plannedByDriver.perKm` |
| L36 | Combustível – veículo | `closing.categories[1].plannedByDriver.fixed` |
| M36 | Combustível – veículo | `closing.categories[1].plannedByDriver.extraTrips` |
| B37 | Veículo – manutenção, depreciação e seguro | `closing.categories[2].planned` |
| C37 | Veículo – manutenção, depreciação e seguro | `closing.categories[2].actual` |
| D37 | Veículo – manutenção, depreciação e seguro | `closing.categories[2].difference` |
| E37 | Veículo – manutenção, depreciação e seguro | `closing.categories[2].changePct` |
| G37 | Veículo – manutenção, depreciação e seguro | `closing.categories[2].plannedByDriver.perHa` |
| H37 | Veículo – manutenção, depreciação e seguro | `closing.categories[2].plannedByDriver.perFieldHour` |
| I37 | Veículo – manutenção, depreciação e seguro | `closing.categories[2].plannedByDriver.perFieldDay` |
| J37 | Veículo – manutenção, depreciação e seguro | `closing.categories[2].plannedByDriver.perTrip` |
| K37 | Veículo – manutenção, depreciação e seguro | `closing.categories[2].plannedByDriver.perKm` |
| L37 | Veículo – manutenção, depreciação e seguro | `closing.categories[2].plannedByDriver.fixed` |
| M37 | Veículo – manutenção, depreciação e seguro | `closing.categories[2].plannedByDriver.extraTrips` |
| B38 | Pedágios e hospedagem | `closing.categories[3].planned` |
| C38 | Pedágios e hospedagem | `closing.categories[3].actual` |
| D38 | Pedágios e hospedagem | `closing.categories[3].difference` |
| E38 | Pedágios e hospedagem | `closing.categories[3].changePct` |
| G38 | Pedágios e hospedagem | `closing.categories[3].plannedByDriver.perHa` |
| H38 | Pedágios e hospedagem | `closing.categories[3].plannedByDriver.perFieldHour` |
| I38 | Pedágios e hospedagem | `closing.categories[3].plannedByDriver.perFieldDay` |
| J38 | Pedágios e hospedagem | `closing.categories[3].plannedByDriver.perTrip` |
| K38 | Pedágios e hospedagem | `closing.categories[3].plannedByDriver.perKm` |
| L38 | Pedágios e hospedagem | `closing.categories[3].plannedByDriver.fixed` |
| M38 | Pedágios e hospedagem | `closing.categories[3].plannedByDriver.extraTrips` |
| B39 | Alimentação e água da equipe | `closing.categories[4].planned` |
| C39 | Alimentação e água da equipe | `closing.categories[4].actual` |
| D39 | Alimentação e água da equipe | `closing.categories[4].difference` |
| E39 | Alimentação e água da equipe | `closing.categories[4].changePct` |
| G39 | Alimentação e água da equipe | `closing.categories[4].plannedByDriver.perHa` |
| H39 | Alimentação e água da equipe | `closing.categories[4].plannedByDriver.perFieldHour` |
| I39 | Alimentação e água da equipe | `closing.categories[4].plannedByDriver.perFieldDay` |
| J39 | Alimentação e água da equipe | `closing.categories[4].plannedByDriver.perTrip` |
| K39 | Alimentação e água da equipe | `closing.categories[4].plannedByDriver.perKm` |
| L39 | Alimentação e água da equipe | `closing.categories[4].plannedByDriver.fixed` |
| M39 | Alimentação e água da equipe | `closing.categories[4].plannedByDriver.extraTrips` |
| B40 | Materiais e compras da fazenda | `closing.categories[5].planned` |
| C40 | Materiais e compras da fazenda | `closing.categories[5].actual` |
| D40 | Materiais e compras da fazenda | `closing.categories[5].difference` |
| E40 | Materiais e compras da fazenda | `closing.categories[5].changePct` |
| G40 | Materiais e compras da fazenda | `closing.categories[5].plannedByDriver.perHa` |
| H40 | Materiais e compras da fazenda | `closing.categories[5].plannedByDriver.perFieldHour` |
| I40 | Materiais e compras da fazenda | `closing.categories[5].plannedByDriver.perFieldDay` |
| J40 | Materiais e compras da fazenda | `closing.categories[5].plannedByDriver.perTrip` |
| K40 | Materiais e compras da fazenda | `closing.categories[5].plannedByDriver.perKm` |
| L40 | Materiais e compras da fazenda | `closing.categories[5].plannedByDriver.fixed` |
| M40 | Materiais e compras da fazenda | `closing.categories[5].plannedByDriver.extraTrips` |
| B41 | Viagens extras (visita e monitoramento) | `closing.categories[6].planned` |
| C41 | Viagens extras (visita e monitoramento) | `closing.categories[6].actual` |
| D41 | Viagens extras (visita e monitoramento) | `closing.categories[6].difference` |
| E41 | Viagens extras (visita e monitoramento) | `closing.categories[6].changePct` |
| G41 | Viagens extras (visita e monitoramento) | `closing.categories[6].plannedByDriver.perHa` |
| H41 | Viagens extras (visita e monitoramento) | `closing.categories[6].plannedByDriver.perFieldHour` |
| I41 | Viagens extras (visita e monitoramento) | `closing.categories[6].plannedByDriver.perFieldDay` |
| J41 | Viagens extras (visita e monitoramento) | `closing.categories[6].plannedByDriver.perTrip` |
| K41 | Viagens extras (visita e monitoramento) | `closing.categories[6].plannedByDriver.perKm` |
| L41 | Viagens extras (visita e monitoramento) | `closing.categories[6].plannedByDriver.fixed` |
| M41 | Viagens extras (visita e monitoramento) | `closing.categories[6].plannedByDriver.extraTrips` |
| B42 | Combustível – gerador | `closing.categories[7].planned` |
| C42 | Combustível – gerador | `closing.categories[7].actual` |
| D42 | Combustível – gerador | `closing.categories[7].difference` |
| E42 | Combustível – gerador | `closing.categories[7].changePct` |
| G42 | Combustível – gerador | `closing.categories[7].plannedByDriver.perHa` |
| H42 | Combustível – gerador | `closing.categories[7].plannedByDriver.perFieldHour` |
| I42 | Combustível – gerador | `closing.categories[7].plannedByDriver.perFieldDay` |
| J42 | Combustível – gerador | `closing.categories[7].plannedByDriver.perTrip` |
| K42 | Combustível – gerador | `closing.categories[7].plannedByDriver.perKm` |
| L42 | Combustível – gerador | `closing.categories[7].plannedByDriver.fixed` |
| M42 | Combustível – gerador | `closing.categories[7].plannedByDriver.extraTrips` |
| B43 | Gerador – depreciação, capital e manutenção | `closing.categories[8].planned` |
| C43 | Gerador – depreciação, capital e manutenção | `closing.categories[8].actual` |
| D43 | Gerador – depreciação, capital e manutenção | `closing.categories[8].difference` |
| E43 | Gerador – depreciação, capital e manutenção | `closing.categories[8].changePct` |
| G43 | Gerador – depreciação, capital e manutenção | `closing.categories[8].plannedByDriver.perHa` |
| H43 | Gerador – depreciação, capital e manutenção | `closing.categories[8].plannedByDriver.perFieldHour` |
| I43 | Gerador – depreciação, capital e manutenção | `closing.categories[8].plannedByDriver.perFieldDay` |
| J43 | Gerador – depreciação, capital e manutenção | `closing.categories[8].plannedByDriver.perTrip` |
| K43 | Gerador – depreciação, capital e manutenção | `closing.categories[8].plannedByDriver.perKm` |
| L43 | Gerador – depreciação, capital e manutenção | `closing.categories[8].plannedByDriver.fixed` |
| M43 | Gerador – depreciação, capital e manutenção | `closing.categories[8].plannedByDriver.extraTrips` |
| B44 | Energia elétrica (rede) | `closing.categories[9].planned` |
| C44 | Energia elétrica (rede) | `closing.categories[9].actual` |
| D44 | Energia elétrica (rede) | `closing.categories[9].difference` |
| E44 | Energia elétrica (rede) | `closing.categories[9].changePct` |
| G44 | Energia elétrica (rede) | `closing.categories[9].plannedByDriver.perHa` |
| H44 | Energia elétrica (rede) | `closing.categories[9].plannedByDriver.perFieldHour` |
| I44 | Energia elétrica (rede) | `closing.categories[9].plannedByDriver.perFieldDay` |
| J44 | Energia elétrica (rede) | `closing.categories[9].plannedByDriver.perTrip` |
| K44 | Energia elétrica (rede) | `closing.categories[9].plannedByDriver.perKm` |
| L44 | Energia elétrica (rede) | `closing.categories[9].plannedByDriver.fixed` |
| M44 | Energia elétrica (rede) | `closing.categories[9].plannedByDriver.extraTrips` |
| B45 | Drones – depreciação e capital | `closing.categories[10].planned` |
| C45 | Drones – depreciação e capital | `closing.categories[10].actual` |
| D45 | Drones – depreciação e capital | `closing.categories[10].difference` |
| E45 | Drones – depreciação e capital | `closing.categories[10].changePct` |
| G45 | Drones – depreciação e capital | `closing.categories[10].plannedByDriver.perHa` |
| H45 | Drones – depreciação e capital | `closing.categories[10].plannedByDriver.perFieldHour` |
| I45 | Drones – depreciação e capital | `closing.categories[10].plannedByDriver.perFieldDay` |
| J45 | Drones – depreciação e capital | `closing.categories[10].plannedByDriver.perTrip` |
| K45 | Drones – depreciação e capital | `closing.categories[10].plannedByDriver.perKm` |
| L45 | Drones – depreciação e capital | `closing.categories[10].plannedByDriver.fixed` |
| M45 | Drones – depreciação e capital | `closing.categories[10].plannedByDriver.extraTrips` |
| B46 | Drones – manutenção e consumíveis | `closing.categories[11].planned` |
| C46 | Drones – manutenção e consumíveis | `closing.categories[11].actual` |
| D46 | Drones – manutenção e consumíveis | `closing.categories[11].difference` |
| E46 | Drones – manutenção e consumíveis | `closing.categories[11].changePct` |
| G46 | Drones – manutenção e consumíveis | `closing.categories[11].plannedByDriver.perHa` |
| H46 | Drones – manutenção e consumíveis | `closing.categories[11].plannedByDriver.perFieldHour` |
| I46 | Drones – manutenção e consumíveis | `closing.categories[11].plannedByDriver.perFieldDay` |
| J46 | Drones – manutenção e consumíveis | `closing.categories[11].plannedByDriver.perTrip` |
| K46 | Drones – manutenção e consumíveis | `closing.categories[11].plannedByDriver.perKm` |
| L46 | Drones – manutenção e consumíveis | `closing.categories[11].plannedByDriver.fixed` |
| M46 | Drones – manutenção e consumíveis | `closing.categories[11].plannedByDriver.extraTrips` |
| B47 | Drones – seguro e reserva de acidentes | `closing.categories[12].planned` |
| C47 | Drones – seguro e reserva de acidentes | `closing.categories[12].actual` |
| D47 | Drones – seguro e reserva de acidentes | `closing.categories[12].difference` |
| E47 | Drones – seguro e reserva de acidentes | `closing.categories[12].changePct` |
| G47 | Drones – seguro e reserva de acidentes | `closing.categories[12].plannedByDriver.perHa` |
| H47 | Drones – seguro e reserva de acidentes | `closing.categories[12].plannedByDriver.perFieldHour` |
| I47 | Drones – seguro e reserva de acidentes | `closing.categories[12].plannedByDriver.perFieldDay` |
| J47 | Drones – seguro e reserva de acidentes | `closing.categories[12].plannedByDriver.perTrip` |
| K47 | Drones – seguro e reserva de acidentes | `closing.categories[12].plannedByDriver.perKm` |
| L47 | Drones – seguro e reserva de acidentes | `closing.categories[12].plannedByDriver.fixed` |
| M47 | Drones – seguro e reserva de acidentes | `closing.categories[12].plannedByDriver.extraTrips` |
| B48 | Baterias (desgaste por ciclo) | `closing.categories[13].planned` |
| C48 | Baterias (desgaste por ciclo) | `closing.categories[13].actual` |
| D48 | Baterias (desgaste por ciclo) | `closing.categories[13].difference` |
| E48 | Baterias (desgaste por ciclo) | `closing.categories[13].changePct` |
| G48 | Baterias (desgaste por ciclo) | `closing.categories[13].plannedByDriver.perHa` |
| H48 | Baterias (desgaste por ciclo) | `closing.categories[13].plannedByDriver.perFieldHour` |
| I48 | Baterias (desgaste por ciclo) | `closing.categories[13].plannedByDriver.perFieldDay` |
| J48 | Baterias (desgaste por ciclo) | `closing.categories[13].plannedByDriver.perTrip` |
| K48 | Baterias (desgaste por ciclo) | `closing.categories[13].plannedByDriver.perKm` |
| L48 | Baterias (desgaste por ciclo) | `closing.categories[13].plannedByDriver.fixed` |
| M48 | Baterias (desgaste por ciclo) | `closing.categories[13].plannedByDriver.extraTrips` |
| B49 | EPIs | `closing.categories[14].planned` |
| C49 | EPIs | `closing.categories[14].actual` |
| D49 | EPIs | `closing.categories[14].difference` |
| E49 | EPIs | `closing.categories[14].changePct` |
| G49 | EPIs | `closing.categories[14].plannedByDriver.perHa` |
| H49 | EPIs | `closing.categories[14].plannedByDriver.perFieldHour` |
| I49 | EPIs | `closing.categories[14].plannedByDriver.perFieldDay` |
| J49 | EPIs | `closing.categories[14].plannedByDriver.perTrip` |
| K49 | EPIs | `closing.categories[14].plannedByDriver.perKm` |
| L49 | EPIs | `closing.categories[14].plannedByDriver.fixed` |
| M49 | EPIs | `closing.categories[14].plannedByDriver.extraTrips` |
| B50 | Equipamentos de apoio | `closing.categories[15].planned` |
| C50 | Equipamentos de apoio | `closing.categories[15].actual` |
| D50 | Equipamentos de apoio | `closing.categories[15].difference` |
| E50 | Equipamentos de apoio | `closing.categories[15].changePct` |
| G50 | Equipamentos de apoio | `closing.categories[15].plannedByDriver.perHa` |
| H50 | Equipamentos de apoio | `closing.categories[15].plannedByDriver.perFieldHour` |
| I50 | Equipamentos de apoio | `closing.categories[15].plannedByDriver.perFieldDay` |
| J50 | Equipamentos de apoio | `closing.categories[15].plannedByDriver.perTrip` |
| K50 | Equipamentos de apoio | `closing.categories[15].plannedByDriver.perKm` |
| L50 | Equipamentos de apoio | `closing.categories[15].plannedByDriver.fixed` |
| M50 | Equipamentos de apoio | `closing.categories[15].plannedByDriver.extraTrips` |
| B51 | Água, produtos e embalagens | `closing.categories[16].planned` |
| C51 | Água, produtos e embalagens | `closing.categories[16].actual` |
| D51 | Água, produtos e embalagens | `closing.categories[16].difference` |
| E51 | Água, produtos e embalagens | `closing.categories[16].changePct` |
| G51 | Água, produtos e embalagens | `closing.categories[16].plannedByDriver.perHa` |
| H51 | Água, produtos e embalagens | `closing.categories[16].plannedByDriver.perFieldHour` |
| I51 | Água, produtos e embalagens | `closing.categories[16].plannedByDriver.perFieldDay` |
| J51 | Água, produtos e embalagens | `closing.categories[16].plannedByDriver.perTrip` |
| K51 | Água, produtos e embalagens | `closing.categories[16].plannedByDriver.perKm` |
| L51 | Água, produtos e embalagens | `closing.categories[16].plannedByDriver.fixed` |
| M51 | Água, produtos e embalagens | `closing.categories[16].plannedByDriver.extraTrips` |
| B52 | Taxas, ART e documentos | `closing.categories[17].planned` |
| C52 | Taxas, ART e documentos | `closing.categories[17].actual` |
| D52 | Taxas, ART e documentos | `closing.categories[17].difference` |
| E52 | Taxas, ART e documentos | `closing.categories[17].changePct` |
| G52 | Taxas, ART e documentos | `closing.categories[17].plannedByDriver.perHa` |
| H52 | Taxas, ART e documentos | `closing.categories[17].plannedByDriver.perFieldHour` |
| I52 | Taxas, ART e documentos | `closing.categories[17].plannedByDriver.perFieldDay` |
| J52 | Taxas, ART e documentos | `closing.categories[17].plannedByDriver.perTrip` |
| K52 | Taxas, ART e documentos | `closing.categories[17].plannedByDriver.perKm` |
| L52 | Taxas, ART e documentos | `closing.categories[17].plannedByDriver.fixed` |
| M52 | Taxas, ART e documentos | `closing.categories[17].plannedByDriver.extraTrips` |
| B53 | Mapeamento e monitoramento | `closing.categories[18].planned` |
| C53 | Mapeamento e monitoramento | `closing.categories[18].actual` |
| D53 | Mapeamento e monitoramento | `closing.categories[18].difference` |
| E53 | Mapeamento e monitoramento | `closing.categories[18].changePct` |
| G53 | Mapeamento e monitoramento | `closing.categories[18].plannedByDriver.perHa` |
| H53 | Mapeamento e monitoramento | `closing.categories[18].plannedByDriver.perFieldHour` |
| I53 | Mapeamento e monitoramento | `closing.categories[18].plannedByDriver.perFieldDay` |
| J53 | Mapeamento e monitoramento | `closing.categories[18].plannedByDriver.perTrip` |
| K53 | Mapeamento e monitoramento | `closing.categories[18].plannedByDriver.perKm` |
| L53 | Mapeamento e monitoramento | `closing.categories[18].plannedByDriver.fixed` |
| M53 | Mapeamento e monitoramento | `closing.categories[18].plannedByDriver.extraTrips` |
| B54 | Materiais de limpeza dos drones | `closing.categories[19].planned` |
| C54 | Materiais de limpeza dos drones | `closing.categories[19].actual` |
| D54 | Materiais de limpeza dos drones | `closing.categories[19].difference` |
| E54 | Materiais de limpeza dos drones | `closing.categories[19].changePct` |
| G54 | Materiais de limpeza dos drones | `closing.categories[19].plannedByDriver.perHa` |
| H54 | Materiais de limpeza dos drones | `closing.categories[19].plannedByDriver.perFieldHour` |
| I54 | Materiais de limpeza dos drones | `closing.categories[19].plannedByDriver.perFieldDay` |
| J54 | Materiais de limpeza dos drones | `closing.categories[19].plannedByDriver.perTrip` |
| K54 | Materiais de limpeza dos drones | `closing.categories[19].plannedByDriver.perKm` |
| L54 | Materiais de limpeza dos drones | `closing.categories[19].plannedByDriver.fixed` |
| M54 | Materiais de limpeza dos drones | `closing.categories[19].plannedByDriver.extraTrips` |
| B55 | Limpeza, descarte e efluentes | `closing.categories[20].planned` |
| C55 | Limpeza, descarte e efluentes | `closing.categories[20].actual` |
| D55 | Limpeza, descarte e efluentes | `closing.categories[20].difference` |
| E55 | Limpeza, descarte e efluentes | `closing.categories[20].changePct` |
| G55 | Limpeza, descarte e efluentes | `closing.categories[20].plannedByDriver.perHa` |
| H55 | Limpeza, descarte e efluentes | `closing.categories[20].plannedByDriver.perFieldHour` |
| I55 | Limpeza, descarte e efluentes | `closing.categories[20].plannedByDriver.perFieldDay` |
| J55 | Limpeza, descarte e efluentes | `closing.categories[20].plannedByDriver.perTrip` |
| K55 | Limpeza, descarte e efluentes | `closing.categories[20].plannedByDriver.perKm` |
| L55 | Limpeza, descarte e efluentes | `closing.categories[20].plannedByDriver.fixed` |
| M55 | Limpeza, descarte e efluentes | `closing.categories[20].plannedByDriver.extraTrips` |
| B56 | Custos fixos rateados | `closing.categories[21].planned` |
| C56 | Custos fixos rateados | `closing.categories[21].actual` |
| D56 | Custos fixos rateados | `closing.categories[21].difference` |
| E56 | Custos fixos rateados | `closing.categories[21].changePct` |
| G56 | Custos fixos rateados | `closing.categories[21].plannedByDriver.perHa` |
| H56 | Custos fixos rateados | `closing.categories[21].plannedByDriver.perFieldHour` |
| I56 | Custos fixos rateados | `closing.categories[21].plannedByDriver.perFieldDay` |
| J56 | Custos fixos rateados | `closing.categories[21].plannedByDriver.perTrip` |
| K56 | Custos fixos rateados | `closing.categories[21].plannedByDriver.perKm` |
| L56 | Custos fixos rateados | `closing.categories[21].plannedByDriver.fixed` |
| M56 | Custos fixos rateados | `closing.categories[21].plannedByDriver.extraTrips` |
| B57 | CUSTO DIRETO (modelo) | `closing.directCost.planned` |
| C57 | CUSTO DIRETO (modelo) | `closing.directCost.actual` |
| D57 | CUSTO DIRETO (modelo) | `closing.directCost.difference` |
| E57 | CUSTO DIRETO (modelo) | `closing.directCost.changePct` |
| C59 | Água e alimentação | `closing.extrasByCategory[0].actual` |
| D59 | Água e alimentação | `closing.extrasByCategory[0].difference` |
| C60 | Combustível (extra) | `closing.extrasByCategory[1].actual` |
| D60 | Combustível (extra) | `closing.extrasByCategory[1].difference` |
| C61 | Conserto e peças | `closing.extrasByCategory[2].actual` |
| D61 | Conserto e peças | `closing.extrasByCategory[2].difference` |
| C62 | Materiais | `closing.extrasByCategory[3].actual` |
| D62 | Materiais | `closing.extrasByCategory[3].difference` |
| C63 | Diárias extras e pessoal | `closing.extrasByCategory[4].actual` |
| D63 | Diárias extras e pessoal | `closing.extrasByCategory[4].difference` |
| C64 | Pedágio / frete / hospedagem | `closing.extrasByCategory[5].actual` |
| D64 | Pedágio / frete / hospedagem | `closing.extrasByCategory[5].difference` |
| C65 | Outros | `closing.extrasByCategory[6].actual` |
| D65 | Outros | `closing.extrasByCategory[6].difference` |
| C66 | Sem categoria | `closing.extrasByCategory[7].actual` |
| D66 | Sem categoria | `closing.extrasByCategory[7].difference` |
| B67 | TOTAL DE IMPREVISTOS | `closing.extrasTotal.planned` |
| C67 | TOTAL DE IMPREVISTOS | `closing.extrasTotal.actual` |
| D67 | TOTAL DE IMPREVISTOS | `closing.extrasTotal.difference` |
| B68 | Contingência prevista (colchão para imprevistos) | `closing.contingency` |
| B69 | CUSTO TOTAL | `closing.totalCost.planned` |
| C69 | CUSTO TOTAL | `closing.totalCost.actual` |
| D69 | CUSTO TOTAL | `closing.totalCost.difference` |
| E69 | CUSTO TOTAL | `closing.totalCost.changePct` |
| B70 | Folga (+) ou estouro (−) da contingência | `closing.contingencySlack` |
| B71 | Custo real total (sem a porcentagem do piloto) | `closing.actualTotalCost` |
| B75 | Receita | `closing.financial.revenue.planned` |
| C75 | Receita | `closing.financial.revenue.actual` |
| D75 | Receita | `closing.financial.revenue.difference` |
| E75 | Receita | `closing.financial.revenue.changePct` |
| B76 | Impostos, inadimplência, taxas e custo financeiro | `closing.financial.deductions.planned` |
| C76 | Impostos, inadimplência, taxas e custo financeiro | `closing.financial.deductions.actual` |
| D76 | Impostos, inadimplência, taxas e custo financeiro | `closing.financial.deductions.difference` |
| E76 | Impostos, inadimplência, taxas e custo financeiro | `closing.financial.deductions.changePct` |
| B77 | Custo total | `closing.financial.totalCost.planned` |
| C77 | Custo total | `closing.financial.totalCost.actual` |
| D77 | Custo total | `closing.financial.totalCost.difference` |
| E77 | Custo total | `closing.financial.totalCost.changePct` |
| B78 | Ganho do(s) piloto(s) (porcentagem) | `closing.financial.pilotEarnings.planned` |
| C78 | Ganho do(s) piloto(s) (porcentagem) | `closing.financial.pilotEarnings.actual` |
| D78 | Ganho do(s) piloto(s) (porcentagem) | `closing.financial.pilotEarnings.difference` |
| E78 | Ganho do(s) piloto(s) (porcentagem) | `closing.financial.pilotEarnings.changePct` |
| B79 | LUCRO LÍQUIDO DO DONO | `closing.financial.ownerProfit.planned` |
| C79 | LUCRO LÍQUIDO DO DONO | `closing.financial.ownerProfit.actual` |
| D79 | LUCRO LÍQUIDO DO DONO | `closing.financial.ownerProfit.difference` |
| E79 | LUCRO LÍQUIDO DO DONO | `closing.financial.ownerProfit.changePct` |
| B80 | Margem líquida do dono | `closing.financial.ownerMarginPct.planned` |
| C80 | Margem líquida do dono | `closing.financial.ownerMarginPct.actual` |
| D80 | Margem líquida do dono | `closing.financial.ownerMarginPct.difference` |
| B81 | Lucro do dono por dia de campo | `closing.financial.ownerProfitPerFieldDay.planned` |
| C81 | Lucro do dono por dia de campo | `closing.financial.ownerProfitPerFieldDay.actual` |
| D81 | Lucro do dono por dia de campo | `closing.financial.ownerProfitPerFieldDay.difference` |
| E81 | Lucro do dono por dia de campo | `closing.financial.ownerProfitPerFieldDay.changePct` |
| B82 | Custo total por hectare | `closing.financial.totalCostPerHa.planned` |
| C82 | Custo total por hectare | `closing.financial.totalCostPerHa.actual` |
| D82 | Custo total por hectare | `closing.financial.totalCostPerHa.difference` |
| E82 | Custo total por hectare | `closing.financial.totalCostPerHa.changePct` |
| B83 | Auxiliar(es) – total de diárias | `closing.financial.helpersTotal.planned` |
| C83 | Auxiliar(es) – total de diárias | `closing.financial.helpersTotal.actual` |
| D83 | Auxiliar(es) – total de diárias | `closing.financial.helpersTotal.difference` |
| E83 | Auxiliar(es) – total de diárias | `closing.financial.helpersTotal.changePct` |
| B84 | Situação do resultado real | texto a partir de `closing.status` |
| B87 | Custo de UM dia a mais de campo | `closing.extraDayCost` |
| B88 | Dias a mais que o previsto | `closing.extraDays` |
| B89 | Custo estimado dos dias a mais | `closing.extraDaysCost` |

## Orçamento

| Célula | Linha | No motor |
| --- | --- | --- |
| C11 |  | texto do documento: texto do documento (F6/F8): repete dado digitado do serviço ou da empresa |
| C12 |  | texto do documento: texto do documento (F6/F8): repete dado digitado do serviço ou da empresa |
| C13 |  | texto do documento: texto do documento (F6/F8): repete dado digitado do serviço ou da empresa |
| C14 |  | `quote.areaHa` |
| C15 |  | `quote.applicationRateLHa` |
| C16 |  | `quote.fieldDays` |
| C20 |  | `quote.areaHa` |
| E20 |  | `quote.pricePerHa` |
| F20 |  | `quote.total` |
| C21 |  | texto do documento: texto do documento (F6): o que está incluso, pelas opções do serviço |
| C22 |  | texto do documento: texto do documento (F6): o que está incluso, pelas opções do serviço |
| C23 |  | texto do documento: texto do documento (F6): o que está incluso, pelas opções do serviço |
| C24 |  | texto do documento: texto do documento (F6): o que está incluso, pelas opções do serviço |
| F25 |  | `quote.total` |
| C28 |  | texto do documento: frase do documento (F6) com prazo de pagamento ou validade |
| C29 |  | texto do documento: frase do documento (F6) com prazo de pagamento ou validade |

## Relatório final

| Célula | Linha | No motor |
| --- | --- | --- |
| C5 | Contratada | texto do documento: texto do documento (F6/F8): repete dado digitado do serviço ou da empresa |
| C6 | Cliente / propriedade | texto do documento: texto do documento (F6/F8): repete dado digitado do serviço ou da empresa |
| C7 | Cultura e alvo | texto do documento: texto do documento (F6/F8): repete dado digitado do serviço ou da empresa |
| C11 | Aeronave | texto do documento: texto do documento (F6/F8): repete dado digitado do serviço ou da empresa |
| D17 | Área tratada (ha) | `finalReport.figures.treatedAreaHa.planned` |
| F17 | Área tratada (ha) | `finalReport.figures.treatedAreaHa.actual` |
| D18 | Dias de campo | `finalReport.figures.fieldDays.planned` |
| F18 | Dias de campo | `finalReport.figures.fieldDays.actual` |
| D19 | Hectares por dia | `finalReport.figures.haPerDay.planned` |
| F19 | Hectares por dia | `finalReport.figures.haPerDay.actual` |
| D20 | Horas de voo de pulverização (h) | `finalReport.figures.sprayFlightHours.planned` |
| F20 | Horas de voo de pulverização (h) | `finalReport.figures.sprayFlightHours.actual` |
| D21 | Voos / ciclos de bateria | `finalReport.figures.flights.planned` |
| F21 | Voos / ciclos de bateria | `finalReport.figures.flights.actual` |
| D22 | Calda total aplicada (L) | `finalReport.figures.sprayVolumeL.planned` |
| F22 | Calda total aplicada (L) | `finalReport.figures.sprayVolumeL.actual` |
| D23 | Taxa média de aplicação (L/ha) | `finalReport.figures.sprayRateLHa.planned` |
| F23 | Taxa média de aplicação (L/ha) | `finalReport.figures.sprayRateLHa.actual` |
| A27 |  | `closing.applications.averageHeightM` |
| C27 |  | `closing.applications.averageSpeedMs` |
| E27 |  | `closing.applications.averageSwathM` |
| G27 |  | `closing.applications.averageTemperatureC` |
| A29 |  | `closing.applications.averageHumidityPct` |
| C29 |  | `closing.applications.maxWindKmh` |
| E29 |  | `closing.applications.averageSprayRateLHa` |
| G29 |  | `finalReport.haPerFlightHour` |
| A33 |  | texto do documento: texto do documento (F8): data, talhão e produto digitados |
| B33 |  | texto do documento: texto do documento (F8): data, talhão e produto digitados |
| C33 |  | texto do documento: texto do documento (F8): data, talhão e produto digitados |
| E33 |  | `finalReport.applications[0].dosePerHa` |
| F33 |  | `finalReport.applications[0].sprayRateLHa` |
| G33 |  | `finalReport.applications[0].areaHa` |
| H33 |  | `finalReport.applications[0].sprayVolumeL` |
| A34 |  | texto do documento: texto do documento (F8): resumo da aplicação montado com os números do app |
| A35 |  | texto do documento: texto do documento (F8): data, talhão e produto digitados |
| B35 |  | texto do documento: texto do documento (F8): data, talhão e produto digitados |
| C35 |  | texto do documento: texto do documento (F8): data, talhão e produto digitados |
| E35 |  | `finalReport.applications[1].dosePerHa` |
| F35 |  | `finalReport.applications[1].sprayRateLHa` |
| G35 |  | `finalReport.applications[1].areaHa` |
| H35 |  | `finalReport.applications[1].sprayVolumeL` |
| A36 |  | texto do documento: texto do documento (F8): resumo da aplicação montado com os números do app |
| A37 |  | texto do documento: texto do documento (F8): data, talhão e produto digitados |
| B37 |  | texto do documento: texto do documento (F8): data, talhão e produto digitados |
| C37 |  | texto do documento: texto do documento (F8): data, talhão e produto digitados |
| E37 |  | `finalReport.applications[2].dosePerHa` |
| F37 |  | `finalReport.applications[2].sprayRateLHa` |
| G37 |  | `finalReport.applications[2].areaHa` |
| H37 |  | `finalReport.applications[2].sprayVolumeL` |
| A38 |  | texto do documento: texto do documento (F8): resumo da aplicação montado com os números do app |
| A39 |  | texto do documento: texto do documento (F8): data, talhão e produto digitados |
| B39 |  | texto do documento: texto do documento (F8): data, talhão e produto digitados |
| C39 |  | texto do documento: texto do documento (F8): data, talhão e produto digitados |
| E39 |  | `finalReport.applications[3].dosePerHa` |
| F39 |  | `finalReport.applications[3].sprayRateLHa` |
| G39 |  | `finalReport.applications[3].areaHa` |
| H39 |  | `finalReport.applications[3].sprayVolumeL` |
| A40 |  | texto do documento: texto do documento (F8): resumo da aplicação montado com os números do app |
| A41 |  | texto do documento: texto do documento (F8): data, talhão e produto digitados |
| B41 |  | texto do documento: texto do documento (F8): data, talhão e produto digitados |
| C41 |  | texto do documento: texto do documento (F8): data, talhão e produto digitados |
| E41 |  | `finalReport.applications[4].dosePerHa` |
| F41 |  | `finalReport.applications[4].sprayRateLHa` |
| G41 |  | `finalReport.applications[4].areaHa` |
| H41 |  | `finalReport.applications[4].sprayVolumeL` |
| A42 |  | texto do documento: texto do documento (F8): resumo da aplicação montado com os números do app |
| A43 |  | texto do documento: texto do documento (F8): data, talhão e produto digitados |
| B43 |  | texto do documento: texto do documento (F8): data, talhão e produto digitados |
| C43 |  | texto do documento: texto do documento (F8): data, talhão e produto digitados |
| E43 |  | `finalReport.applications[5].dosePerHa` |
| F43 |  | `finalReport.applications[5].sprayRateLHa` |
| G43 |  | `finalReport.applications[5].areaHa` |
| H43 |  | `finalReport.applications[5].sprayVolumeL` |
| A44 |  | texto do documento: texto do documento (F8): resumo da aplicação montado com os números do app |
| A45 |  | texto do documento: texto do documento (F8): data, talhão e produto digitados |
| B45 |  | texto do documento: texto do documento (F8): data, talhão e produto digitados |
| C45 |  | texto do documento: texto do documento (F8): data, talhão e produto digitados |
| E45 |  | `finalReport.applications[6].dosePerHa` |
| F45 |  | `finalReport.applications[6].sprayRateLHa` |
| G45 |  | `finalReport.applications[6].areaHa` |
| H45 |  | `finalReport.applications[6].sprayVolumeL` |
| A46 |  | texto do documento: texto do documento (F8): resumo da aplicação montado com os números do app |
| A47 |  | texto do documento: texto do documento (F8): data, talhão e produto digitados |
| B47 |  | texto do documento: texto do documento (F8): data, talhão e produto digitados |
| C47 |  | texto do documento: texto do documento (F8): data, talhão e produto digitados |
| E47 |  | `finalReport.applications[7].dosePerHa` |
| F47 |  | `finalReport.applications[7].sprayRateLHa` |
| G47 |  | `finalReport.applications[7].areaHa` |
| H47 |  | `finalReport.applications[7].sprayVolumeL` |
| A48 |  | texto do documento: texto do documento (F8): resumo da aplicação montado com os números do app |
| A49 |  | texto do documento: texto do documento (F8): data, talhão e produto digitados |
| B49 |  | texto do documento: texto do documento (F8): data, talhão e produto digitados |
| C49 |  | texto do documento: texto do documento (F8): data, talhão e produto digitados |
| E49 |  | `finalReport.applications[8].dosePerHa` |
| F49 |  | `finalReport.applications[8].sprayRateLHa` |
| G49 |  | `finalReport.applications[8].areaHa` |
| H49 |  | `finalReport.applications[8].sprayVolumeL` |
| A50 |  | texto do documento: texto do documento (F8): resumo da aplicação montado com os números do app |
| A51 |  | texto do documento: texto do documento (F8): data, talhão e produto digitados |
| B51 |  | texto do documento: texto do documento (F8): data, talhão e produto digitados |
| C51 |  | texto do documento: texto do documento (F8): data, talhão e produto digitados |
| E51 |  | `finalReport.applications[9].dosePerHa` |
| F51 |  | `finalReport.applications[9].sprayRateLHa` |
| G51 |  | `finalReport.applications[9].areaHa` |
| H51 |  | `finalReport.applications[9].sprayVolumeL` |
| A52 |  | texto do documento: texto do documento (F8): resumo da aplicação montado com os números do app |
| A53 |  | texto do documento: texto do documento (F8): data, talhão e produto digitados |
| B53 |  | texto do documento: texto do documento (F8): data, talhão e produto digitados |
| C53 |  | texto do documento: texto do documento (F8): data, talhão e produto digitados |
| E53 |  | `finalReport.applications[10].dosePerHa` |
| F53 |  | `finalReport.applications[10].sprayRateLHa` |
| G53 |  | `finalReport.applications[10].areaHa` |
| H53 |  | `finalReport.applications[10].sprayVolumeL` |
| A54 |  | texto do documento: texto do documento (F8): resumo da aplicação montado com os números do app |
| A55 |  | texto do documento: texto do documento (F8): data, talhão e produto digitados |
| B55 |  | texto do documento: texto do documento (F8): data, talhão e produto digitados |
| C55 |  | texto do documento: texto do documento (F8): data, talhão e produto digitados |
| E55 |  | `finalReport.applications[11].dosePerHa` |
| F55 |  | `finalReport.applications[11].sprayRateLHa` |
| G55 |  | `finalReport.applications[11].areaHa` |
| H55 |  | `finalReport.applications[11].sprayVolumeL` |
| A56 |  | texto do documento: texto do documento (F8): resumo da aplicação montado com os números do app |
| A57 |  | texto do documento: texto do documento (F8): data, talhão e produto digitados |
| B57 |  | texto do documento: texto do documento (F8): data, talhão e produto digitados |
| C57 |  | texto do documento: texto do documento (F8): data, talhão e produto digitados |
| E57 |  | `finalReport.applications[12].dosePerHa` |
| F57 |  | `finalReport.applications[12].sprayRateLHa` |
| G57 |  | `finalReport.applications[12].areaHa` |
| H57 |  | `finalReport.applications[12].sprayVolumeL` |
| A58 |  | texto do documento: texto do documento (F8): resumo da aplicação montado com os números do app |
| A59 |  | texto do documento: texto do documento (F8): data, talhão e produto digitados |
| B59 |  | texto do documento: texto do documento (F8): data, talhão e produto digitados |
| C59 |  | texto do documento: texto do documento (F8): data, talhão e produto digitados |
| E59 |  | `finalReport.applications[13].dosePerHa` |
| F59 |  | `finalReport.applications[13].sprayRateLHa` |
| G59 |  | `finalReport.applications[13].areaHa` |
| H59 |  | `finalReport.applications[13].sprayVolumeL` |
| A60 |  | texto do documento: texto do documento (F8): resumo da aplicação montado com os números do app |
| A61 |  | texto do documento: texto do documento (F8): data, talhão e produto digitados |
| B61 |  | texto do documento: texto do documento (F8): data, talhão e produto digitados |
| C61 |  | texto do documento: texto do documento (F8): data, talhão e produto digitados |
| E61 |  | `finalReport.applications[14].dosePerHa` |
| F61 |  | `finalReport.applications[14].sprayRateLHa` |
| G61 |  | `finalReport.applications[14].areaHa` |
| H61 |  | `finalReport.applications[14].sprayVolumeL` |
| A62 |  | texto do documento: texto do documento (F8): resumo da aplicação montado com os números do app |
| A63 |  | texto a partir de `finalReport.hasApplications` |
| G63 |  | `closing.applications.areaHa` |
| H63 |  | `closing.applications.sprayVolumeL` |
| F66 | Valor do serviço por hectare | `finalReport.pricePerHa` |
| F67 | Valor previsto na proposta | `finalReport.quotedTotal` |
| F68 | Valor final do serviço (área tratada × valor por ha) | `finalReport.finalValue` |
| F69 | Dias de campo a mais que o previsto | `finalReport.extraFieldDays` |
| C70 | Pagamento | texto do documento: frase do documento (F8) com o prazo de pagamento |

## Relatório interno

| Célula | Linha | No motor |
| --- | --- | --- |
| B6 | Receita | `closing.financial.revenue.planned` |
| C6 | Receita | `closing.financial.revenue.actual` |
| D6 | Receita | `closing.financial.revenue.difference` |
| E6 | Receita | `closing.financial.revenue.changePct` |
| B7 | Impostos, inadimplência, taxas e custo financeiro | `closing.financial.deductions.planned` |
| C7 | Impostos, inadimplência, taxas e custo financeiro | `closing.financial.deductions.actual` |
| D7 | Impostos, inadimplência, taxas e custo financeiro | `closing.financial.deductions.difference` |
| E7 | Impostos, inadimplência, taxas e custo financeiro | `closing.financial.deductions.changePct` |
| B8 | Custo total | `closing.financial.totalCost.planned` |
| C8 | Custo total | `closing.financial.totalCost.actual` |
| D8 | Custo total | `closing.financial.totalCost.difference` |
| E8 | Custo total | `closing.financial.totalCost.changePct` |
| B9 | Ganho do(s) piloto(s) | `closing.financial.pilotEarnings.planned` |
| C9 | Ganho do(s) piloto(s) | `closing.financial.pilotEarnings.actual` |
| D9 | Ganho do(s) piloto(s) | `closing.financial.pilotEarnings.difference` |
| E9 | Ganho do(s) piloto(s) | `closing.financial.pilotEarnings.changePct` |
| B10 | LUCRO LÍQUIDO DO DONO | `closing.financial.ownerProfit.planned` |
| C10 | LUCRO LÍQUIDO DO DONO | `closing.financial.ownerProfit.actual` |
| D10 | LUCRO LÍQUIDO DO DONO | `closing.financial.ownerProfit.difference` |
| E10 | LUCRO LÍQUIDO DO DONO | `closing.financial.ownerProfit.changePct` |
| B11 | Margem líquida do dono | `closing.financial.ownerMarginPct.planned` |
| C11 | Margem líquida do dono | `closing.financial.ownerMarginPct.actual` |
| D11 | Margem líquida do dono | `closing.financial.ownerMarginPct.difference` |
| E11 | Margem líquida do dono | sempre vazio |
| B12 | Lucro do dono por dia de campo | `closing.financial.ownerProfitPerFieldDay.planned` |
| C12 | Lucro do dono por dia de campo | `closing.financial.ownerProfitPerFieldDay.actual` |
| D12 | Lucro do dono por dia de campo | `closing.financial.ownerProfitPerFieldDay.difference` |
| E12 | Lucro do dono por dia de campo | `closing.financial.ownerProfitPerFieldDay.changePct` |
| B13 | Custo total por hectare | `closing.financial.totalCostPerHa.planned` |
| C13 | Custo total por hectare | `closing.financial.totalCostPerHa.actual` |
| D13 | Custo total por hectare | `closing.financial.totalCostPerHa.difference` |
| E13 | Custo total por hectare | `closing.financial.totalCostPerHa.changePct` |
| B14 | Auxiliar(es) – total de diárias | `closing.financial.helpersTotal.planned` |
| C14 | Auxiliar(es) – total de diárias | `closing.financial.helpersTotal.actual` |
| D14 | Auxiliar(es) – total de diárias | `closing.financial.helpersTotal.difference` |
| E14 | Auxiliar(es) – total de diárias | `closing.financial.helpersTotal.changePct` |
| A15 |  | texto a partir de `closing.status` |
| B19 | Dias de campo | `closing.operation.fieldDays.planned` |
| C19 | Dias de campo | `closing.operation.fieldDays.actual` |
| D19 | Dias de campo | `closing.operation.fieldDays.difference` |
| E19 | Dias de campo | `closing.operation.fieldDays.changePct` |
| B20 | Hectares aplicados | `closing.operation.hectares.planned` |
| C20 | Hectares aplicados | `closing.operation.hectares.actual` |
| D20 | Hectares aplicados | `closing.operation.hectares.difference` |
| E20 | Hectares aplicados | `closing.operation.hectares.changePct` |
| B21 | Hectares por dia | `closing.operation.haPerDay.planned` |
| C21 | Hectares por dia | `closing.operation.haPerDay.actual` |
| D21 | Hectares por dia | `closing.operation.haPerDay.difference` |
| E21 | Hectares por dia | `closing.operation.haPerDay.changePct` |
| B22 | Horas de voo de pulverização | `closing.operation.sprayFlightHours.planned` |
| C22 | Horas de voo de pulverização | `closing.operation.sprayFlightHours.actual` |
| D22 | Horas de voo de pulverização | `closing.operation.sprayFlightHours.difference` |
| E22 | Horas de voo de pulverização | `closing.operation.sprayFlightHours.changePct` |
| B23 | Horas de voo de mapeamento | `closing.operation.mappingFlightHours.planned` |
| C23 | Horas de voo de mapeamento | `closing.operation.mappingFlightHours.actual` |
| D23 | Horas de voo de mapeamento | `closing.operation.mappingFlightHours.difference` |
| E23 | Horas de voo de mapeamento | `closing.operation.mappingFlightHours.changePct` |
| B24 | Horas da equipe em campo | `closing.operation.crewHours.planned` |
| C24 | Horas da equipe em campo | `closing.operation.crewHours.actual` |
| D24 | Horas da equipe em campo | `closing.operation.crewHours.difference` |
| E24 | Horas da equipe em campo | `closing.operation.crewHours.changePct` |
| B25 | Ciclos de bateria | `closing.operation.batteryCycles.planned` |
| C25 | Ciclos de bateria | `closing.operation.batteryCycles.actual` |
| D25 | Ciclos de bateria | `closing.operation.batteryCycles.difference` |
| E25 | Ciclos de bateria | `closing.operation.batteryCycles.changePct` |
| B26 | Diesel do gerador (L) | `closing.operation.generatorDieselL.planned` |
| C26 | Diesel do gerador (L) | `closing.operation.generatorDieselL.actual` |
| D26 | Diesel do gerador (L) | `closing.operation.generatorDieselL.difference` |
| E26 | Diesel do gerador (L) | `closing.operation.generatorDieselL.changePct` |
| B27 | Diesel da Hilux (L) | `closing.operation.vehicleDieselL.planned` |
| C27 | Diesel da Hilux (L) | `closing.operation.vehicleDieselL.actual` |
| D27 | Diesel da Hilux (L) | `closing.operation.vehicleDieselL.difference` |
| E27 | Diesel da Hilux (L) | `closing.operation.vehicleDieselL.changePct` |
| B28 | Km rodados | `closing.operation.km.planned` |
| C28 | Km rodados | `closing.operation.km.actual` |
| D28 | Km rodados | `closing.operation.km.difference` |
| E28 | Km rodados | `closing.operation.km.changePct` |
| A32 |  | texto do documento: rótulo da categoria, texto fixo repetido do Previsto x Realizado |
| B32 |  | `closing.categories[0].planned` |
| C32 |  | `closing.categories[0].actual` |
| D32 |  | `closing.categories[0].difference` |
| E32 |  | `closing.categories[0].changePct` |
| A33 |  | texto do documento: rótulo da categoria, texto fixo repetido do Previsto x Realizado |
| B33 |  | `closing.categories[1].planned` |
| C33 |  | `closing.categories[1].actual` |
| D33 |  | `closing.categories[1].difference` |
| E33 |  | `closing.categories[1].changePct` |
| A34 |  | texto do documento: rótulo da categoria, texto fixo repetido do Previsto x Realizado |
| B34 |  | `closing.categories[2].planned` |
| C34 |  | `closing.categories[2].actual` |
| D34 |  | `closing.categories[2].difference` |
| E34 |  | `closing.categories[2].changePct` |
| A35 |  | texto do documento: rótulo da categoria, texto fixo repetido do Previsto x Realizado |
| B35 |  | `closing.categories[3].planned` |
| C35 |  | `closing.categories[3].actual` |
| D35 |  | `closing.categories[3].difference` |
| E35 |  | `closing.categories[3].changePct` |
| A36 |  | texto do documento: rótulo da categoria, texto fixo repetido do Previsto x Realizado |
| B36 |  | `closing.categories[4].planned` |
| C36 |  | `closing.categories[4].actual` |
| D36 |  | `closing.categories[4].difference` |
| E36 |  | `closing.categories[4].changePct` |
| A37 |  | texto do documento: rótulo da categoria, texto fixo repetido do Previsto x Realizado |
| B37 |  | `closing.categories[5].planned` |
| C37 |  | `closing.categories[5].actual` |
| D37 |  | `closing.categories[5].difference` |
| E37 |  | `closing.categories[5].changePct` |
| A38 |  | texto do documento: rótulo da categoria, texto fixo repetido do Previsto x Realizado |
| B38 |  | `closing.categories[6].planned` |
| C38 |  | `closing.categories[6].actual` |
| D38 |  | `closing.categories[6].difference` |
| E38 |  | `closing.categories[6].changePct` |
| A39 |  | texto do documento: rótulo da categoria, texto fixo repetido do Previsto x Realizado |
| B39 |  | `closing.categories[7].planned` |
| C39 |  | `closing.categories[7].actual` |
| D39 |  | `closing.categories[7].difference` |
| E39 |  | `closing.categories[7].changePct` |
| A40 |  | texto do documento: rótulo da categoria, texto fixo repetido do Previsto x Realizado |
| B40 |  | `closing.categories[8].planned` |
| C40 |  | `closing.categories[8].actual` |
| D40 |  | `closing.categories[8].difference` |
| E40 |  | `closing.categories[8].changePct` |
| A41 |  | texto do documento: rótulo da categoria, texto fixo repetido do Previsto x Realizado |
| B41 |  | `closing.categories[9].planned` |
| C41 |  | `closing.categories[9].actual` |
| D41 |  | `closing.categories[9].difference` |
| E41 |  | `closing.categories[9].changePct` |
| A42 |  | texto do documento: rótulo da categoria, texto fixo repetido do Previsto x Realizado |
| B42 |  | `closing.categories[10].planned` |
| C42 |  | `closing.categories[10].actual` |
| D42 |  | `closing.categories[10].difference` |
| E42 |  | `closing.categories[10].changePct` |
| A43 |  | texto do documento: rótulo da categoria, texto fixo repetido do Previsto x Realizado |
| B43 |  | `closing.categories[11].planned` |
| C43 |  | `closing.categories[11].actual` |
| D43 |  | `closing.categories[11].difference` |
| E43 |  | `closing.categories[11].changePct` |
| A44 |  | texto do documento: rótulo da categoria, texto fixo repetido do Previsto x Realizado |
| B44 |  | `closing.categories[12].planned` |
| C44 |  | `closing.categories[12].actual` |
| D44 |  | `closing.categories[12].difference` |
| E44 |  | `closing.categories[12].changePct` |
| A45 |  | texto do documento: rótulo da categoria, texto fixo repetido do Previsto x Realizado |
| B45 |  | `closing.categories[13].planned` |
| C45 |  | `closing.categories[13].actual` |
| D45 |  | `closing.categories[13].difference` |
| E45 |  | `closing.categories[13].changePct` |
| A46 |  | texto do documento: rótulo da categoria, texto fixo repetido do Previsto x Realizado |
| B46 |  | `closing.categories[14].planned` |
| C46 |  | `closing.categories[14].actual` |
| D46 |  | `closing.categories[14].difference` |
| E46 |  | `closing.categories[14].changePct` |
| A47 |  | texto do documento: rótulo da categoria, texto fixo repetido do Previsto x Realizado |
| B47 |  | `closing.categories[15].planned` |
| C47 |  | `closing.categories[15].actual` |
| D47 |  | `closing.categories[15].difference` |
| E47 |  | `closing.categories[15].changePct` |
| A48 |  | texto do documento: rótulo da categoria, texto fixo repetido do Previsto x Realizado |
| B48 |  | `closing.categories[16].planned` |
| C48 |  | `closing.categories[16].actual` |
| D48 |  | `closing.categories[16].difference` |
| E48 |  | `closing.categories[16].changePct` |
| A49 |  | texto do documento: rótulo da categoria, texto fixo repetido do Previsto x Realizado |
| B49 |  | `closing.categories[17].planned` |
| C49 |  | `closing.categories[17].actual` |
| D49 |  | `closing.categories[17].difference` |
| E49 |  | `closing.categories[17].changePct` |
| A50 |  | texto do documento: rótulo da categoria, texto fixo repetido do Previsto x Realizado |
| B50 |  | `closing.categories[18].planned` |
| C50 |  | `closing.categories[18].actual` |
| D50 |  | `closing.categories[18].difference` |
| E50 |  | `closing.categories[18].changePct` |
| A51 |  | texto do documento: rótulo da categoria, texto fixo repetido do Previsto x Realizado |
| B51 |  | `closing.categories[19].planned` |
| C51 |  | `closing.categories[19].actual` |
| D51 |  | `closing.categories[19].difference` |
| E51 |  | `closing.categories[19].changePct` |
| A52 |  | texto do documento: rótulo da categoria, texto fixo repetido do Previsto x Realizado |
| B52 |  | `closing.categories[20].planned` |
| C52 |  | `closing.categories[20].actual` |
| D52 |  | `closing.categories[20].difference` |
| E52 |  | `closing.categories[20].changePct` |
| A53 |  | texto do documento: rótulo da categoria, texto fixo repetido do Previsto x Realizado |
| B53 |  | `closing.categories[21].planned` |
| C53 |  | `closing.categories[21].actual` |
| D53 |  | `closing.categories[21].difference` |
| E53 |  | `closing.categories[21].changePct` |
| A54 |  | texto do documento: rótulo da categoria, texto fixo repetido do Previsto x Realizado |
| B54 |  | `closing.directCost.planned` |
| C54 |  | `closing.directCost.actual` |
| D54 |  | `closing.directCost.difference` |
| E54 |  | `closing.directCost.changePct` |
| D57 | Total de imprevistos lançados | `closing.extrasTotal.actual` |
| D58 | Contingência prevista (colchão) | `closing.contingency` |
| D59 | Custo real total (sem a porcentagem do piloto) | `closing.actualTotalCost` |
| D60 | Folga (+) ou estouro (−) da contingência | `closing.contingencySlack` |
| D61 | Dias de campo a mais que o previsto | `closing.extraDays` |
| D62 | Custo de UM dia a mais na fazenda | `closing.extraDayCost` |
| D63 | Custo estimado dos dias a mais | `closing.extraDaysCost` |
