# Referência: fórmulas do Excel por aba

Gerado do arquivo `calculadora-drone-agricola-v3.xlsx` + abas novas do protótipo (Dados do app, Relatório final, Relatório interno).
Formato: `célula` | rótulo da linha | tipo (ENTRADA = célula amarela, FÓRMULA, CONSTANTE) | conteúdo.

Use junto com `modelo-excel.json` e `interpretador-de-formulas.js` (oráculo para gerar casos de teste).


## Leia-me

| célula | rótulo | tipo | conteúdo |
|---|---|---|---|
| B17 |  | ENTRADA | `Azul com fundo amarelo: você preenche ou altera.` |

## Parâmetros

| célula | rótulo | tipo | conteúdo |
|---|---|---|---|
| B5 | Combustível do veículo (preço do litro) | ENTRADA | `6.4` |
| B6 | Combustível do gerador (preço do litro) | ENTRADA | `6.4` |
| B7 | Energia elétrica da rede (tarifa) | ENTRADA | `0.95` |
| B11 | Diária do auxiliar em dia de campo | ENTRADA | `180` |
| B12 | Diária do auxiliar em dia de viagem | ENTRADA | `90` |
| B13 | Encargos sobre a diária | ENTRADA | `0` |
| B15 | Porcentagem de ganho de CADA piloto | ENTRADA | `0.2` |
| B16 | Sobre o que a porcentagem é calculada | ENTRADA | `Receita bruta  [lista: Receita bruta, Receita sem impostos, Lucro]` |
| B17 | Diária fixa garantida ao piloto (além da porcentagem) | ENTRADA | `0` |
| B18 | Porcentagem total dos pilotos neste serviço | FÓRMULA | `=MIN('Parâmetros'!$B$15*'1-ANTES'!$B$12,0.9)` |
| B20 | Valor da hora de trabalho fora do campo (planejamento, visita, relatór | ENTRADA | `40` |
| B21 | Custo por hora de quem processa e analisa mapas/imagens | ENTRADA | `40` |
| B24 | Hospedagem por pessoa por noite | ENTRADA | `0` |
| B27 | Custo de oportunidade do dinheiro investido | ENTRADA | `0.1` |
| B28 | Dias de campo previstos por ano (todos os serviços) | ENTRADA | `100` |
| B32 | Contabilidade | ENTRADA | `450` |
| B33 | Seguro de responsabilidade civil / aeronáutico do negócio | ENTRADA | `400` |
| B34 | Softwares e assinaturas (mapas, gestão, processamento) | ENTRADA | `300` |
| B35 | Internet, telefone e dados móveis | ENTRADA | `200` |
| B36 | Registros, taxas anuais e licenças (valor anual ÷ 12) | ENTRADA | `100` |
| B37 | Cursos, treinamentos e atualização (valor anual ÷ 12) | ENTRADA | `100` |
| B38 | Marketing, site e comercial | ENTRADA | `200` |
| B39 | Galpão, aluguel de base e armazenagem | ENTRADA | `600` |
| B40 | Pró-labore do dono (só se NÃO estiver na mão de obra acima) | ENTRADA | `0` |
| B41 | Outros custos fixos | ENTRADA | `0` |
| B42 | Total de custos fixos mensais | FÓRMULA | `=SUM(B32:B41)` |
| B43 | Horas de campo (relógio) que você realmente fatura por mês | ENTRADA | `50` |
| B44 | Custo fixo rateado por hora de campo | FÓRMULA | `=IF('Parâmetros'!$B$43>0,'Parâmetros'!$B$42/'Parâmetros'!$B$43,0)` |
| B48 | Impostos sobre o faturamento (Simples, ISS, etc.) | ENTRADA | `0.06` |
| B49 | Provisão para inadimplência | ENTRADA | `0.02` |
| B50 | Comissões e taxas de meio de pagamento | ENTRADA | `0.01` |
| B51 | Prazo médio de recebimento | ENTRADA | `30` |
| B52 | Custo financeiro do prazo | FÓRMULA | `='Parâmetros'!$B$27*'Parâmetros'!$B$51/365` |
| B53 | Contingência e garantia (retrabalho, deriva, imprevistos) | ENTRADA | `0.05` |
| B54 | Margem de lucro líquida desejada para você (depois de pagar o piloto) | ENTRADA | `0.25` |
| B55 | Soma de impostos, inadimplência, taxas e custo financeiro | FÓRMULA | `='Parâmetros'!$B$48+'Parâmetros'!$B$49+'Parâmetros'!$B$50+'Parâmetros'!$B$52` |
| B56 | Parte do preço que vai para o piloto (quando é % da receita) | FÓRMULA | `=IF('Parâmetros'!$B$16="Receita bruta",'Parâmetros'!$B$18,IF('Parâmetros'!$B$16="Receita sem impostos",'Parâmetros'!$B$18*(1-'Parâmetros'!$B$48),0))` |
| B57 | Margem usada na conta do preço | FÓRMULA | `=IF('Parâmetros'!$B$16="Lucro",'Parâmetros'!$B$54/(1-'Parâmetros'!$B$18),'Parâmetros'!$B$54)` |
| B58 | Divisor do preço | FÓRMULA | `=MAX(0.05,1-'Parâmetros'!$B$55-'Parâmetros'!$B$56-'Parâmetros'!$B$57)` |

## Equipamentos

| célula | rótulo | tipo | conteúdo |
|---|---|---|---|
| B7 | Nome / modelo | ENTRADA | `Agras T70P` |
| C7 | Nome / modelo | ENTRADA | `Drone 2 (opcional – exemplo)` |
| D7 | Nome / modelo | ENTRADA | `Drone 3 (opcional – exemplo)` |
| B8 | Valor de compra (com impostos, kit completo) | ENTRADA | `300000` |
| C8 | Valor de compra (com impostos, kit completo) | ENTRADA | `110000` |
| D8 | Valor de compra (com impostos, kit completo) | ENTRADA | `70000` |
| B9 | Valor de revenda ao fim da vida útil | ENTRADA | `0.3` |
| C9 | Valor de revenda ao fim da vida útil | ENTRADA | `0.3` |
| D9 | Valor de revenda ao fim da vida útil | ENTRADA | `0.3` |
| B10 | Vida útil em horas de voo | ENTRADA | `3000` |
| C10 | Vida útil em horas de voo | ENTRADA | `2500` |
| D10 | Vida útil em horas de voo | ENTRADA | `2500` |
| B11 | Vida útil em anos (limite por tempo/obsolescência) | ENTRADA | `5` |
| C11 | Vida útil em anos (limite por tempo/obsolescência) | ENTRADA | `5` |
| D11 | Vida útil em anos (limite por tempo/obsolescência) | ENTRADA | `5` |
| B12 | Horas de voo previstas por ano | ENTRADA | `300` |
| C12 | Horas de voo previstas por ano | ENTRADA | `300` |
| D12 | Horas de voo previstas por ano | ENTRADA | `300` |
| B14 | Manutenção preventiva e corretiva | ENTRADA | `40` |
| C14 | Manutenção preventiva e corretiva | ENTRADA | `35` |
| D14 | Manutenção preventiva e corretiva | ENTRADA | `30` |
| B15 | Consumíveis (hélices, bicos, filtros, mangueiras) | ENTRADA | `25` |
| C15 | Consumíveis (hélices, bicos, filtros, mangueiras) | ENTRADA | `20` |
| D15 | Consumíveis (hélices, bicos, filtros, mangueiras) | ENTRADA | `18` |
| B16 | Seguro do drone | ENTRADA | `6000` |
| C16 | Seguro do drone | ENTRADA | `4500` |
| D16 | Seguro do drone | ENTRADA | `3000` |
| B17 | Reserva para queda, perda ou acidente | ENTRADA | `0.03` |
| C17 | Reserva para queda, perda ou acidente | ENTRADA | `0.03` |
| D17 | Reserva para queda, perda ou acidente | ENTRADA | `0.03` |
| B19 | Depreciação por hora | FÓRMULA | `=MAX(('Equipamentos'!$B$8-'Equipamentos'!$B$8*'Equipamentos'!$B$9)/'Equipamentos'!$B$10,('Equipamentos'!$B$8-'Equipamentos'!$B$8*'Equipamentos'!$B$9)/('Equipamentos'!$B$11*'Equipamentos'!$B$12))` |
| C19 | Depreciação por hora | FÓRMULA | `=MAX(('Equipamentos'!$C$8-'Equipamentos'!$C$8*'Equipamentos'!$C$9)/'Equipamentos'!$C$10,('Equipamentos'!$C$8-'Equipamentos'!$C$8*'Equipamentos'!$C$9)/('Equipamentos'!$C$11*'Equipamentos'!$C$12))` |
| D19 | Depreciação por hora | FÓRMULA | `=MAX(('Equipamentos'!$D$8-'Equipamentos'!$D$8*'Equipamentos'!$D$9)/'Equipamentos'!$D$10,('Equipamentos'!$D$8-'Equipamentos'!$D$8*'Equipamentos'!$D$9)/('Equipamentos'!$D$11*'Equipamentos'!$D$12))` |
| B20 | Custo de capital por hora | FÓRMULA | `='Equipamentos'!$B$8*(1+'Equipamentos'!$B$9)/2*'Parâmetros'!$B$27/'Equipamentos'!$B$12` |
| C20 | Custo de capital por hora | FÓRMULA | `='Equipamentos'!$C$8*(1+'Equipamentos'!$C$9)/2*'Parâmetros'!$B$27/'Equipamentos'!$C$12` |
| D20 | Custo de capital por hora | FÓRMULA | `='Equipamentos'!$D$8*(1+'Equipamentos'!$D$9)/2*'Parâmetros'!$B$27/'Equipamentos'!$D$12` |
| B21 | Seguro + reserva de acidentes por hora | FÓRMULA | `=('Equipamentos'!$B$16+'Equipamentos'!$B$8*'Equipamentos'!$B$17)/'Equipamentos'!$B$12` |
| C21 | Seguro + reserva de acidentes por hora | FÓRMULA | `=('Equipamentos'!$C$16+'Equipamentos'!$C$8*'Equipamentos'!$C$17)/'Equipamentos'!$C$12` |
| D21 | Seguro + reserva de acidentes por hora | FÓRMULA | `=('Equipamentos'!$D$16+'Equipamentos'!$D$8*'Equipamentos'!$D$17)/'Equipamentos'!$D$12` |
| B22 | CUSTO TOTAL DO DRONE POR HORA DE VOO | FÓRMULA | `='Equipamentos'!$B$19+'Equipamentos'!$B$20+'Equipamentos'!$B$14+'Equipamentos'!$B$15+'Equipamentos'!$B$21` |
| C22 | CUSTO TOTAL DO DRONE POR HORA DE VOO | FÓRMULA | `='Equipamentos'!$C$19+'Equipamentos'!$C$20+'Equipamentos'!$C$14+'Equipamentos'!$C$15+'Equipamentos'!$C$21` |
| D22 | CUSTO TOTAL DO DRONE POR HORA DE VOO | FÓRMULA | `='Equipamentos'!$D$19+'Equipamentos'!$D$20+'Equipamentos'!$D$14+'Equipamentos'!$D$15+'Equipamentos'!$D$21` |
| B24 | Capacidade do tanque | ENTRADA | `70` |
| C24 | Capacidade do tanque | ENTRADA | `30` |
| D24 | Capacidade do tanque | ENTRADA | `20` |
| B25 | Largura de faixa efetiva de aplicação | ENTRADA | `9` |
| C25 | Largura de faixa efetiva de aplicação | ENTRADA | `6.5` |
| D25 | Largura de faixa efetiva de aplicação | ENTRADA | `6` |
| B26 | Velocidade de aplicação | ENTRADA | `25` |
| C26 | Velocidade de aplicação | ENTRADA | `22` |
| D26 | Velocidade de aplicação | ENTRADA | `20` |
| B27 | Eficiência de campo | ENTRADA | `0.85` |
| C27 | Eficiência de campo | ENTRADA | `0.85` |
| D27 | Eficiência de campo | ENTRADA | `0.85` |
| B28 | Tempo em solo por sortie (troca de bateria + reabastecimento + ida/vol | ENTRADA | `3.5` |
| C28 | Tempo em solo por sortie (troca de bateria + reabastecimento + ida/vol | ENTRADA | `3` |
| D28 | Tempo em solo por sortie (troca de bateria + reabastecimento + ida/vol | ENTRADA | `3` |
| B29 | Autonomia de voo da bateria com carga cheia de calda | ENTRADA | `9` |
| C29 | Autonomia de voo da bateria com carga cheia de calda | ENTRADA | `8` |
| D29 | Autonomia de voo da bateria com carga cheia de calda | ENTRADA | `8` |
| B31 | Preço de uma bateria | ENTRADA | `14000` |
| C31 | Preço de uma bateria | ENTRADA | `8000` |
| D31 | Preço de uma bateria | ENTRADA | `5000` |
| B32 | Ciclos de carga de vida útil (nominal do fabricante) | ENTRADA | `1500` |
| C32 | Ciclos de carga de vida útil (nominal do fabricante) | ENTRADA | `1500` |
| D32 | Ciclos de carga de vida útil (nominal do fabricante) | ENTRADA | `1500` |
| B33 | Aproveitamento real dos ciclos | ENTRADA | `0.8` |
| C33 | Aproveitamento real dos ciclos | ENTRADA | `0.8` |
| D33 | Aproveitamento real dos ciclos | ENTRADA | `0.8` |
| B34 | Vida útil por tempo (calendário) | ENTRADA | `4` |
| C34 | Vida útil por tempo (calendário) | ENTRADA | `4` |
| D34 | Vida útil por tempo (calendário) | ENTRADA | `4` |
| B35 | Ciclos que CADA bateria faz por ano | ENTRADA | `500` |
| C35 | Ciclos que CADA bateria faz por ano | ENTRADA | `500` |
| D35 | Ciclos que CADA bateria faz por ano | ENTRADA | `500` |
| B36 | Quantidade de baterias do kit | ENTRADA | `4` |
| C36 | Quantidade de baterias do kit | ENTRADA | `4` |
| D36 | Quantidade de baterias do kit | ENTRADA | `4` |
| B37 | Energia da bateria (capacidade) | ENTRADA | `2.16` |
| C37 | Energia da bateria (capacidade) | ENTRADA | `1.3` |
| D37 | Energia da bateria (capacidade) | ENTRADA | `1` |
| B38 | Descarga usada por voo | ENTRADA | `0.65` |
| C38 | Descarga usada por voo | ENTRADA | `0.85` |
| D38 | Descarga usada por voo | ENTRADA | `0.85` |
| B39 | Eficiência do carregador | ENTRADA | `0.9` |
| C39 | Eficiência do carregador | ENTRADA | `0.9` |
| D39 | Eficiência do carregador | ENTRADA | `0.9` |
| B40 | Tempo de carga de uma bateria | ENTRADA | `12` |
| C40 | Tempo de carga de uma bateria | ENTRADA | `10` |
| D40 | Tempo de carga de uma bateria | ENTRADA | `10` |
| B41 | Carregadores trabalhando ao mesmo tempo | ENTRADA | `1` |
| C41 | Carregadores trabalhando ao mesmo tempo | ENTRADA | `1` |
| D41 | Carregadores trabalhando ao mesmo tempo | ENTRADA | `1` |
| B42 | Potência de cada carregador | ENTRADA | `9.6` |
| C42 | Potência de cada carregador | ENTRADA | `7` |
| D42 | Potência de cada carregador | ENTRADA | `5` |
| B43 | CUSTO DA BATERIA POR CICLO (calculado) | FÓRMULA | `='Equipamentos'!$B$31/MIN('Equipamentos'!$B$32*'Equipamentos'!$B$33,'Equipamentos'!$B$34*'Equipamentos'!$B$35)` |
| C43 | CUSTO DA BATERIA POR CICLO (calculado) | FÓRMULA | `='Equipamentos'!$C$31/MIN('Equipamentos'!$C$32*'Equipamentos'!$C$33,'Equipamentos'!$C$34*'Equipamentos'!$C$35)` |
| D43 | CUSTO DA BATERIA POR CICLO (calculado) | FÓRMULA | `='Equipamentos'!$D$31/MIN('Equipamentos'!$D$32*'Equipamentos'!$D$33,'Equipamentos'!$D$34*'Equipamentos'!$D$35)` |
| B44 | Energia tirada da fonte por sortie (calculado) | FÓRMULA | `='Equipamentos'!$B$37*'Equipamentos'!$B$38/'Equipamentos'!$B$39` |
| C44 | Energia tirada da fonte por sortie (calculado) | FÓRMULA | `='Equipamentos'!$C$37*'Equipamentos'!$C$38/'Equipamentos'!$C$39` |
| D44 | Energia tirada da fonte por sortie (calculado) | FÓRMULA | `='Equipamentos'!$D$37*'Equipamentos'!$D$38/'Equipamentos'!$D$39` |
| B47 | Valor de compra | ENTRADA | `15000` |
| B48 | Valor de revenda ao fim da vida útil | ENTRADA | `0.15` |
| B49 | Vida útil em horas de motor | ENTRADA | `4000` |
| B50 | Vida útil em anos | ENTRADA | `8` |
| B51 | Horas de motor por ano | ENTRADA | `500` |
| B52 | Consumo de combustível sob a carga real dos carregadores | ENTRADA | `3.5` |
| B53 | Manutenção (óleo, vela, filtros, reparos) | ENTRADA | `8` |
| B54 | Potência nominal contínua | ENTRADA | `12` |
| B55 | Tempo ligado durante o campo | ENTRADA | `1` |
| B56 | Depreciação por hora | FÓRMULA | `=MAX(('Equipamentos'!$B$47-'Equipamentos'!$B$47*'Equipamentos'!$B$48)/'Equipamentos'!$B$49,('Equipamentos'!$B$47-'Equipamentos'!$B$47*'Equipamentos'!$B$48)/('Equipamentos'!$B$50*'Equipamentos'!$B$51))` |
| B57 | Custo de capital por hora | FÓRMULA | `='Equipamentos'!$B$47*(1+'Equipamentos'!$B$48)/2*'Parâmetros'!$B$27/'Equipamentos'!$B$51` |
| B58 | Combustível por hora | FÓRMULA | `='Equipamentos'!$B$52*'Parâmetros'!$B$6` |
| B59 | CUSTO TOTAL DO GERADOR POR HORA LIGADO | FÓRMULA | `='Equipamentos'!$B$56+'Equipamentos'!$B$57+'Equipamentos'!$B$53+'Equipamentos'!$B$58` |
| B62 | Valor de compra | ENTRADA | `250000` |
| B63 | Valor de revenda ao fim da vida útil | ENTRADA | `0.4` |
| B64 | Vida útil em km | ENTRADA | `300000` |
| B65 | Vida útil em anos | ENTRADA | `8` |
| B66 | Km rodados por ano a serviço do negócio | ENTRADA | `25000` |
| B67 | Consumo médio (estrada + terra) | ENTRADA | `9` |
| B68 | Manutenção, pneus, óleo e revisões | ENTRADA | `0.35` |
| B69 | Seguro + IPVA + licenciamento | ENTRADA | `9000` |
| B70 | Velocidade média de viagem | ENTRADA | `60` |
| B71 | Combustível por km | FÓRMULA | `='Parâmetros'!$B$5/'Equipamentos'!$B$67` |
| B72 | Depreciação por km | FÓRMULA | `=MAX(('Equipamentos'!$B$62-'Equipamentos'!$B$62*'Equipamentos'!$B$63)/'Equipamentos'!$B$64,('Equipamentos'!$B$62-'Equipamentos'!$B$62*'Equipamentos'!$B$63)/('Equipamentos'!$B$65*'Equipamentos'!$B$66))` |
| B73 | Custo de capital por km | FÓRMULA | `='Equipamentos'!$B$62*(1+'Equipamentos'!$B$63)/2*'Parâmetros'!$B$27/'Equipamentos'!$B$66` |
| B74 | Seguro, IPVA e licenciamento por km | FÓRMULA | `='Equipamentos'!$B$69/'Equipamentos'!$B$66` |
| B75 | Depreciação + capital + seguro por km | FÓRMULA | `='Equipamentos'!$B$72+'Equipamentos'!$B$73+'Equipamentos'!$B$74` |
| B76 | CUSTO TOTAL DO VEÍCULO POR KM | FÓRMULA | `='Equipamentos'!$B$71+'Equipamentos'!$B$68+'Equipamentos'!$B$75` |
| B79 | Nome / modelo | ENTRADA | `Mavic Enterprise (mapeamento)` |
| B80 | Valor de compra | ENTRADA | `35000` |
| B81 | Valor de revenda ao fim da vida útil | ENTRADA | `0.3` |
| B82 | Vida útil em horas de voo | ENTRADA | `1500` |
| B83 | Vida útil em anos | ENTRADA | `5` |
| B84 | Horas de voo por ano | ENTRADA | `150` |
| B85 | Manutenção e consumíveis | ENTRADA | `15` |
| B86 | Seguro | ENTRADA | `1500` |
| B87 | Preço de uma bateria | ENTRADA | `1800` |
| B88 | Ciclos de vida da bateria | ENTRADA | `400` |
| B89 | Minutos de voo por bateria | ENTRADA | `30` |
| B90 | Produtividade de mapeamento | ENTRADA | `40` |
| B91 | Depreciação por hora | FÓRMULA | `=MAX(('Equipamentos'!$B$80-'Equipamentos'!$B$80*'Equipamentos'!$B$81)/'Equipamentos'!$B$82,('Equipamentos'!$B$80-'Equipamentos'!$B$80*'Equipamentos'!$B$81)/('Equipamentos'!$B$83*'Equipamentos'!$B$84))` |
| B92 | Custo de capital por hora | FÓRMULA | `='Equipamentos'!$B$80*(1+'Equipamentos'!$B$81)/2*'Parâmetros'!$B$27/'Equipamentos'!$B$84` |
| B93 | Seguro por hora | FÓRMULA | `='Equipamentos'!$B$86/'Equipamentos'!$B$84` |
| B94 | Baterias por hora de voo | FÓRMULA | `='Equipamentos'!$B$87/'Equipamentos'!$B$88*60/'Equipamentos'!$B$89` |
| B95 | CUSTO TOTAL DO MAPEADOR POR HORA DE VOO | FÓRMULA | `='Equipamentos'!$B$91+'Equipamentos'!$B$92+'Equipamentos'!$B$93+'Equipamentos'!$B$94+'Equipamentos'!$B$85` |
| A100 | Macacão hidrorrepelente | ENTRADA | `Macacão hidrorrepelente` |
| B100 | Macacão hidrorrepelente | ENTRADA | `350` |
| C100 | Macacão hidrorrepelente | ENTRADA | `60` |
| D100 | Macacão hidrorrepelente | FÓRMULA | `=IF(OR(B100="",C100="",C100=0),0,B100/C100)` |
| E100 | Macacão hidrorrepelente | ENTRADA | `Não  [lista: Sim, Não]` |
| F100 | Macacão hidrorrepelente | ENTRADA | `1` |
| A101 | Luvas nitrílicas | ENTRADA | `Luvas nitrílicas` |
| B101 | Luvas nitrílicas | ENTRADA | `25` |
| C101 | Luvas nitrílicas | ENTRADA | `5` |
| D101 | Luvas nitrílicas | FÓRMULA | `=IF(OR(B101="",C101="",C101=0),0,B101/C101)` |
| E101 | Luvas nitrílicas | ENTRADA | `Não  [lista: Sim, Não]` |
| F101 | Luvas nitrílicas | ENTRADA | `1` |
| A102 | Respirador / máscara (peça) | ENTRADA | `Respirador / máscara (peça)` |
| B102 | Respirador / máscara (peça) | ENTRADA | `180` |
| C102 | Respirador / máscara (peça) | ENTRADA | `300` |
| D102 | Respirador / máscara (peça) | FÓRMULA | `=IF(OR(B102="",C102="",C102=0),0,B102/C102)` |
| E102 | Respirador / máscara (peça) | ENTRADA | `Não  [lista: Sim, Não]` |
| F102 | Respirador / máscara (peça) | ENTRADA | `1` |
| A103 | Filtros/cartuchos do respirador | ENTRADA | `Filtros/cartuchos do respirador` |
| B103 | Filtros/cartuchos do respirador | ENTRADA | `60` |
| C103 | Filtros/cartuchos do respirador | ENTRADA | `20` |
| D103 | Filtros/cartuchos do respirador | FÓRMULA | `=IF(OR(B103="",C103="",C103=0),0,B103/C103)` |
| E103 | Filtros/cartuchos do respirador | ENTRADA | `Não  [lista: Sim, Não]` |
| F103 | Filtros/cartuchos do respirador | ENTRADA | `1` |
| A104 | Óculos ou viseira de proteção | ENTRADA | `Óculos ou viseira de proteção` |
| B104 | Óculos ou viseira de proteção | ENTRADA | `45` |
| C104 | Óculos ou viseira de proteção | ENTRADA | `120` |
| D104 | Óculos ou viseira de proteção | FÓRMULA | `=IF(OR(B104="",C104="",C104=0),0,B104/C104)` |
| E104 | Óculos ou viseira de proteção | ENTRADA | `Não  [lista: Sim, Não]` |
| F104 | Óculos ou viseira de proteção | ENTRADA | `1` |
| A105 | Botas de borracha | ENTRADA | `Botas de borracha` |
| B105 | Botas de borracha | ENTRADA | `90` |
| C105 | Botas de borracha | ENTRADA | `120` |
| D105 | Botas de borracha | FÓRMULA | `=IF(OR(B105="",C105="",C105=0),0,B105/C105)` |
| E105 | Botas de borracha | ENTRADA | `Não  [lista: Sim, Não]` |
| F105 | Botas de borracha | ENTRADA | `1` |
| A106 | Touca árabe / capuz | ENTRADA | `Touca árabe / capuz` |
| B106 | Touca árabe / capuz | ENTRADA | `20` |
| C106 | Touca árabe / capuz | ENTRADA | `30` |
| D106 | Touca árabe / capuz | FÓRMULA | `=IF(OR(B106="",C106="",C106=0),0,B106/C106)` |
| E106 | Touca árabe / capuz | ENTRADA | `Não  [lista: Sim, Não]` |
| F106 | Touca árabe / capuz | ENTRADA | `1` |
| A107 | Avental impermeável | ENTRADA | `Avental impermeável` |
| B107 | Avental impermeável | ENTRADA | `60` |
| C107 | Avental impermeável | ENTRADA | `60` |
| D107 | Avental impermeável | FÓRMULA | `=IF(OR(B107="",C107="",C107=0),0,B107/C107)` |
| E107 | Avental impermeável | ENTRADA | `Não  [lista: Sim, Não]` |
| F107 | Avental impermeável | ENTRADA | `1` |
| A108 | Protetor auricular (gerador) | ENTRADA | `Protetor auricular (gerador)` |
| B108 | Protetor auricular (gerador) | ENTRADA | `15` |
| C108 | Protetor auricular (gerador) | ENTRADA | `30` |
| D108 | Protetor auricular (gerador) | FÓRMULA | `=IF(OR(B108="",C108="",C108=0),0,B108/C108)` |
| E108 | Protetor auricular (gerador) | ENTRADA | `Não  [lista: Sim, Não]` |
| F108 | Protetor auricular (gerador) | ENTRADA | `1` |
| A109 | Protetor solar e repelente (consumo por dia) | ENTRADA | `Protetor solar e repelente (consumo por dia)` |
| B109 | Protetor solar e repelente (consumo por dia) | ENTRADA | `8` |
| C109 | Protetor solar e repelente (consumo por dia) | ENTRADA | `1` |
| D109 | Protetor solar e repelente (consumo por dia) | FÓRMULA | `=IF(OR(B109="",C109="",C109=0),0,B109/C109)` |
| E109 | Protetor solar e repelente (consumo por dia) | ENTRADA | `Não  [lista: Sim, Não]` |
| F109 | Protetor solar e repelente (consumo por dia) | ENTRADA | `1` |
| A110 | Boné / chapéu de proteção | ENTRADA | `Boné / chapéu de proteção` |
| B110 | Boné / chapéu de proteção | ENTRADA | `25` |
| C110 | Boné / chapéu de proteção | ENTRADA | `90` |
| D110 | Boné / chapéu de proteção | FÓRMULA | `=IF(OR(B110="",C110="",C110=0),0,B110/C110)` |
| E110 | Boné / chapéu de proteção | ENTRADA | `Não  [lista: Sim, Não]` |
| F110 | Boné / chapéu de proteção | ENTRADA | `1` |
| A111 |  | ENTRADA | |
| B111 |  | ENTRADA | |
| C111 |  | ENTRADA | |
| D111 |  | FÓRMULA | `=IF(OR(B111="",C111="",C111=0),0,B111/C111)` |
| E111 |  | ENTRADA | `  [lista: Sim, Não]` |
| F111 |  | ENTRADA | |
| A112 |  | ENTRADA | |
| B112 |  | ENTRADA | |
| C112 |  | ENTRADA | |
| D112 |  | FÓRMULA | `=IF(OR(B112="",C112="",C112=0),0,B112/C112)` |
| E112 |  | ENTRADA | `  [lista: Sim, Não]` |
| F112 |  | ENTRADA | |
| B113 | CUSTO DE EPI POR PESSOA POR DIA (rateio) | FÓRMULA | `=SUM(D100:D112)` |
| B114 | CUSTO DA COMPRA DOS EPIs MARCADOS, POR PESSOA | FÓRMULA | `=SUMPRODUCT((E100:E112="Sim")*B100:B112*F100:F112)` |
| A118 | Reboque / carretinha | ENTRADA | `Reboque / carretinha` |
| B118 | Reboque / carretinha | ENTRADA | `12000` |
| C118 | Reboque / carretinha | ENTRADA | `0.2` |
| D118 | Reboque / carretinha | ENTRADA | `10` |
| E118 | Reboque / carretinha | ENTRADA | `400` |
| F118 | Reboque / carretinha | FÓRMULA | `=IF(OR(B118="",D118="",D118=0),0,(B118*(1-C118)/D118+E118+B118*(1+C118)/2*'Parâmetros'!$B$27)/'Parâmetros'!$B$28)` |
| A119 | Tanque IBC + bomba de abastecimento | ENTRADA | `Tanque IBC + bomba de abastecimento` |
| B119 | Tanque IBC + bomba de abastecimento | ENTRADA | `4500` |
| C119 | Tanque IBC + bomba de abastecimento | ENTRADA | `0.1` |
| D119 | Tanque IBC + bomba de abastecimento | ENTRADA | `5` |
| E119 | Tanque IBC + bomba de abastecimento | ENTRADA | `300` |
| F119 | Tanque IBC + bomba de abastecimento | FÓRMULA | `=IF(OR(B119="",D119="",D119=0),0,(B119*(1-C119)/D119+E119+B119*(1+C119)/2*'Parâmetros'!$B$27)/'Parâmetros'!$B$28)` |
| A120 | Caixas e tanques de mistura de calda | ENTRADA | `Caixas e tanques de mistura de calda` |
| B120 | Caixas e tanques de mistura de calda | ENTRADA | `1500` |
| C120 | Caixas e tanques de mistura de calda | ENTRADA | `0.1` |
| D120 | Caixas e tanques de mistura de calda | ENTRADA | `5` |
| E120 | Caixas e tanques de mistura de calda | ENTRADA | `100` |
| F120 | Caixas e tanques de mistura de calda | FÓRMULA | `=IF(OR(B120="",D120="",D120=0),0,(B120*(1-C120)/D120+E120+B120*(1+C120)/2*'Parâmetros'!$B$27)/'Parâmetros'!$B$28)` |
| A121 | Base RTK / GNSS | ENTRADA | `Base RTK / GNSS` |
| B121 | Base RTK / GNSS | ENTRADA | `12000` |
| C121 | Base RTK / GNSS | ENTRADA | `0.2` |
| D121 | Base RTK / GNSS | ENTRADA | `5` |
| E121 | Base RTK / GNSS | ENTRADA | `300` |
| F121 | Base RTK / GNSS | FÓRMULA | `=IF(OR(B121="",D121="",D121=0),0,(B121*(1-C121)/D121+E121+B121*(1+C121)/2*'Parâmetros'!$B$27)/'Parâmetros'!$B$28)` |
| A122 | Tablet / celular de campo | ENTRADA | `Tablet / celular de campo` |
| B122 | Tablet / celular de campo | ENTRADA | `3000` |
| C122 | Tablet / celular de campo | ENTRADA | `0.1` |
| D122 | Tablet / celular de campo | ENTRADA | `3` |
| E122 | Tablet / celular de campo | ENTRADA | `0` |
| F122 | Tablet / celular de campo | FÓRMULA | `=IF(OR(B122="",D122="",D122=0),0,(B122*(1-C122)/D122+E122+B122*(1+C122)/2*'Parâmetros'!$B$27)/'Parâmetros'!$B$28)` |
| A123 | Rádios de comunicação | ENTRADA | `Rádios de comunicação` |
| B123 | Rádios de comunicação | ENTRADA | `800` |
| C123 | Rádios de comunicação | ENTRADA | `0.1` |
| D123 | Rádios de comunicação | ENTRADA | `3` |
| E123 | Rádios de comunicação | ENTRADA | `0` |
| F123 | Rádios de comunicação | FÓRMULA | `=IF(OR(B123="",D123="",D123=0),0,(B123*(1-C123)/D123+E123+B123*(1+C123)/2*'Parâmetros'!$B$27)/'Parâmetros'!$B$28)` |
| A124 | Kit de lavagem (mangueiras, bombas, baldes) | ENTRADA | `Kit de lavagem (mangueiras, bombas, baldes)` |
| B124 | Kit de lavagem (mangueiras, bombas, baldes) | ENTRADA | `1200` |
| C124 | Kit de lavagem (mangueiras, bombas, baldes) | ENTRADA | `0.1` |
| D124 | Kit de lavagem (mangueiras, bombas, baldes) | ENTRADA | `3` |
| E124 | Kit de lavagem (mangueiras, bombas, baldes) | ENTRADA | `100` |
| F124 | Kit de lavagem (mangueiras, bombas, baldes) | FÓRMULA | `=IF(OR(B124="",D124="",D124=0),0,(B124*(1-C124)/D124+E124+B124*(1+C124)/2*'Parâmetros'!$B$27)/'Parâmetros'!$B$28)` |
| A125 | Tenda, mesa e cadeiras | ENTRADA | `Tenda, mesa e cadeiras` |
| B125 | Tenda, mesa e cadeiras | ENTRADA | `1500` |
| C125 | Tenda, mesa e cadeiras | ENTRADA | `0.1` |
| D125 | Tenda, mesa e cadeiras | ENTRADA | `5` |
| E125 | Tenda, mesa e cadeiras | ENTRADA | `0` |
| F125 | Tenda, mesa e cadeiras | FÓRMULA | `=IF(OR(B125="",D125="",D125=0),0,(B125*(1-C125)/D125+E125+B125*(1+C125)/2*'Parâmetros'!$B$27)/'Parâmetros'!$B$28)` |
| A126 | Extintor e kit de primeiros socorros | ENTRADA | `Extintor e kit de primeiros socorros` |
| B126 | Extintor e kit de primeiros socorros | ENTRADA | `600` |
| C126 | Extintor e kit de primeiros socorros | ENTRADA | `0` |
| D126 | Extintor e kit de primeiros socorros | ENTRADA | `5` |
| E126 | Extintor e kit de primeiros socorros | ENTRADA | `100` |
| F126 | Extintor e kit de primeiros socorros | FÓRMULA | `=IF(OR(B126="",D126="",D126=0),0,(B126*(1-C126)/D126+E126+B126*(1+C126)/2*'Parâmetros'!$B$27)/'Parâmetros'!$B$28)` |
| A127 | Ferramentas e peças sobressalentes | ENTRADA | `Ferramentas e peças sobressalentes` |
| B127 | Ferramentas e peças sobressalentes | ENTRADA | `3000` |
| C127 | Ferramentas e peças sobressalentes | ENTRADA | `0.1` |
| D127 | Ferramentas e peças sobressalentes | ENTRADA | `5` |
| E127 | Ferramentas e peças sobressalentes | ENTRADA | `300` |
| F127 | Ferramentas e peças sobressalentes | FÓRMULA | `=IF(OR(B127="",D127="",D127=0),0,(B127*(1-C127)/D127+E127+B127*(1+C127)/2*'Parâmetros'!$B$27)/'Parâmetros'!$B$28)` |
| A128 |  | ENTRADA | |
| B128 |  | ENTRADA | |
| C128 |  | ENTRADA | |
| D128 |  | ENTRADA | |
| E128 |  | ENTRADA | |
| F128 |  | FÓRMULA | `=IF(OR(B128="",D128="",D128=0),0,(B128*(1-C128)/D128+E128+B128*(1+C128)/2*'Parâmetros'!$B$27)/'Parâmetros'!$B$28)` |
| A129 |  | ENTRADA | |
| B129 |  | ENTRADA | |
| C129 |  | ENTRADA | |
| D129 |  | ENTRADA | |
| E129 |  | ENTRADA | |
| F129 |  | FÓRMULA | `=IF(OR(B129="",D129="",D129=0),0,(B129*(1-C129)/D129+E129+B129*(1+C129)/2*'Parâmetros'!$B$27)/'Parâmetros'!$B$28)` |
| B130 | CUSTO DE APOIO POR DIA DE CAMPO | FÓRMULA | `=SUM(F118:F129)` |

## 1-ANTES

| célula | rótulo | tipo | conteúdo |
|---|---|---|---|
| B5 | Cliente | ENTRADA | `Fazenda Exemplo` |
| B6 | Propriedade / talhão | ENTRADA | `Talhão 3 – Soja` |
| B7 | Cultura e alvo da aplicação | ENTRADA | `Soja – fungicida` |
| B8 | Área a aplicar | ENTRADA | `200` |
| B9 | Taxa de aplicação (volume de calda) | ENTRADA | `10` |
| B12 | Pilotos (ganham % do serviço) | ENTRADA | `1` |
| B13 | Auxiliares (ganham diária) | ENTRADA | `1` |
| B14 | Total de pessoas na equipe | FÓRMULA | `='1-ANTES'!$B$12+'1-ANTES'!$B$13` |
| B15 | Dias de viagem pagos ao auxiliar quando dorme na fazenda | ENTRADA | `2` |
| B16 | Dias de viagem que serão pagos | FÓRMULA | `=IF('1-ANTES'!$B$20="Sim",0,'1-ANTES'!$B$15)` |
| B19 | Distância da base até a propriedade (só ida) | ENTRADA | `45` |
| B20 | A equipe volta para a base todo dia? | ENTRADA | `Sim  [lista: Sim, Não]` |
| B21 | Km rodados dentro da propriedade por dia | ENTRADA | `10` |
| B22 | Pedágios, balsas ou fretes por viagem de ida e volta | ENTRADA | `0` |
| B23 | Dias de campo (calculado na etapa Durante) | FÓRMULA | `='2-DURANTE'!$B$45` |
| B24 | Viagens de ida e volta com a equipe | FÓRMULA | `=IF('1-ANTES'!$B$20="Sim",'1-ANTES'!$B$23,1)` |
| B25 | Km totais de estrada | FÓRMULA | `='1-ANTES'!$B$24*2*'1-ANTES'!$B$19` |
| B26 | Horas de estrada da equipe | FÓRMULA | `=IF('Equipamentos'!$B$70>0,'1-ANTES'!$B$25/'Equipamentos'!$B$70,0)` |
| B27 | Custo de UMA viagem ida e volta (veículo + pedágio) | FÓRMULA | `='1-ANTES'!$B$22+2*'1-ANTES'!$B$19*'Equipamentos'!$B$76` |
| B29 | Fazer visita técnica antes do serviço? | ENTRADA | `Não  [lista: Sim, Não]` |
| B30 | Horas de trabalho no local na visita | ENTRADA | `2` |
| B31 | Pessoas que vão em visitas e monitoramentos | ENTRADA | `1` |
| B32 | Custo de UMA viagem extra (visita ou monitoramento) | FÓRMULA | `='1-ANTES'!$B$22+2*'1-ANTES'!$B$19*'Equipamentos'!$B$76` |
| B33 | Viagens extras no serviço (visita + monitoramento) | FÓRMULA | `=IF('1-ANTES'!$B$29="Sim",1,0)+IF('3-APÓS'!$B$17="Sim",1,0)` |
| B36 | Horas de planejamento (orçamento, rota, plano de voo, contato com clie | ENTRADA | `2` |
| B37 | Autorizações e taxas por serviço (SARPAS, outras) | ENTRADA | `0` |
| B38 | Receituário agronômico / ART / consultoria técnica | ENTRADA | `150` |
| B39 | Seguro adicional contratado só para este serviço | ENTRADA | `0` |
| B42 | Fazer mapeamento na fazenda antes da aplicação? | ENTRADA | `Sim  [lista: Sim, Não]` |
| B43 | Horas de processamento e análise a cada 100 ha | ENTRADA | `1.5` |
| B44 | Horas fixas de entrega (relatório do mapa, envio ao cliente) | ENTRADA | `1` |
| B45 | Licença de software usada neste mapeamento | ENTRADA | `0` |
| B46 | Horas de voo do mapeamento | FÓRMULA | `=IF('1-ANTES'!$B$42="Sim",'1-ANTES'!$B$8/'Equipamentos'!$B$90,0)` |
| B49 | Montagem da base por dia (gerador, carregadores e drone) | ENTRADA | `1` |
| B50 | Como contar os EPIs (máscara, luva, etc.)? | ENTRADA | `Rateio pela vida útil  [lista: Rateio pela vida útil, Compra neste serviço]` |
| B51 | Custo da água da calda (captação, frete ou caminhão-pipa) | ENTRADA | `10` |
| B52 | Volume total de calda | FÓRMULA | `='1-ANTES'!$B$8*'1-ANTES'!$B$9` |
| B53 | Você vai fornecer os produtos (defensivos e adjuvantes)? | ENTRADA | `Não  [lista: Sim, Não]` |
| A55 | Fungicida (exemplo) | ENTRADA | `Fungicida (exemplo)` |
| B55 | Fungicida (exemplo) | ENTRADA | `0.6` |
| C55 | Fungicida (exemplo) | ENTRADA | `L/ha` |
| D55 | Fungicida (exemplo) | ENTRADA | `120` |
| E55 | Fungicida (exemplo) | FÓRMULA | `=IF(OR(B55="",D55=""),0,B55*D55)` |
| A56 | Adjuvante / redutor de deriva | ENTRADA | `Adjuvante / redutor de deriva` |
| B56 | Adjuvante / redutor de deriva | ENTRADA | `0.1` |
| C56 | Adjuvante / redutor de deriva | ENTRADA | `L/ha` |
| D56 | Adjuvante / redutor de deriva | ENTRADA | `35` |
| E56 | Adjuvante / redutor de deriva | FÓRMULA | `=IF(OR(B56="",D56=""),0,B56*D56)` |
| A57 |  | ENTRADA | |
| B57 |  | ENTRADA | |
| C57 |  | ENTRADA | |
| D57 |  | ENTRADA | |
| E57 |  | FÓRMULA | `=IF(OR(B57="",D57=""),0,B57*D57)` |
| A58 |  | ENTRADA | |
| B58 |  | ENTRADA | |
| C58 |  | ENTRADA | |
| D58 |  | ENTRADA | |
| E58 |  | FÓRMULA | `=IF(OR(B58="",D58=""),0,B58*D58)` |
| A59 |  | ENTRADA | |
| B59 |  | ENTRADA | |
| C59 |  | ENTRADA | |
| D59 |  | ENTRADA | |
| E59 |  | FÓRMULA | `=IF(OR(B59="",D59=""),0,B59*D59)` |
| B60 | Custo dos produtos por hectare | FÓRMULA | `=SUM(E55:E59)` |
| B64 | Veículo (Hilux) – combustível: viagens e km internos | FÓRMULA | `=SUM(C64:I64)` |
| E64 | Veículo (Hilux) – combustível: viagens e km internos | FÓRMULA | `='1-ANTES'!$B$21*'1-ANTES'!$B$23*'Equipamentos'!$B$71` |
| G64 | Veículo (Hilux) – combustível: viagens e km internos | FÓRMULA | `='1-ANTES'!$B$24*2*'1-ANTES'!$B$19*'Equipamentos'!$B$71` |
| B65 | Veículo – manutenção e pneus | FÓRMULA | `=SUM(C65:I65)` |
| E65 | Veículo – manutenção e pneus | FÓRMULA | `='1-ANTES'!$B$21*'1-ANTES'!$B$23*'Equipamentos'!$B$68` |
| G65 | Veículo – manutenção e pneus | FÓRMULA | `='1-ANTES'!$B$24*2*'1-ANTES'!$B$19*'Equipamentos'!$B$68` |
| B66 | Veículo – depreciação, capital, seguro e IPVA | FÓRMULA | `=SUM(C66:I66)` |
| E66 | Veículo – depreciação, capital, seguro e IPVA | FÓRMULA | `='1-ANTES'!$B$21*'1-ANTES'!$B$23*'Equipamentos'!$B$75` |
| G66 | Veículo – depreciação, capital, seguro e IPVA | FÓRMULA | `='1-ANTES'!$B$24*2*'1-ANTES'!$B$19*'Equipamentos'!$B$75` |
| B67 | Pedágios, balsas e fretes | FÓRMULA | `=SUM(C67:I67)` |
| F67 | Pedágios, balsas e fretes | FÓRMULA | `='1-ANTES'!$B$24*'1-ANTES'!$B$22` |
| B68 | Hospedagem da equipe (quando não dorme na fazenda de graça) | FÓRMULA | `=SUM(C68:I68)` |
| E68 | Hospedagem da equipe (quando não dorme na fazenda de graça) | FÓRMULA | `=IF('1-ANTES'!$B$20="Sim",0,'1-ANTES'!$B$23)*'1-ANTES'!$B$14*'Parâmetros'!$B$24` |
| B69 | Auxiliares – diárias dos dias de campo | FÓRMULA | `=SUM(C69:I69)` |
| E69 | Auxiliares – diárias dos dias de campo | FÓRMULA | `='1-ANTES'!$B$13*'1-ANTES'!$B$23*'Parâmetros'!$B$11*(1+'Parâmetros'!$B$13)` |
| B70 | Auxiliares – diárias dos dias de viagem | FÓRMULA | `=SUM(C70:I70)` |
| H70 | Auxiliares – diárias dos dias de viagem | FÓRMULA | `='1-ANTES'!$B$13*'1-ANTES'!$B$16*'Parâmetros'!$B$12*(1+'Parâmetros'!$B$13)` |
| B71 | Pilotos – diária fixa garantida (se houver) | FÓRMULA | `=SUM(C71:I71)` |
| E71 | Pilotos – diária fixa garantida (se houver) | FÓRMULA | `='1-ANTES'!$B$12*'1-ANTES'!$B$23*'Parâmetros'!$B$17` |
| B72 | Planejamento (horas × valor da hora fora do campo) | FÓRMULA | `=SUM(C72:I72)` |
| H72 | Planejamento (horas × valor da hora fora do campo) | FÓRMULA | `='1-ANTES'!$B$36*'Parâmetros'!$B$20` |
| B73 | Visita técnica prévia – viagem | FÓRMULA | `=SUM(C73:I73)` |
| I73 | Visita técnica prévia – viagem | FÓRMULA | `=IF('1-ANTES'!$B$29="Sim",'1-ANTES'!$B$32,0)` |
| B74 | Visita técnica prévia – horas no local | FÓRMULA | `=SUM(C74:I74)` |
| H74 | Visita técnica prévia – horas no local | FÓRMULA | `=IF('1-ANTES'!$B$29="Sim",'1-ANTES'!$B$30*'1-ANTES'!$B$31*'Parâmetros'!$B$20,0)` |
| B75 | Autorizações e taxas (SARPAS e outras) | FÓRMULA | `=SUM(C75:I75)` |
| H75 | Autorizações e taxas (SARPAS e outras) | FÓRMULA | `='1-ANTES'!$B$37` |
| B76 | Receituário agronômico / ART | FÓRMULA | `=SUM(C76:I76)` |
| H76 | Receituário agronômico / ART | FÓRMULA | `='1-ANTES'!$B$38` |
| B77 | Seguro adicional do serviço | FÓRMULA | `=SUM(C77:I77)` |
| H77 | Seguro adicional do serviço | FÓRMULA | `='1-ANTES'!$B$39` |
| B78 | Mapeamento (Mavic Enterprise) – voo | FÓRMULA | `=SUM(C78:I78)` |
| C78 | Mapeamento (Mavic Enterprise) – voo | FÓRMULA | `='1-ANTES'!$B$46*'Equipamentos'!$B$95` |
| B79 | Mapeamento – processamento e análise | FÓRMULA | `=SUM(C79:I79)` |
| C79 | Mapeamento – processamento e análise | FÓRMULA | `=IF('1-ANTES'!$B$42="Sim",'1-ANTES'!$B$8/100*'1-ANTES'!$B$43*'Parâmetros'!$B$21,0)` |
| B80 | Mapeamento – entrega e licença de software | FÓRMULA | `=SUM(C80:I80)` |
| H80 | Mapeamento – entrega e licença de software | FÓRMULA | `=IF('1-ANTES'!$B$42="Sim",'1-ANTES'!$B$44*'Parâmetros'!$B$21+'1-ANTES'!$B$45,0)` |
| B81 | Água da calda | FÓRMULA | `=SUM(C81:I81)` |
| C81 | Água da calda | FÓRMULA | `='1-ANTES'!$B$52/1000*'1-ANTES'!$B$51` |
| B82 | Produtos (defensivos e adjuvantes) fornecidos por você | FÓRMULA | `=SUM(C82:I82)` |
| C82 | Produtos (defensivos e adjuvantes) fornecidos por você | FÓRMULA | `=IF('1-ANTES'!$B$53="Sim",'1-ANTES'!$B$8*'1-ANTES'!$B$60,0)` |
| B83 | Compras – alimentação e água da equipe (aba Compras) | FÓRMULA | `=SUM(C83:I83)` |
| E83 | Compras – alimentação e água da equipe (aba Compras) | FÓRMULA | `='Compras'!$C$28` |
| H83 | Compras – alimentação e água da equipe (aba Compras) | FÓRMULA | `='Compras'!$E$28` |
| B84 | Compras – materiais e itens da fazenda (aba Compras) | FÓRMULA | `=SUM(C84:I84)` |
| E84 | Compras – materiais e itens da fazenda (aba Compras) | FÓRMULA | `='Compras'!$C$29` |
| H84 | Compras – materiais e itens da fazenda (aba Compras) | FÓRMULA | `='Compras'!$E$29` |
| B85 | Compras – materiais de limpeza dos drones (aba Compras) | FÓRMULA | `=SUM(C85:I85)` |
| E85 | Compras – materiais de limpeza dos drones (aba Compras) | FÓRMULA | `='Compras'!$C$30` |
| H85 | Compras – materiais de limpeza dos drones (aba Compras) | FÓRMULA | `='Compras'!$E$30` |
| B86 | TOTAL DA ETAPA 1 – ANTES | FÓRMULA | `=SUM(B64:B85)` |
| C86 | TOTAL DA ETAPA 1 – ANTES | FÓRMULA | `=SUM(C64:C85)` |
| D86 | TOTAL DA ETAPA 1 – ANTES | FÓRMULA | `=SUM(D64:D85)` |
| E86 | TOTAL DA ETAPA 1 – ANTES | FÓRMULA | `=SUM(E64:E85)` |
| F86 | TOTAL DA ETAPA 1 – ANTES | FÓRMULA | `=SUM(F64:F85)` |
| G86 | TOTAL DA ETAPA 1 – ANTES | FÓRMULA | `=SUM(G64:G85)` |
| H86 | TOTAL DA ETAPA 1 – ANTES | FÓRMULA | `=SUM(H64:H85)` |
| I86 | TOTAL DA ETAPA 1 – ANTES | FÓRMULA | `=SUM(I64:I85)` |

## Compras

| célula | rótulo | tipo | conteúdo |
|---|---|---|---|
| A7 | Carne | ENTRADA | `Carne` |
| B7 | Carne | ENTRADA | `Alimentação e água da equipe  [lista: Alimentação e água da equipe, Materiais e compras da fazenda, Materiais de limpeza dos drones]` |
| C7 | Carne | ENTRADA | `Por pessoa/dia  [lista: Por pessoa/dia, Por dia, Por serviço]` |
| D7 | Carne | ENTRADA | `0.6` |
| E7 | Carne | ENTRADA | `kg` |
| F7 | Carne | ENTRADA | `45` |
| G7 | Carne | ENTRADA | `Sim  [lista: Sim, Não]` |
| H7 | Carne | FÓRMULA | `=IF(G7="Sim",D7*F7*IF(C7="Por pessoa/dia",'1-ANTES'!$B$14*'1-ANTES'!$B$23,IF(C7="Por dia",'1-ANTES'!$B$23,1)),0)` |
| I7 | Carne | ENTRADA | |
| J7 | Carne | FÓRMULA | `=IF(I7="","",I7-H7)` |
| A8 | Arroz, feijão, pão, café e outros mantimentos | ENTRADA | `Arroz, feijão, pão, café e outros mantimentos` |
| B8 | Arroz, feijão, pão, café e outros mantimentos | ENTRADA | `Alimentação e água da equipe  [lista: Alimentação e água da equipe, Materiais e compras da fazenda, Materiais de limpeza dos drones]` |
| C8 | Arroz, feijão, pão, café e outros mantimentos | ENTRADA | `Por pessoa/dia  [lista: Por pessoa/dia, Por dia, Por serviço]` |
| D8 | Arroz, feijão, pão, café e outros mantimentos | ENTRADA | `1` |
| E8 | Arroz, feijão, pão, café e outros mantimentos | ENTRADA | `R$` |
| F8 | Arroz, feijão, pão, café e outros mantimentos | ENTRADA | `30` |
| G8 | Arroz, feijão, pão, café e outros mantimentos | ENTRADA | `Sim  [lista: Sim, Não]` |
| H8 | Arroz, feijão, pão, café e outros mantimentos | FÓRMULA | `=IF(G8="Sim",D8*F8*IF(C8="Por pessoa/dia",'1-ANTES'!$B$14*'1-ANTES'!$B$23,IF(C8="Por dia",'1-ANTES'!$B$23,1)),0)` |
| I8 | Arroz, feijão, pão, café e outros mantimentos | ENTRADA | |
| J8 | Arroz, feijão, pão, café e outros mantimentos | FÓRMULA | `=IF(I8="","",I8-H8)` |
| A9 | Água potável (galão ou garrafão) | ENTRADA | `Água potável (galão ou garrafão)` |
| B9 | Água potável (galão ou garrafão) | ENTRADA | `Alimentação e água da equipe  [lista: Alimentação e água da equipe, Materiais e compras da fazenda, Materiais de limpeza dos drones]` |
| C9 | Água potável (galão ou garrafão) | ENTRADA | `Por pessoa/dia  [lista: Por pessoa/dia, Por dia, Por serviço]` |
| D9 | Água potável (galão ou garrafão) | ENTRADA | `4` |
| E9 | Água potável (galão ou garrafão) | ENTRADA | `L` |
| F9 | Água potável (galão ou garrafão) | ENTRADA | `1.5` |
| G9 | Água potável (galão ou garrafão) | ENTRADA | `Sim  [lista: Sim, Não]` |
| H9 | Água potável (galão ou garrafão) | FÓRMULA | `=IF(G9="Sim",D9*F9*IF(C9="Por pessoa/dia",'1-ANTES'!$B$14*'1-ANTES'!$B$23,IF(C9="Por dia",'1-ANTES'!$B$23,1)),0)` |
| I9 | Água potável (galão ou garrafão) | ENTRADA | |
| J9 | Água potável (galão ou garrafão) | FÓRMULA | `=IF(I9="","",I9-H9)` |
| A10 | Gelo, bebidas e lanches | ENTRADA | `Gelo, bebidas e lanches` |
| B10 | Gelo, bebidas e lanches | ENTRADA | `Alimentação e água da equipe  [lista: Alimentação e água da equipe, Materiais e compras da fazenda, Materiais de limpeza dos drones]` |
| C10 | Gelo, bebidas e lanches | ENTRADA | `Por dia  [lista: Por pessoa/dia, Por dia, Por serviço]` |
| D10 | Gelo, bebidas e lanches | ENTRADA | `1` |
| E10 | Gelo, bebidas e lanches | ENTRADA | `R$` |
| F10 | Gelo, bebidas e lanches | ENTRADA | `30` |
| G10 | Gelo, bebidas e lanches | ENTRADA | `Não  [lista: Sim, Não]` |
| H10 | Gelo, bebidas e lanches | FÓRMULA | `=IF(G10="Sim",D10*F10*IF(C10="Por pessoa/dia",'1-ANTES'!$B$14*'1-ANTES'!$B$23,IF(C10="Por dia",'1-ANTES'!$B$23,1)),0)` |
| I10 | Gelo, bebidas e lanches | ENTRADA | |
| J10 | Gelo, bebidas e lanches | FÓRMULA | `=IF(I10="","",I10-H10)` |
| A11 | Gás, carvão e utensílios de cozinha | ENTRADA | `Gás, carvão e utensílios de cozinha` |
| B11 | Gás, carvão e utensílios de cozinha | ENTRADA | `Materiais e compras da fazenda  [lista: Alimentação e água da equipe, Materiais e compras da fazenda, Materiais de limpeza dos drones]` |
| C11 | Gás, carvão e utensílios de cozinha | ENTRADA | `Por serviço  [lista: Por pessoa/dia, Por dia, Por serviço]` |
| D11 | Gás, carvão e utensílios de cozinha | ENTRADA | `1` |
| E11 | Gás, carvão e utensílios de cozinha | ENTRADA | `R$` |
| F11 | Gás, carvão e utensílios de cozinha | ENTRADA | `60` |
| G11 | Gás, carvão e utensílios de cozinha | ENTRADA | `Não  [lista: Sim, Não]` |
| H11 | Gás, carvão e utensílios de cozinha | FÓRMULA | `=IF(G11="Sim",D11*F11*IF(C11="Por pessoa/dia",'1-ANTES'!$B$14*'1-ANTES'!$B$23,IF(C11="Por dia",'1-ANTES'!$B$23,1)),0)` |
| I11 | Gás, carvão e utensílios de cozinha | ENTRADA | |
| J11 | Gás, carvão e utensílios de cozinha | FÓRMULA | `=IF(I11="","",I11-H11)` |
| A12 | Materiais para ficar na fazenda (lona, extensão, lanterna, repelente.. | ENTRADA | `Materiais para ficar na fazenda (lona, extensão, lanterna, repelente...)` |
| B12 | Materiais para ficar na fazenda (lona, extensão, lanterna, repelente.. | ENTRADA | `Materiais e compras da fazenda  [lista: Alimentação e água da equipe, Materiais e compras da fazenda, Materiais de limpeza dos drones]` |
| C12 | Materiais para ficar na fazenda (lona, extensão, lanterna, repelente.. | ENTRADA | `Por serviço  [lista: Por pessoa/dia, Por dia, Por serviço]` |
| D12 | Materiais para ficar na fazenda (lona, extensão, lanterna, repelente.. | ENTRADA | `1` |
| E12 | Materiais para ficar na fazenda (lona, extensão, lanterna, repelente.. | ENTRADA | `R$` |
| F12 | Materiais para ficar na fazenda (lona, extensão, lanterna, repelente.. | ENTRADA | `100` |
| G12 | Materiais para ficar na fazenda (lona, extensão, lanterna, repelente.. | ENTRADA | `Sim  [lista: Sim, Não]` |
| H12 | Materiais para ficar na fazenda (lona, extensão, lanterna, repelente.. | FÓRMULA | `=IF(G12="Sim",D12*F12*IF(C12="Por pessoa/dia",'1-ANTES'!$B$14*'1-ANTES'!$B$23,IF(C12="Por dia",'1-ANTES'!$B$23,1)),0)` |
| I12 | Materiais para ficar na fazenda (lona, extensão, lanterna, repelente.. | ENTRADA | |
| J12 | Materiais para ficar na fazenda (lona, extensão, lanterna, repelente.. | FÓRMULA | `=IF(I12="","",I12-H12)` |
| A13 | Ferramentas e peças de reposição levadas | ENTRADA | `Ferramentas e peças de reposição levadas` |
| B13 | Ferramentas e peças de reposição levadas | ENTRADA | `Materiais e compras da fazenda  [lista: Alimentação e água da equipe, Materiais e compras da fazenda, Materiais de limpeza dos drones]` |
| C13 | Ferramentas e peças de reposição levadas | ENTRADA | `Por serviço  [lista: Por pessoa/dia, Por dia, Por serviço]` |
| D13 | Ferramentas e peças de reposição levadas | ENTRADA | `1` |
| E13 | Ferramentas e peças de reposição levadas | ENTRADA | `R$` |
| F13 | Ferramentas e peças de reposição levadas | ENTRADA | `150` |
| G13 | Ferramentas e peças de reposição levadas | ENTRADA | `Não  [lista: Sim, Não]` |
| H13 | Ferramentas e peças de reposição levadas | FÓRMULA | `=IF(G13="Sim",D13*F13*IF(C13="Por pessoa/dia",'1-ANTES'!$B$14*'1-ANTES'!$B$23,IF(C13="Por dia",'1-ANTES'!$B$23,1)),0)` |
| I13 | Ferramentas e peças de reposição levadas | ENTRADA | |
| J13 | Ferramentas e peças de reposição levadas | FÓRMULA | `=IF(I13="","",I13-H13)` |
| A14 | T70P – detergente e descontaminante | ENTRADA | `T70P – detergente e descontaminante` |
| B14 | T70P – detergente e descontaminante | ENTRADA | `Materiais de limpeza dos drones  [lista: Alimentação e água da equipe, Materiais e compras da fazenda, Materiais de limpeza dos drones]` |
| C14 | T70P – detergente e descontaminante | ENTRADA | `Por dia  [lista: Por pessoa/dia, Por dia, Por serviço]` |
| D14 | T70P – detergente e descontaminante | ENTRADA | `1` |
| E14 | T70P – detergente e descontaminante | ENTRADA | `R$` |
| F14 | T70P – detergente e descontaminante | ENTRADA | `20` |
| G14 | T70P – detergente e descontaminante | ENTRADA | `Sim  [lista: Sim, Não]` |
| H14 | T70P – detergente e descontaminante | FÓRMULA | `=IF(G14="Sim",D14*F14*IF(C14="Por pessoa/dia",'1-ANTES'!$B$14*'1-ANTES'!$B$23,IF(C14="Por dia",'1-ANTES'!$B$23,1)),0)` |
| I14 | T70P – detergente e descontaminante | ENTRADA | |
| J14 | T70P – detergente e descontaminante | FÓRMULA | `=IF(I14="","",I14-H14)` |
| A15 | T70P – panos, escovas e esponjas | ENTRADA | `T70P – panos, escovas e esponjas` |
| B15 | T70P – panos, escovas e esponjas | ENTRADA | `Materiais de limpeza dos drones  [lista: Alimentação e água da equipe, Materiais e compras da fazenda, Materiais de limpeza dos drones]` |
| C15 | T70P – panos, escovas e esponjas | ENTRADA | `Por serviço  [lista: Por pessoa/dia, Por dia, Por serviço]` |
| D15 | T70P – panos, escovas e esponjas | ENTRADA | `1` |
| E15 | T70P – panos, escovas e esponjas | ENTRADA | `R$` |
| F15 | T70P – panos, escovas e esponjas | ENTRADA | `30` |
| G15 | T70P – panos, escovas e esponjas | ENTRADA | `Sim  [lista: Sim, Não]` |
| H15 | T70P – panos, escovas e esponjas | FÓRMULA | `=IF(G15="Sim",D15*F15*IF(C15="Por pessoa/dia",'1-ANTES'!$B$14*'1-ANTES'!$B$23,IF(C15="Por dia",'1-ANTES'!$B$23,1)),0)` |
| I15 | T70P – panos, escovas e esponjas | ENTRADA | |
| J15 | T70P – panos, escovas e esponjas | FÓRMULA | `=IF(I15="","",I15-H15)` |
| A16 | Mavic Enterprise – panos de microfibra, álcool e limpa-lente | ENTRADA | `Mavic Enterprise – panos de microfibra, álcool e limpa-lente` |
| B16 | Mavic Enterprise – panos de microfibra, álcool e limpa-lente | ENTRADA | `Materiais de limpeza dos drones  [lista: Alimentação e água da equipe, Materiais e compras da fazenda, Materiais de limpeza dos drones]` |
| C16 | Mavic Enterprise – panos de microfibra, álcool e limpa-lente | ENTRADA | `Por serviço  [lista: Por pessoa/dia, Por dia, Por serviço]` |
| D16 | Mavic Enterprise – panos de microfibra, álcool e limpa-lente | ENTRADA | `1` |
| E16 | Mavic Enterprise – panos de microfibra, álcool e limpa-lente | ENTRADA | `R$` |
| F16 | Mavic Enterprise – panos de microfibra, álcool e limpa-lente | ENTRADA | `20` |
| G16 | Mavic Enterprise – panos de microfibra, álcool e limpa-lente | ENTRADA | `Sim  [lista: Sim, Não]` |
| H16 | Mavic Enterprise – panos de microfibra, álcool e limpa-lente | FÓRMULA | `=IF(G16="Sim",D16*F16*IF(C16="Por pessoa/dia",'1-ANTES'!$B$14*'1-ANTES'!$B$23,IF(C16="Por dia",'1-ANTES'!$B$23,1)),0)` |
| I16 | Mavic Enterprise – panos de microfibra, álcool e limpa-lente | ENTRADA | |
| J16 | Mavic Enterprise – panos de microfibra, álcool e limpa-lente | FÓRMULA | `=IF(I16="","",I16-H16)` |
| A17 |  | ENTRADA | |
| B17 |  | ENTRADA | `Materiais e compras da fazenda  [lista: Alimentação e água da equipe, Materiais e compras da fazenda, Materiais de limpeza dos drones]` |
| C17 |  | ENTRADA | `Por serviço  [lista: Por pessoa/dia, Por dia, Por serviço]` |
| D17 |  | ENTRADA | |
| E17 |  | ENTRADA | |
| F17 |  | ENTRADA | |
| G17 |  | ENTRADA | `Não  [lista: Sim, Não]` |
| H17 |  | FÓRMULA | `=IF(G17="Sim",D17*F17*IF(C17="Por pessoa/dia",'1-ANTES'!$B$14*'1-ANTES'!$B$23,IF(C17="Por dia",'1-ANTES'!$B$23,1)),0)` |
| I17 |  | ENTRADA | |
| J17 |  | FÓRMULA | `=IF(I17="","",I17-H17)` |
| A18 |  | ENTRADA | |
| B18 |  | ENTRADA | `Materiais e compras da fazenda  [lista: Alimentação e água da equipe, Materiais e compras da fazenda, Materiais de limpeza dos drones]` |
| C18 |  | ENTRADA | `Por serviço  [lista: Por pessoa/dia, Por dia, Por serviço]` |
| D18 |  | ENTRADA | |
| E18 |  | ENTRADA | |
| F18 |  | ENTRADA | |
| G18 |  | ENTRADA | `Não  [lista: Sim, Não]` |
| H18 |  | FÓRMULA | `=IF(G18="Sim",D18*F18*IF(C18="Por pessoa/dia",'1-ANTES'!$B$14*'1-ANTES'!$B$23,IF(C18="Por dia",'1-ANTES'!$B$23,1)),0)` |
| I18 |  | ENTRADA | |
| J18 |  | FÓRMULA | `=IF(I18="","",I18-H18)` |
| A19 |  | ENTRADA | |
| B19 |  | ENTRADA | `Materiais e compras da fazenda  [lista: Alimentação e água da equipe, Materiais e compras da fazenda, Materiais de limpeza dos drones]` |
| C19 |  | ENTRADA | `Por serviço  [lista: Por pessoa/dia, Por dia, Por serviço]` |
| D19 |  | ENTRADA | |
| E19 |  | ENTRADA | |
| F19 |  | ENTRADA | |
| G19 |  | ENTRADA | `Não  [lista: Sim, Não]` |
| H19 |  | FÓRMULA | `=IF(G19="Sim",D19*F19*IF(C19="Por pessoa/dia",'1-ANTES'!$B$14*'1-ANTES'!$B$23,IF(C19="Por dia",'1-ANTES'!$B$23,1)),0)` |
| I19 |  | ENTRADA | |
| J19 |  | FÓRMULA | `=IF(I19="","",I19-H19)` |
| A20 |  | ENTRADA | |
| B20 |  | ENTRADA | `Materiais e compras da fazenda  [lista: Alimentação e água da equipe, Materiais e compras da fazenda, Materiais de limpeza dos drones]` |
| C20 |  | ENTRADA | `Por serviço  [lista: Por pessoa/dia, Por dia, Por serviço]` |
| D20 |  | ENTRADA | |
| E20 |  | ENTRADA | |
| F20 |  | ENTRADA | |
| G20 |  | ENTRADA | `Não  [lista: Sim, Não]` |
| H20 |  | FÓRMULA | `=IF(G20="Sim",D20*F20*IF(C20="Por pessoa/dia",'1-ANTES'!$B$14*'1-ANTES'!$B$23,IF(C20="Por dia",'1-ANTES'!$B$23,1)),0)` |
| I20 |  | ENTRADA | |
| J20 |  | FÓRMULA | `=IF(I20="","",I20-H20)` |
| A21 |  | ENTRADA | |
| B21 |  | ENTRADA | `Materiais e compras da fazenda  [lista: Alimentação e água da equipe, Materiais e compras da fazenda, Materiais de limpeza dos drones]` |
| C21 |  | ENTRADA | `Por serviço  [lista: Por pessoa/dia, Por dia, Por serviço]` |
| D21 |  | ENTRADA | |
| E21 |  | ENTRADA | |
| F21 |  | ENTRADA | |
| G21 |  | ENTRADA | `Não  [lista: Sim, Não]` |
| H21 |  | FÓRMULA | `=IF(G21="Sim",D21*F21*IF(C21="Por pessoa/dia",'1-ANTES'!$B$14*'1-ANTES'!$B$23,IF(C21="Por dia",'1-ANTES'!$B$23,1)),0)` |
| I21 |  | ENTRADA | |
| J21 |  | FÓRMULA | `=IF(I21="","",I21-H21)` |
| A22 |  | ENTRADA | |
| B22 |  | ENTRADA | `Materiais e compras da fazenda  [lista: Alimentação e água da equipe, Materiais e compras da fazenda, Materiais de limpeza dos drones]` |
| C22 |  | ENTRADA | `Por serviço  [lista: Por pessoa/dia, Por dia, Por serviço]` |
| D22 |  | ENTRADA | |
| E22 |  | ENTRADA | |
| F22 |  | ENTRADA | |
| G22 |  | ENTRADA | `Não  [lista: Sim, Não]` |
| H22 |  | FÓRMULA | `=IF(G22="Sim",D22*F22*IF(C22="Por pessoa/dia",'1-ANTES'!$B$14*'1-ANTES'!$B$23,IF(C22="Por dia",'1-ANTES'!$B$23,1)),0)` |
| I22 |  | ENTRADA | |
| J22 |  | FÓRMULA | `=IF(I22="","",I22-H22)` |
| A23 |  | ENTRADA | |
| B23 |  | ENTRADA | `Materiais e compras da fazenda  [lista: Alimentação e água da equipe, Materiais e compras da fazenda, Materiais de limpeza dos drones]` |
| C23 |  | ENTRADA | `Por serviço  [lista: Por pessoa/dia, Por dia, Por serviço]` |
| D23 |  | ENTRADA | |
| E23 |  | ENTRADA | |
| F23 |  | ENTRADA | |
| G23 |  | ENTRADA | `Não  [lista: Sim, Não]` |
| H23 |  | FÓRMULA | `=IF(G23="Sim",D23*F23*IF(C23="Por pessoa/dia",'1-ANTES'!$B$14*'1-ANTES'!$B$23,IF(C23="Por dia",'1-ANTES'!$B$23,1)),0)` |
| I23 |  | ENTRADA | |
| J23 |  | FÓRMULA | `=IF(I23="","",I23-H23)` |
| A24 |  | ENTRADA | |
| B24 |  | ENTRADA | `Materiais e compras da fazenda  [lista: Alimentação e água da equipe, Materiais e compras da fazenda, Materiais de limpeza dos drones]` |
| C24 |  | ENTRADA | `Por serviço  [lista: Por pessoa/dia, Por dia, Por serviço]` |
| D24 |  | ENTRADA | |
| E24 |  | ENTRADA | |
| F24 |  | ENTRADA | |
| G24 |  | ENTRADA | `Não  [lista: Sim, Não]` |
| H24 |  | FÓRMULA | `=IF(G24="Sim",D24*F24*IF(C24="Por pessoa/dia",'1-ANTES'!$B$14*'1-ANTES'!$B$23,IF(C24="Por dia",'1-ANTES'!$B$23,1)),0)` |
| I24 |  | ENTRADA | |
| J24 |  | FÓRMULA | `=IF(I24="","",I24-H24)` |
| H25 | TOTAL DA LISTA | FÓRMULA | `=SUM(H7:H24)` |
| I25 | TOTAL DA LISTA | FÓRMULA | `=SUM(I7:I24)` |
| J25 | TOTAL DA LISTA | FÓRMULA | `=IF(I25=0,"",I25-H25)` |
| C28 | Alimentação e água da equipe | FÓRMULA | `=SUMIFS($H$7:$H$24,$B$7:$B$24,$A28,$C$7:$C$24,"Por pessoa/dia")+SUMIFS($H$7:$H$24,$B$7:$B$24,$A28,$C$7:$C$24,"Por dia")` |
| E28 | Alimentação e água da equipe | FÓRMULA | `=SUMIFS($H$7:$H$24,$B$7:$B$24,$A28,$C$7:$C$24,"Por serviço")` |
| G28 | Alimentação e água da equipe | FÓRMULA | `=SUMIFS($I$7:$I$24,$B$7:$B$24,$A28)` |
| C29 | Materiais e compras da fazenda | FÓRMULA | `=SUMIFS($H$7:$H$24,$B$7:$B$24,$A29,$C$7:$C$24,"Por pessoa/dia")+SUMIFS($H$7:$H$24,$B$7:$B$24,$A29,$C$7:$C$24,"Por dia")` |
| E29 | Materiais e compras da fazenda | FÓRMULA | `=SUMIFS($H$7:$H$24,$B$7:$B$24,$A29,$C$7:$C$24,"Por serviço")` |
| G29 | Materiais e compras da fazenda | FÓRMULA | `=SUMIFS($I$7:$I$24,$B$7:$B$24,$A29)` |
| C30 | Materiais de limpeza dos drones | FÓRMULA | `=SUMIFS($H$7:$H$24,$B$7:$B$24,$A30,$C$7:$C$24,"Por pessoa/dia")+SUMIFS($H$7:$H$24,$B$7:$B$24,$A30,$C$7:$C$24,"Por dia")` |
| E30 | Materiais de limpeza dos drones | FÓRMULA | `=SUMIFS($H$7:$H$24,$B$7:$B$24,$A30,$C$7:$C$24,"Por serviço")` |
| G30 | Materiais de limpeza dos drones | FÓRMULA | `=SUMIFS($I$7:$I$24,$B$7:$B$24,$A30)` |
| B35 | Diesel da Hilux | FÓRMULA | `='Resultado'!$B$51` |
| H35 | Diesel da Hilux | FÓRMULA | `='Resultado'!$B$51*'Parâmetros'!$B$5` |
| I35 | Diesel da Hilux | ENTRADA | |
| J35 | Diesel da Hilux | FÓRMULA | `=IF(I35="","",I35-H35)` |
| B36 | Diesel do gerador | FÓRMULA | `='2-DURANTE'!$B$52` |
| H36 | Diesel do gerador | FÓRMULA | `='2-DURANTE'!$B$52*'Parâmetros'!$B$6` |
| I36 | Diesel do gerador | ENTRADA | |
| J36 | Diesel do gerador | FÓRMULA | `=IF(I36="","",I36-H36)` |
| H37 | EPIs (rateio ou compra, conforme escolhido) | FÓRMULA | `='Previsto x Realizado'!$B$49` |
| I37 | EPIs (rateio ou compra, conforme escolhido) | ENTRADA | |
| J37 | EPIs (rateio ou compra, conforme escolhido) | FÓRMULA | `=IF(I37="","",I37-H37)` |
| B38 | Água da calda, produtos e embalagens devolvidas | FÓRMULA | `='1-ANTES'!$B$52/1000` |
| H38 | Água da calda, produtos e embalagens devolvidas | FÓRMULA | `='Previsto x Realizado'!$B$51` |
| I38 | Água da calda, produtos e embalagens devolvidas | ENTRADA | |
| J38 | Água da calda, produtos e embalagens devolvidas | FÓRMULA | `=IF(I38="","",I38-H38)` |

## 2-DURANTE

| célula | rótulo | tipo | conteúdo |
|---|---|---|---|
| B5 | Horas úteis de voo por dia | ENTRADA | `6` |
| B6 | Perda de tempo por vento, clima e paradas | ENTRADA | `0.1` |
| B7 | Parte da energia das baterias fornecida pelo gerador | ENTRADA | `1` |
| B11 | Usar este drone neste serviço? | ENTRADA | `Sim  [lista: Sim, Não]` |
| C11 | Usar este drone neste serviço? | ENTRADA | `Não  [lista: Sim, Não]` |
| D11 | Usar este drone neste serviço? | ENTRADA | `Não  [lista: Sim, Não]` |
| B12 | Modelo | FÓRMULA | `='Equipamentos'!$B$7` |
| C12 | Modelo | FÓRMULA | `='Equipamentos'!$C$7` |
| D12 | Modelo | FÓRMULA | `='Equipamentos'!$D$7` |
| B13 | Hectares que um tanque cheio cobre | FÓRMULA | `=IF('1-ANTES'!$B$9>0,'Equipamentos'!$B$24/'1-ANTES'!$B$9,0)` |
| C13 | Hectares que um tanque cheio cobre | FÓRMULA | `=IF('1-ANTES'!$B$9>0,'Equipamentos'!$C$24/'1-ANTES'!$B$9,0)` |
| D13 | Hectares que um tanque cheio cobre | FÓRMULA | `=IF('1-ANTES'!$B$9>0,'Equipamentos'!$D$24/'1-ANTES'!$B$9,0)` |
| B14 | Capacidade teórica (faixa × velocidade) | FÓRMULA | `='Equipamentos'!$B$25*'Equipamentos'!$B$26/10` |
| C14 | Capacidade teórica (faixa × velocidade) | FÓRMULA | `='Equipamentos'!$C$25*'Equipamentos'!$C$26/10` |
| D14 | Capacidade teórica (faixa × velocidade) | FÓRMULA | `='Equipamentos'!$D$25*'Equipamentos'!$D$26/10` |
| B15 | Capacidade efetiva (com eficiência de campo) | FÓRMULA | `='2-DURANTE'!$B$14*'Equipamentos'!$B$27` |
| C15 | Capacidade efetiva (com eficiência de campo) | FÓRMULA | `='2-DURANTE'!$C$14*'Equipamentos'!$C$27` |
| D15 | Capacidade efetiva (com eficiência de campo) | FÓRMULA | `='2-DURANTE'!$D$14*'Equipamentos'!$D$27` |
| B16 | Tempo de voo para esvaziar um tanque | FÓRMULA | `=IF('2-DURANTE'!$B$15>0,'2-DURANTE'!$B$13/'2-DURANTE'!$B$15*60,0)` |
| C16 | Tempo de voo para esvaziar um tanque | FÓRMULA | `=IF('2-DURANTE'!$C$15>0,'2-DURANTE'!$C$13/'2-DURANTE'!$C$15*60,0)` |
| D16 | Tempo de voo para esvaziar um tanque | FÓRMULA | `=IF('2-DURANTE'!$D$15>0,'2-DURANTE'!$D$13/'2-DURANTE'!$D$15*60,0)` |
| B17 | Tempo de voo por sortie (menor entre tanque e bateria) | FÓRMULA | `=MIN('Equipamentos'!$B$29,'2-DURANTE'!$B$16)` |
| C17 | Tempo de voo por sortie (menor entre tanque e bateria) | FÓRMULA | `=MIN('Equipamentos'!$C$29,'2-DURANTE'!$C$16)` |
| D17 | Tempo de voo por sortie (menor entre tanque e bateria) | FÓRMULA | `=MIN('Equipamentos'!$D$29,'2-DURANTE'!$D$16)` |
| B18 | O que limita a sortie | FÓRMULA | `=IF('2-DURANTE'!$B$16<='Equipamentos'!$B$29,"Tanque","Bateria")` |
| C18 | O que limita a sortie | FÓRMULA | `=IF('2-DURANTE'!$C$16<='Equipamentos'!$C$29,"Tanque","Bateria")` |
| D18 | O que limita a sortie | FÓRMULA | `=IF('2-DURANTE'!$D$16<='Equipamentos'!$D$29,"Tanque","Bateria")` |
| B19 | Hectares aplicados por sortie | FÓRMULA | `='2-DURANTE'!$B$17/60*'2-DURANTE'!$B$15` |
| C19 | Hectares aplicados por sortie | FÓRMULA | `='2-DURANTE'!$C$17/60*'2-DURANTE'!$C$15` |
| D19 | Hectares aplicados por sortie | FÓRMULA | `='2-DURANTE'!$D$17/60*'2-DURANTE'!$D$15` |
| B20 | Duração do ciclo (voo + solo) | FÓRMULA | `='2-DURANTE'!$B$17+'Equipamentos'!$B$28` |
| C20 | Duração do ciclo (voo + solo) | FÓRMULA | `='2-DURANTE'!$C$17+'Equipamentos'!$C$28` |
| D20 | Duração do ciclo (voo + solo) | FÓRMULA | `='2-DURANTE'!$D$17+'Equipamentos'!$D$28` |
| B21 | Sorties por hora que o drone pediria | FÓRMULA | `=IF('2-DURANTE'!$B$20>0,60/'2-DURANTE'!$B$20,0)` |
| C21 | Sorties por hora que o drone pediria | FÓRMULA | `=IF('2-DURANTE'!$C$20>0,60/'2-DURANTE'!$C$20,0)` |
| D21 | Sorties por hora que o drone pediria | FÓRMULA | `=IF('2-DURANTE'!$D$20>0,60/'2-DURANTE'!$D$20,0)` |
| B22 | Sorties por hora que a recarga consegue entregar | FÓRMULA | `=MIN('Equipamentos'!$B$41,MAX('Equipamentos'!$B$36-1,1))*60/'Equipamentos'!$B$40` |
| C22 | Sorties por hora que a recarga consegue entregar | FÓRMULA | `=MIN('Equipamentos'!$C$41,MAX('Equipamentos'!$C$36-1,1))*60/'Equipamentos'!$C$40` |
| D22 | Sorties por hora que a recarga consegue entregar | FÓRMULA | `=MIN('Equipamentos'!$D$41,MAX('Equipamentos'!$D$36-1,1))*60/'Equipamentos'!$D$40` |
| B23 | Sorties por hora realmente possíveis | FÓRMULA | `=MIN('2-DURANTE'!$B$21,'2-DURANTE'!$B$22)` |
| C23 | Sorties por hora realmente possíveis | FÓRMULA | `=MIN('2-DURANTE'!$C$21,'2-DURANTE'!$C$22)` |
| D23 | Sorties por hora realmente possíveis | FÓRMULA | `=MIN('2-DURANTE'!$D$21,'2-DURANTE'!$D$22)` |
| B24 | Gargalo | FÓRMULA | `=IF('2-DURANTE'!$B$22<'2-DURANTE'!$B$21,"ALERTA: RECARGA","Operação")` |
| C24 | Gargalo | FÓRMULA | `=IF('2-DURANTE'!$C$22<'2-DURANTE'!$C$21,"ALERTA: RECARGA","Operação")` |
| D24 | Gargalo | FÓRMULA | `=IF('2-DURANTE'!$D$22<'2-DURANTE'!$D$21,"ALERTA: RECARGA","Operação")` |
| B25 | Produtividade de campo (relógio) | FÓRMULA | `=IF('2-DURANTE'!$B$11="Sim",'2-DURANTE'!$B$23*'2-DURANTE'!$B$19,0)` |
| C25 | Produtividade de campo (relógio) | FÓRMULA | `=IF('2-DURANTE'!$C$11="Sim",'2-DURANTE'!$C$23*'2-DURANTE'!$C$19,0)` |
| D25 | Produtividade de campo (relógio) | FÓRMULA | `=IF('2-DURANTE'!$D$11="Sim",'2-DURANTE'!$D$23*'2-DURANTE'!$D$19,0)` |
| E25 | Produtividade de campo (relógio) | FÓRMULA | `=SUM(B25:D25)` |
| B27 | Área aplicada por drone | FÓRMULA | `=IF('2-DURANTE'!$E$25>0,'1-ANTES'!$B$8*'2-DURANTE'!$B$25/'2-DURANTE'!$E$25,0)` |
| C27 | Área aplicada por drone | FÓRMULA | `=IF('2-DURANTE'!$E$25>0,'1-ANTES'!$B$8*'2-DURANTE'!$C$25/'2-DURANTE'!$E$25,0)` |
| D27 | Área aplicada por drone | FÓRMULA | `=IF('2-DURANTE'!$E$25>0,'1-ANTES'!$B$8*'2-DURANTE'!$D$25/'2-DURANTE'!$E$25,0)` |
| E27 | Área aplicada por drone | FÓRMULA | `=SUM(B27:D27)` |
| B28 | Sorties (voos) de cada drone | FÓRMULA | `=IF('2-DURANTE'!$B$19>0,'2-DURANTE'!$B$27/'2-DURANTE'!$B$19,0)` |
| C28 | Sorties (voos) de cada drone | FÓRMULA | `=IF('2-DURANTE'!$C$19>0,'2-DURANTE'!$C$27/'2-DURANTE'!$C$19,0)` |
| D28 | Sorties (voos) de cada drone | FÓRMULA | `=IF('2-DURANTE'!$D$19>0,'2-DURANTE'!$D$27/'2-DURANTE'!$D$19,0)` |
| E28 | Sorties (voos) de cada drone | FÓRMULA | `=SUM(B28:D28)` |
| B29 | Horas de voo de cada drone | FÓRMULA | `='2-DURANTE'!$B$28*'2-DURANTE'!$B$17/60` |
| C29 | Horas de voo de cada drone | FÓRMULA | `='2-DURANTE'!$C$28*'2-DURANTE'!$C$17/60` |
| D29 | Horas de voo de cada drone | FÓRMULA | `='2-DURANTE'!$D$28*'2-DURANTE'!$D$17/60` |
| E29 | Horas de voo de cada drone | FÓRMULA | `=SUM(B29:D29)` |
| B30 | Energia consumida para recarregar as baterias | FÓRMULA | `='2-DURANTE'!$B$28*'Equipamentos'!$B$44` |
| C30 | Energia consumida para recarregar as baterias | FÓRMULA | `='2-DURANTE'!$C$28*'Equipamentos'!$C$44` |
| D30 | Energia consumida para recarregar as baterias | FÓRMULA | `='2-DURANTE'!$D$28*'Equipamentos'!$D$44` |
| E30 | Energia consumida para recarregar as baterias | FÓRMULA | `=SUM(B30:D30)` |
| B31 | Potência dos carregadores em uso | FÓRMULA | `=IF('2-DURANTE'!$B$11="Sim",'Equipamentos'!$B$41*'Equipamentos'!$B$42,0)` |
| C31 | Potência dos carregadores em uso | FÓRMULA | `=IF('2-DURANTE'!$C$11="Sim",'Equipamentos'!$C$41*'Equipamentos'!$C$42,0)` |
| D31 | Potência dos carregadores em uso | FÓRMULA | `=IF('2-DURANTE'!$D$11="Sim",'Equipamentos'!$D$41*'Equipamentos'!$D$42,0)` |
| E31 | Potência dos carregadores em uso | FÓRMULA | `=SUM(B31:D31)` |
| B33 | Depreciação | FÓRMULA | `='2-DURANTE'!$B$29*'Equipamentos'!$B$19` |
| C33 | Depreciação | FÓRMULA | `='2-DURANTE'!$C$29*'Equipamentos'!$C$19` |
| D33 | Depreciação | FÓRMULA | `='2-DURANTE'!$D$29*'Equipamentos'!$D$19` |
| E33 | Depreciação | FÓRMULA | `=SUM(B33:D33)` |
| B34 | Custo de capital | FÓRMULA | `='2-DURANTE'!$B$29*'Equipamentos'!$B$20` |
| C34 | Custo de capital | FÓRMULA | `='2-DURANTE'!$C$29*'Equipamentos'!$C$20` |
| D34 | Custo de capital | FÓRMULA | `='2-DURANTE'!$D$29*'Equipamentos'!$D$20` |
| E34 | Custo de capital | FÓRMULA | `=SUM(B34:D34)` |
| B35 | Manutenção e consumíveis | FÓRMULA | `='2-DURANTE'!$B$29*('Equipamentos'!$B$14+'Equipamentos'!$B$15)` |
| C35 | Manutenção e consumíveis | FÓRMULA | `='2-DURANTE'!$C$29*('Equipamentos'!$C$14+'Equipamentos'!$C$15)` |
| D35 | Manutenção e consumíveis | FÓRMULA | `='2-DURANTE'!$D$29*('Equipamentos'!$D$14+'Equipamentos'!$D$15)` |
| E35 | Manutenção e consumíveis | FÓRMULA | `=SUM(B35:D35)` |
| B36 | Seguro e reserva de acidentes | FÓRMULA | `='2-DURANTE'!$B$29*'Equipamentos'!$B$21` |
| C36 | Seguro e reserva de acidentes | FÓRMULA | `='2-DURANTE'!$C$29*'Equipamentos'!$C$21` |
| D36 | Seguro e reserva de acidentes | FÓRMULA | `='2-DURANTE'!$D$29*'Equipamentos'!$D$21` |
| E36 | Seguro e reserva de acidentes | FÓRMULA | `=SUM(B36:D36)` |
| B37 | Desgaste das baterias | FÓRMULA | `='2-DURANTE'!$B$28*'Equipamentos'!$B$43` |
| C37 | Desgaste das baterias | FÓRMULA | `='2-DURANTE'!$C$28*'Equipamentos'!$C$43` |
| D37 | Desgaste das baterias | FÓRMULA | `='2-DURANTE'!$D$28*'Equipamentos'!$D$43` |
| E37 | Desgaste das baterias | FÓRMULA | `=SUM(B37:D37)` |
| B40 | Horas de campo por hectare (pulverização + mapeamento) | FÓRMULA | `=IF('2-DURANTE'!$E$25>0,1/'2-DURANTE'!$E$25,0)+IF('1-ANTES'!$B$42="Sim",1/'Equipamentos'!$B$90,0)` |
| B41 | Horas de mapeamento no campo | FÓRMULA | `='1-ANTES'!$B$46` |
| B42 | Horas de campo com tempo bom | FÓRMULA | `='1-ANTES'!$B$8*'2-DURANTE'!$B$40` |
| B43 | Horas de campo com paradas por clima | FÓRMULA | `='2-DURANTE'!$B$42/(1-'2-DURANTE'!$B$6)` |
| B44 | Horas paradas esperando condição | FÓRMULA | `='2-DURANTE'!$B$43-'2-DURANTE'!$B$42` |
| B45 | Dias de campo | FÓRMULA | `=IF('2-DURANTE'!$B$43>0,MAX(1,ROUNDUP('2-DURANTE'!$B$43/'2-DURANTE'!$B$5,0)),0)` |
| B46 | Hectares por dia | FÓRMULA | `=IF('2-DURANTE'!$B$45>0,'1-ANTES'!$B$8/'2-DURANTE'!$B$45,0)` |
| B47 | Jornada estimada por dia (montagem + voo + limpeza) | FÓRMULA | `='1-ANTES'!$B$49+'2-DURANTE'!$B$5+'3-APÓS'!$B$5` |
| B48 | Energia total de recarga | FÓRMULA | `='2-DURANTE'!$E$30` |
| B49 | Parte gerada no gerador | FÓRMULA | `='2-DURANTE'!$B$48*'2-DURANTE'!$B$7` |
| B50 | Parte comprada da rede | FÓRMULA | `='2-DURANTE'!$B$48*(1-'2-DURANTE'!$B$7)` |
| B51 | Horas de gerador ligado | FÓRMULA | `=IF('2-DURANTE'!$B$7>0,'2-DURANTE'!$B$43*'Equipamentos'!$B$55,0)` |
| B52 | Diesel gasto no gerador | FÓRMULA | `='2-DURANTE'!$B$51*'Equipamentos'!$B$52` |
| B53 | Conferência de potência (carregadores × gerador) | FÓRMULA | `=IF('2-DURANTE'!$B$7=0,"Rede (sem gerador)",IF('2-DURANTE'!$E$31<='Equipamentos'!$B$54,"OK","ALERTA: carregadores pedem mais que o gerador"))` |
| B54 | Conferência de seleção de drones | FÓRMULA | `=IF('2-DURANTE'!$E$25>0,"OK","ALERTA: selecione pelo menos um drone")` |
| B58 | Drones – depreciação | FÓRMULA | `=SUM(C58:I58)` |
| C58 | Drones – depreciação | FÓRMULA | `='2-DURANTE'!$E$33` |
| B59 | Drones – custo de capital (juros) | FÓRMULA | `=SUM(C59:I59)` |
| C59 | Drones – custo de capital (juros) | FÓRMULA | `='2-DURANTE'!$E$34` |
| B60 | Drones – manutenção e consumíveis | FÓRMULA | `=SUM(C60:I60)` |
| C60 | Drones – manutenção e consumíveis | FÓRMULA | `='2-DURANTE'!$E$35` |
| B61 | Drones – seguro e reserva de acidentes | FÓRMULA | `=SUM(C61:I61)` |
| C61 | Drones – seguro e reserva de acidentes | FÓRMULA | `='2-DURANTE'!$E$36` |
| B62 | Baterias – desgaste por ciclo | FÓRMULA | `=SUM(C62:I62)` |
| C62 | Baterias – desgaste por ciclo | FÓRMULA | `='2-DURANTE'!$E$37` |
| B63 | Energia elétrica da rede para recarga | FÓRMULA | `=SUM(C63:I63)` |
| C63 | Energia elétrica da rede para recarga | FÓRMULA | `='2-DURANTE'!$B$50*'Parâmetros'!$B$7` |
| B64 | Gerador – diesel | FÓRMULA | `=SUM(C64:I64)` |
| D64 | Gerador – diesel | FÓRMULA | `='2-DURANTE'!$B$52*'Parâmetros'!$B$6` |
| B65 | Gerador – depreciação e capital | FÓRMULA | `=SUM(C65:I65)` |
| D65 | Gerador – depreciação e capital | FÓRMULA | `='2-DURANTE'!$B$51*('Equipamentos'!$B$56+'Equipamentos'!$B$57)` |
| B66 | Gerador – manutenção (óleo, filtros, reparos) | FÓRMULA | `=SUM(C66:I66)` |
| D66 | Gerador – manutenção (óleo, filtros, reparos) | FÓRMULA | `='2-DURANTE'!$B$51*'Equipamentos'!$B$53` |
| B67 | EPIs – rateio pela vida útil | FÓRMULA | `=SUM(C67:I67)` |
| E67 | EPIs – rateio pela vida útil | FÓRMULA | `=IF('1-ANTES'!$B$50="Rateio pela vida útil",'2-DURANTE'!$B$45*'1-ANTES'!$B$14*'Equipamentos'!$B$113,0)` |
| B68 | EPIs – compra feita para este serviço | FÓRMULA | `=SUM(C68:I68)` |
| H68 | EPIs – compra feita para este serviço | FÓRMULA | `=IF('1-ANTES'!$B$50="Compra neste serviço",'1-ANTES'!$B$14*'Equipamentos'!$B$114,0)` |
| B69 | Equipamentos de apoio (reboque, bomba, tanques, rádio...) | FÓRMULA | `=SUM(C69:I69)` |
| E69 | Equipamentos de apoio (reboque, bomba, tanques, rádio...) | FÓRMULA | `='2-DURANTE'!$B$45*'Equipamentos'!$B$130` |
| B70 | TOTAL DA ETAPA 2 – DURANTE | FÓRMULA | `=SUM(B58:B69)` |
| C70 | TOTAL DA ETAPA 2 – DURANTE | FÓRMULA | `=SUM(C58:C69)` |
| D70 | TOTAL DA ETAPA 2 – DURANTE | FÓRMULA | `=SUM(D58:D69)` |
| E70 | TOTAL DA ETAPA 2 – DURANTE | FÓRMULA | `=SUM(E58:E69)` |
| F70 | TOTAL DA ETAPA 2 – DURANTE | FÓRMULA | `=SUM(F58:F69)` |
| G70 | TOTAL DA ETAPA 2 – DURANTE | FÓRMULA | `=SUM(G58:G69)` |
| H70 | TOTAL DA ETAPA 2 – DURANTE | FÓRMULA | `=SUM(H58:H69)` |
| I70 | TOTAL DA ETAPA 2 – DURANTE | FÓRMULA | `=SUM(I58:I69)` |

## 3-APÓS

| célula | rótulo | tipo | conteúdo |
|---|---|---|---|
| B5 | Lavagem do T70P e do Mavic e checagem pós-voo, por dia | ENTRADA | `1` |
| B6 | Lavagem e higienização dos EPIs | ENTRADA | `15` |
| B9 | Embalagens vazias geradas a cada 100 ha | ENTRADA | `10` |
| B10 | Custo de devolução por embalagem (tríplice lavagem + frete até a centr | ENTRADA | `6` |
| B11 | Destino de sobras de calda e água de lavagem | ENTRADA | `40` |
| B14 | Horas para relatório de aplicação (mapas, registros, condições climáti | ENTRADA | `1.5` |
| B17 | Voltar para monitorar o resultado? | ENTRADA | `Não  [lista: Sim, Não]` |
| B18 | Parte da área monitorada | ENTRADA | `0.3` |
| B19 | Horas de processamento a cada 100 ha monitorados | ENTRADA | `1.5` |
| B20 | Horas fixas de entrega do monitoramento | ENTRADA | `1` |
| B21 | Licença de software usada no monitoramento | ENTRADA | `0` |
| B22 | Área monitorada | FÓRMULA | `=IF('3-APÓS'!$B$17="Sim",'1-ANTES'!$B$8*'3-APÓS'!$B$18,0)` |
| B23 | Horas de voo do monitoramento | FÓRMULA | `=IF('Equipamentos'!$B$90>0,'3-APÓS'!$B$22/'Equipamentos'!$B$90,0)` |
| B26 | Custo fixo por hora de campo | FÓRMULA | `='Parâmetros'!$B$44` |
| B27 | Parte dos custos fixos que este serviço deve pagar | FÓRMULA | `='Parâmetros'!$B$44*'2-DURANTE'!$B$43` |
| B31 | Lavagem dos EPIs | FÓRMULA | `=SUM(C31:I31)` |
| E31 | Lavagem dos EPIs | FÓRMULA | `='2-DURANTE'!$B$45*'3-APÓS'!$B$6` |
| B32 | Devolução de embalagens vazias | FÓRMULA | `=SUM(C32:I32)` |
| C32 | Devolução de embalagens vazias | FÓRMULA | `='1-ANTES'!$B$8/100*'3-APÓS'!$B$9*'3-APÓS'!$B$10` |
| B33 | Sobras de calda e efluentes | FÓRMULA | `=SUM(C33:I33)` |
| H33 | Sobras de calda e efluentes | FÓRMULA | `='3-APÓS'!$B$11` |
| B34 | Relatório de aplicação (horas × valor da hora) | FÓRMULA | `=SUM(C34:I34)` |
| H34 | Relatório de aplicação (horas × valor da hora) | FÓRMULA | `='3-APÓS'!$B$14*'Parâmetros'!$B$20` |
| B35 | Monitoramento – voo (Mavic Enterprise) | FÓRMULA | `=SUM(C35:I35)` |
| C35 | Monitoramento – voo (Mavic Enterprise) | FÓRMULA | `='3-APÓS'!$B$23*'Equipamentos'!$B$95` |
| B36 | Monitoramento – processamento e análise | FÓRMULA | `=SUM(C36:I36)` |
| C36 | Monitoramento – processamento e análise | FÓRMULA | `=IF('3-APÓS'!$B$17="Sim",'3-APÓS'!$B$22/100*'3-APÓS'!$B$19*'Parâmetros'!$B$21,0)` |
| B37 | Monitoramento – entrega e licença | FÓRMULA | `=SUM(C37:I37)` |
| H37 | Monitoramento – entrega e licença | FÓRMULA | `=IF('3-APÓS'!$B$17="Sim",'3-APÓS'!$B$20*'Parâmetros'!$B$21+'3-APÓS'!$B$21,0)` |
| B38 | Monitoramento – viagem extra | FÓRMULA | `=SUM(C38:I38)` |
| I38 | Monitoramento – viagem extra | FÓRMULA | `=IF('3-APÓS'!$B$17="Sim",'1-ANTES'!$B$32,0)` |
| B39 | Custos fixos do negócio (rateio por hora de campo) | FÓRMULA | `=SUM(C39:I39)` |
| D39 | Custos fixos do negócio (rateio por hora de campo) | FÓRMULA | `='3-APÓS'!$B$27` |
| B40 | TOTAL DA ETAPA 3 – APÓS | FÓRMULA | `=SUM(B31:B39)` |
| C40 | TOTAL DA ETAPA 3 – APÓS | FÓRMULA | `=SUM(C31:C39)` |
| D40 | TOTAL DA ETAPA 3 – APÓS | FÓRMULA | `=SUM(D31:D39)` |
| E40 | TOTAL DA ETAPA 3 – APÓS | FÓRMULA | `=SUM(E31:E39)` |
| F40 | TOTAL DA ETAPA 3 – APÓS | FÓRMULA | `=SUM(F31:F39)` |
| G40 | TOTAL DA ETAPA 3 – APÓS | FÓRMULA | `=SUM(G31:G39)` |
| H40 | TOTAL DA ETAPA 3 – APÓS | FÓRMULA | `=SUM(H31:H39)` |
| I40 | TOTAL DA ETAPA 3 – APÓS | FÓRMULA | `=SUM(I31:I39)` |

## Resultado

| célula | rótulo | tipo | conteúdo |
|---|---|---|---|
| B6 | 1 – ANTES (deslocamento, compras, equipe, planejamento, mapeamento) | FÓRMULA | `='1-ANTES'!$B$86` |
| C6 | 1 – ANTES (deslocamento, compras, equipe, planejamento, mapeamento) | FÓRMULA | `=IF('1-ANTES'!$B$8>0,B6/'1-ANTES'!$B$8,0)` |
| D6 | 1 – ANTES (deslocamento, compras, equipe, planejamento, mapeamento) | FÓRMULA | `=IF('Resultado'!$B$9>0,B6/'Resultado'!$B$9,0)` |
| B7 | 2 – DURANTE (drones, baterias, gerador, EPIs, apoio) | FÓRMULA | `='2-DURANTE'!$B$70` |
| C7 | 2 – DURANTE (drones, baterias, gerador, EPIs, apoio) | FÓRMULA | `=IF('1-ANTES'!$B$8>0,B7/'1-ANTES'!$B$8,0)` |
| D7 | 2 – DURANTE (drones, baterias, gerador, EPIs, apoio) | FÓRMULA | `=IF('Resultado'!$B$9>0,B7/'Resultado'!$B$9,0)` |
| B8 | 3 – APÓS (limpeza, descarte, relatório, custos fixos) | FÓRMULA | `='3-APÓS'!$B$40` |
| C8 | 3 – APÓS (limpeza, descarte, relatório, custos fixos) | FÓRMULA | `=IF('1-ANTES'!$B$8>0,B8/'1-ANTES'!$B$8,0)` |
| D8 | 3 – APÓS (limpeza, descarte, relatório, custos fixos) | FÓRMULA | `=IF('Resultado'!$B$9>0,B8/'Resultado'!$B$9,0)` |
| B9 | CUSTO DIRETO TOTAL | FÓRMULA | `=SUM(B6:B8)` |
| C9 | CUSTO DIRETO TOTAL | FÓRMULA | `=IF('1-ANTES'!$B$8>0,B9/'1-ANTES'!$B$8,0)` |
| B10 | Contingência e garantia | FÓRMULA | `='Resultado'!$B$9*'Parâmetros'!$B$53` |
| C10 | Contingência e garantia | FÓRMULA | `=IF('1-ANTES'!$B$8>0,B10/'1-ANTES'!$B$8,0)` |
| B11 | CUSTO TOTAL PREVISTO (sem a porcentagem do piloto) | FÓRMULA | `='Resultado'!$B$9+'Resultado'!$B$10` |
| C11 | CUSTO TOTAL PREVISTO (sem a porcentagem do piloto) | FÓRMULA | `=IF('1-ANTES'!$B$8>0,B11/'1-ANTES'!$B$8,0)` |
| B14 | Preço mínimo (lucro zero, já pagando impostos, taxas e piloto) | FÓRMULA | `='Resultado'!$B$11/(1-'Parâmetros'!$B$55-'Parâmetros'!$B$56)` |
| B15 | PREÇO SUGERIDO DO SERVIÇO (com a margem desejada) | FÓRMULA | `='Resultado'!$B$11/'Parâmetros'!$B$58` |
| B16 | Preço mínimo por hectare | FÓRMULA | `=IF('1-ANTES'!$B$8>0,'Resultado'!$B$14/'1-ANTES'!$B$8,0)` |
| B17 | PREÇO SUGERIDO POR HECTARE | FÓRMULA | `=IF('1-ANTES'!$B$8>0,'Resultado'!$B$15/'1-ANTES'!$B$8,0)` |
| B18 | Preço sugerido por hora de voo (drones de pulverização) | FÓRMULA | `=IF('2-DURANTE'!$E$29>0,'Resultado'!$B$15/'2-DURANTE'!$E$29,0)` |
| B19 | Preço sugerido por hora de campo (relógio da equipe) | FÓRMULA | `=IF('2-DURANTE'!$B$43>0,'Resultado'!$B$15/'2-DURANTE'!$B$43,0)` |
| B20 | Markup sobre o custo total | FÓRMULA | `=IF('Resultado'!$B$11>0,'Resultado'!$B$15/'Resultado'!$B$11-1,0)` |
| B23 | Preço por hectare que você pretende cobrar | ENTRADA | `0` |
| B24 | Preço por hectare adotado | FÓRMULA | `=IF('Resultado'!$B$23>0,'Resultado'!$B$23,ROUNDUP('Resultado'!$B$17,0))` |
| B25 | Receita do serviço | FÓRMULA | `='Resultado'!$B$24*'1-ANTES'!$B$8` |
| B26 | Impostos, inadimplência, taxas e custo financeiro | FÓRMULA | `='Resultado'!$B$25*'Parâmetros'!$B$55` |
| B27 | Custo total do serviço (sem a porcentagem do piloto) | FÓRMULA | `='Resultado'!$B$11` |
| B28 | GANHO DO(S) PILOTO(S) | FÓRMULA | `=IF('Parâmetros'!$B$16="Lucro",'Parâmetros'!$B$18*MAX(0,'Resultado'!$B$25-'Resultado'!$B$26-'Resultado'!$B$27),'Parâmetros'!$B$56*'Resultado'!$B$25)` |
| B29 | LUCRO LÍQUIDO DO DONO (depois de pagar o piloto) | FÓRMULA | `='Resultado'!$B$25-'Resultado'!$B$26-'Resultado'!$B$27-'Resultado'!$B$28` |
| B30 | Margem líquida real do dono | FÓRMULA | `=IF('Resultado'!$B$25>0,'Resultado'!$B$29/'Resultado'!$B$25,0)` |
| B31 | Lucro do dono por dia de campo | FÓRMULA | `=IF('2-DURANTE'!$B$45>0,'Resultado'!$B$29/'2-DURANTE'!$B$45,0)` |
| B32 | Situação | FÓRMULA | `=IF('Resultado'!$B$29<0,"ALERTA: PREJUÍZO neste preço",IF('Resultado'!$B$30<'Parâmetros'!$B$54-0.0001,"ALERTA: abaixo da margem desejada","OK: margem desejada atingida"))` |
| B35 | Auxiliar(es) – total de diárias | FÓRMULA | `='1-ANTES'!$B$13*('1-ANTES'!$B$23*'Parâmetros'!$B$11+'1-ANTES'!$B$16*'Parâmetros'!$B$12)*(1+'Parâmetros'!$B$13)` |
| B36 | Cada auxiliar recebe | FÓRMULA | `=IF('1-ANTES'!$B$13>0,'Resultado'!$B$35/'1-ANTES'!$B$13,0)` |
| B37 | Cada piloto recebe (porcentagem + diária fixa) | FÓRMULA | `=IF('1-ANTES'!$B$12>0,('Resultado'!$B$28+'1-ANTES'!$B$12*'1-ANTES'!$B$23*'Parâmetros'!$B$17)/'1-ANTES'!$B$12,0)` |
| B38 | Cada piloto por dia de campo | FÓRMULA | `=IF('1-ANTES'!$B$23>0,'Resultado'!$B$37/'1-ANTES'!$B$23,0)` |
| B41 | Dias de campo | FÓRMULA | `='2-DURANTE'!$B$45` |
| B42 | Horas de campo (relógio) | FÓRMULA | `='2-DURANTE'!$B$43` |
| B43 | Horas de voo (drones de pulverização) | FÓRMULA | `='2-DURANTE'!$E$29` |
| B44 | Hectares por dia | FÓRMULA | `='2-DURANTE'!$B$46` |
| B45 | Hectares por hora de campo (equipe) | FÓRMULA | `=IF('2-DURANTE'!$B$43>0,'1-ANTES'!$B$8/'2-DURANTE'!$B$43,0)` |
| B46 | Sorties (voos) e ciclos de bateria no serviço | FÓRMULA | `='2-DURANTE'!$E$28` |
| B47 | Volume de calda | FÓRMULA | `='1-ANTES'!$B$52` |
| B48 | Energia para recarregar as baterias | FÓRMULA | `='2-DURANTE'!$B$48` |
| B49 | Diesel do GERADOR a levar | FÓRMULA | `='2-DURANTE'!$B$52` |
| B50 | Km rodados pela Hilux (viagens, internos, visitas) | FÓRMULA | `='1-ANTES'!$B$25+'1-ANTES'!$B$21*'1-ANTES'!$B$23+'1-ANTES'!$B$33*2*'1-ANTES'!$B$19` |
| B51 | Diesel da HILUX gasto | FÓRMULA | `=IF('Equipamentos'!$B$67>0,'Resultado'!$B$50/'Equipamentos'!$B$67,0)` |
| B52 | Custo total por hectare | FÓRMULA | `=IF('1-ANTES'!$B$8>0,'Resultado'!$B$11/'1-ANTES'!$B$8,0)` |
| B53 | Compras da lista (comida, água, materiais e limpeza) | FÓRMULA | `='Compras'!$H$25` |
| B57 | Mão de obra (auxiliares e piloto fixo) | FÓRMULA | `=SUMIF('1-ANTES'!$J$64:$J$85,$A57,'1-ANTES'!$B$64:$B$85)+SUMIF('2-DURANTE'!$J$58:$J$69,$A57,'2-DURANTE'!$B$58:$B$69)+SUMIF('3-APÓS'!$J$31:$J$39,$A57,'3-APÓS'!$B$31:$B$39)` |
| C57 | Mão de obra (auxiliares e piloto fixo) | FÓRMULA | `=IF('1-ANTES'!$B$8>0,B57/'1-ANTES'!$B$8,0)` |
| D57 | Mão de obra (auxiliares e piloto fixo) | FÓRMULA | `=IF('Resultado'!$B$9>0,B57/'Resultado'!$B$9,0)` |
| B58 | Combustível – veículo | FÓRMULA | `=SUMIF('1-ANTES'!$J$64:$J$85,$A58,'1-ANTES'!$B$64:$B$85)+SUMIF('2-DURANTE'!$J$58:$J$69,$A58,'2-DURANTE'!$B$58:$B$69)+SUMIF('3-APÓS'!$J$31:$J$39,$A58,'3-APÓS'!$B$31:$B$39)` |
| C58 | Combustível – veículo | FÓRMULA | `=IF('1-ANTES'!$B$8>0,B58/'1-ANTES'!$B$8,0)` |
| D58 | Combustível – veículo | FÓRMULA | `=IF('Resultado'!$B$9>0,B58/'Resultado'!$B$9,0)` |
| B59 | Veículo – manutenção, depreciação e seguro | FÓRMULA | `=SUMIF('1-ANTES'!$J$64:$J$85,$A59,'1-ANTES'!$B$64:$B$85)+SUMIF('2-DURANTE'!$J$58:$J$69,$A59,'2-DURANTE'!$B$58:$B$69)+SUMIF('3-APÓS'!$J$31:$J$39,$A59,'3-APÓS'!$B$31:$B$39)` |
| C59 | Veículo – manutenção, depreciação e seguro | FÓRMULA | `=IF('1-ANTES'!$B$8>0,B59/'1-ANTES'!$B$8,0)` |
| D59 | Veículo – manutenção, depreciação e seguro | FÓRMULA | `=IF('Resultado'!$B$9>0,B59/'Resultado'!$B$9,0)` |
| B60 | Pedágios e hospedagem | FÓRMULA | `=SUMIF('1-ANTES'!$J$64:$J$85,$A60,'1-ANTES'!$B$64:$B$85)+SUMIF('2-DURANTE'!$J$58:$J$69,$A60,'2-DURANTE'!$B$58:$B$69)+SUMIF('3-APÓS'!$J$31:$J$39,$A60,'3-APÓS'!$B$31:$B$39)` |
| C60 | Pedágios e hospedagem | FÓRMULA | `=IF('1-ANTES'!$B$8>0,B60/'1-ANTES'!$B$8,0)` |
| D60 | Pedágios e hospedagem | FÓRMULA | `=IF('Resultado'!$B$9>0,B60/'Resultado'!$B$9,0)` |
| B61 | Alimentação e água da equipe | FÓRMULA | `=SUMIF('1-ANTES'!$J$64:$J$85,$A61,'1-ANTES'!$B$64:$B$85)+SUMIF('2-DURANTE'!$J$58:$J$69,$A61,'2-DURANTE'!$B$58:$B$69)+SUMIF('3-APÓS'!$J$31:$J$39,$A61,'3-APÓS'!$B$31:$B$39)` |
| C61 | Alimentação e água da equipe | FÓRMULA | `=IF('1-ANTES'!$B$8>0,B61/'1-ANTES'!$B$8,0)` |
| D61 | Alimentação e água da equipe | FÓRMULA | `=IF('Resultado'!$B$9>0,B61/'Resultado'!$B$9,0)` |
| B62 | Materiais e compras da fazenda | FÓRMULA | `=SUMIF('1-ANTES'!$J$64:$J$85,$A62,'1-ANTES'!$B$64:$B$85)+SUMIF('2-DURANTE'!$J$58:$J$69,$A62,'2-DURANTE'!$B$58:$B$69)+SUMIF('3-APÓS'!$J$31:$J$39,$A62,'3-APÓS'!$B$31:$B$39)` |
| C62 | Materiais e compras da fazenda | FÓRMULA | `=IF('1-ANTES'!$B$8>0,B62/'1-ANTES'!$B$8,0)` |
| D62 | Materiais e compras da fazenda | FÓRMULA | `=IF('Resultado'!$B$9>0,B62/'Resultado'!$B$9,0)` |
| B63 | Viagens extras (visita e monitoramento) | FÓRMULA | `=SUMIF('1-ANTES'!$J$64:$J$85,$A63,'1-ANTES'!$B$64:$B$85)+SUMIF('2-DURANTE'!$J$58:$J$69,$A63,'2-DURANTE'!$B$58:$B$69)+SUMIF('3-APÓS'!$J$31:$J$39,$A63,'3-APÓS'!$B$31:$B$39)` |
| C63 | Viagens extras (visita e monitoramento) | FÓRMULA | `=IF('1-ANTES'!$B$8>0,B63/'1-ANTES'!$B$8,0)` |
| D63 | Viagens extras (visita e monitoramento) | FÓRMULA | `=IF('Resultado'!$B$9>0,B63/'Resultado'!$B$9,0)` |
| B64 | Combustível – gerador | FÓRMULA | `=SUMIF('1-ANTES'!$J$64:$J$85,$A64,'1-ANTES'!$B$64:$B$85)+SUMIF('2-DURANTE'!$J$58:$J$69,$A64,'2-DURANTE'!$B$58:$B$69)+SUMIF('3-APÓS'!$J$31:$J$39,$A64,'3-APÓS'!$B$31:$B$39)` |
| C64 | Combustível – gerador | FÓRMULA | `=IF('1-ANTES'!$B$8>0,B64/'1-ANTES'!$B$8,0)` |
| D64 | Combustível – gerador | FÓRMULA | `=IF('Resultado'!$B$9>0,B64/'Resultado'!$B$9,0)` |
| B65 | Gerador – depreciação, capital e manutenção | FÓRMULA | `=SUMIF('1-ANTES'!$J$64:$J$85,$A65,'1-ANTES'!$B$64:$B$85)+SUMIF('2-DURANTE'!$J$58:$J$69,$A65,'2-DURANTE'!$B$58:$B$69)+SUMIF('3-APÓS'!$J$31:$J$39,$A65,'3-APÓS'!$B$31:$B$39)` |
| C65 | Gerador – depreciação, capital e manutenção | FÓRMULA | `=IF('1-ANTES'!$B$8>0,B65/'1-ANTES'!$B$8,0)` |
| D65 | Gerador – depreciação, capital e manutenção | FÓRMULA | `=IF('Resultado'!$B$9>0,B65/'Resultado'!$B$9,0)` |
| B66 | Energia elétrica (rede) | FÓRMULA | `=SUMIF('1-ANTES'!$J$64:$J$85,$A66,'1-ANTES'!$B$64:$B$85)+SUMIF('2-DURANTE'!$J$58:$J$69,$A66,'2-DURANTE'!$B$58:$B$69)+SUMIF('3-APÓS'!$J$31:$J$39,$A66,'3-APÓS'!$B$31:$B$39)` |
| C66 | Energia elétrica (rede) | FÓRMULA | `=IF('1-ANTES'!$B$8>0,B66/'1-ANTES'!$B$8,0)` |
| D66 | Energia elétrica (rede) | FÓRMULA | `=IF('Resultado'!$B$9>0,B66/'Resultado'!$B$9,0)` |
| B67 | Drones – depreciação e capital | FÓRMULA | `=SUMIF('1-ANTES'!$J$64:$J$85,$A67,'1-ANTES'!$B$64:$B$85)+SUMIF('2-DURANTE'!$J$58:$J$69,$A67,'2-DURANTE'!$B$58:$B$69)+SUMIF('3-APÓS'!$J$31:$J$39,$A67,'3-APÓS'!$B$31:$B$39)` |
| C67 | Drones – depreciação e capital | FÓRMULA | `=IF('1-ANTES'!$B$8>0,B67/'1-ANTES'!$B$8,0)` |
| D67 | Drones – depreciação e capital | FÓRMULA | `=IF('Resultado'!$B$9>0,B67/'Resultado'!$B$9,0)` |
| B68 | Drones – manutenção e consumíveis | FÓRMULA | `=SUMIF('1-ANTES'!$J$64:$J$85,$A68,'1-ANTES'!$B$64:$B$85)+SUMIF('2-DURANTE'!$J$58:$J$69,$A68,'2-DURANTE'!$B$58:$B$69)+SUMIF('3-APÓS'!$J$31:$J$39,$A68,'3-APÓS'!$B$31:$B$39)` |
| C68 | Drones – manutenção e consumíveis | FÓRMULA | `=IF('1-ANTES'!$B$8>0,B68/'1-ANTES'!$B$8,0)` |
| D68 | Drones – manutenção e consumíveis | FÓRMULA | `=IF('Resultado'!$B$9>0,B68/'Resultado'!$B$9,0)` |
| B69 | Drones – seguro e reserva de acidentes | FÓRMULA | `=SUMIF('1-ANTES'!$J$64:$J$85,$A69,'1-ANTES'!$B$64:$B$85)+SUMIF('2-DURANTE'!$J$58:$J$69,$A69,'2-DURANTE'!$B$58:$B$69)+SUMIF('3-APÓS'!$J$31:$J$39,$A69,'3-APÓS'!$B$31:$B$39)` |
| C69 | Drones – seguro e reserva de acidentes | FÓRMULA | `=IF('1-ANTES'!$B$8>0,B69/'1-ANTES'!$B$8,0)` |
| D69 | Drones – seguro e reserva de acidentes | FÓRMULA | `=IF('Resultado'!$B$9>0,B69/'Resultado'!$B$9,0)` |
| B70 | Baterias (desgaste por ciclo) | FÓRMULA | `=SUMIF('1-ANTES'!$J$64:$J$85,$A70,'1-ANTES'!$B$64:$B$85)+SUMIF('2-DURANTE'!$J$58:$J$69,$A70,'2-DURANTE'!$B$58:$B$69)+SUMIF('3-APÓS'!$J$31:$J$39,$A70,'3-APÓS'!$B$31:$B$39)` |
| C70 | Baterias (desgaste por ciclo) | FÓRMULA | `=IF('1-ANTES'!$B$8>0,B70/'1-ANTES'!$B$8,0)` |
| D70 | Baterias (desgaste por ciclo) | FÓRMULA | `=IF('Resultado'!$B$9>0,B70/'Resultado'!$B$9,0)` |
| B71 | EPIs | FÓRMULA | `=SUMIF('1-ANTES'!$J$64:$J$85,$A71,'1-ANTES'!$B$64:$B$85)+SUMIF('2-DURANTE'!$J$58:$J$69,$A71,'2-DURANTE'!$B$58:$B$69)+SUMIF('3-APÓS'!$J$31:$J$39,$A71,'3-APÓS'!$B$31:$B$39)` |
| C71 | EPIs | FÓRMULA | `=IF('1-ANTES'!$B$8>0,B71/'1-ANTES'!$B$8,0)` |
| D71 | EPIs | FÓRMULA | `=IF('Resultado'!$B$9>0,B71/'Resultado'!$B$9,0)` |
| B72 | Equipamentos de apoio | FÓRMULA | `=SUMIF('1-ANTES'!$J$64:$J$85,$A72,'1-ANTES'!$B$64:$B$85)+SUMIF('2-DURANTE'!$J$58:$J$69,$A72,'2-DURANTE'!$B$58:$B$69)+SUMIF('3-APÓS'!$J$31:$J$39,$A72,'3-APÓS'!$B$31:$B$39)` |
| C72 | Equipamentos de apoio | FÓRMULA | `=IF('1-ANTES'!$B$8>0,B72/'1-ANTES'!$B$8,0)` |
| D72 | Equipamentos de apoio | FÓRMULA | `=IF('Resultado'!$B$9>0,B72/'Resultado'!$B$9,0)` |
| B73 | Água, produtos e embalagens | FÓRMULA | `=SUMIF('1-ANTES'!$J$64:$J$85,$A73,'1-ANTES'!$B$64:$B$85)+SUMIF('2-DURANTE'!$J$58:$J$69,$A73,'2-DURANTE'!$B$58:$B$69)+SUMIF('3-APÓS'!$J$31:$J$39,$A73,'3-APÓS'!$B$31:$B$39)` |
| C73 | Água, produtos e embalagens | FÓRMULA | `=IF('1-ANTES'!$B$8>0,B73/'1-ANTES'!$B$8,0)` |
| D73 | Água, produtos e embalagens | FÓRMULA | `=IF('Resultado'!$B$9>0,B73/'Resultado'!$B$9,0)` |
| B74 | Taxas, ART e documentos | FÓRMULA | `=SUMIF('1-ANTES'!$J$64:$J$85,$A74,'1-ANTES'!$B$64:$B$85)+SUMIF('2-DURANTE'!$J$58:$J$69,$A74,'2-DURANTE'!$B$58:$B$69)+SUMIF('3-APÓS'!$J$31:$J$39,$A74,'3-APÓS'!$B$31:$B$39)` |
| C74 | Taxas, ART e documentos | FÓRMULA | `=IF('1-ANTES'!$B$8>0,B74/'1-ANTES'!$B$8,0)` |
| D74 | Taxas, ART e documentos | FÓRMULA | `=IF('Resultado'!$B$9>0,B74/'Resultado'!$B$9,0)` |
| B75 | Mapeamento e monitoramento | FÓRMULA | `=SUMIF('1-ANTES'!$J$64:$J$85,$A75,'1-ANTES'!$B$64:$B$85)+SUMIF('2-DURANTE'!$J$58:$J$69,$A75,'2-DURANTE'!$B$58:$B$69)+SUMIF('3-APÓS'!$J$31:$J$39,$A75,'3-APÓS'!$B$31:$B$39)` |
| C75 | Mapeamento e monitoramento | FÓRMULA | `=IF('1-ANTES'!$B$8>0,B75/'1-ANTES'!$B$8,0)` |
| D75 | Mapeamento e monitoramento | FÓRMULA | `=IF('Resultado'!$B$9>0,B75/'Resultado'!$B$9,0)` |
| B76 | Materiais de limpeza dos drones | FÓRMULA | `=SUMIF('1-ANTES'!$J$64:$J$85,$A76,'1-ANTES'!$B$64:$B$85)+SUMIF('2-DURANTE'!$J$58:$J$69,$A76,'2-DURANTE'!$B$58:$B$69)+SUMIF('3-APÓS'!$J$31:$J$39,$A76,'3-APÓS'!$B$31:$B$39)` |
| C76 | Materiais de limpeza dos drones | FÓRMULA | `=IF('1-ANTES'!$B$8>0,B76/'1-ANTES'!$B$8,0)` |
| D76 | Materiais de limpeza dos drones | FÓRMULA | `=IF('Resultado'!$B$9>0,B76/'Resultado'!$B$9,0)` |
| B77 | Limpeza, descarte e efluentes | FÓRMULA | `=SUMIF('1-ANTES'!$J$64:$J$85,$A77,'1-ANTES'!$B$64:$B$85)+SUMIF('2-DURANTE'!$J$58:$J$69,$A77,'2-DURANTE'!$B$58:$B$69)+SUMIF('3-APÓS'!$J$31:$J$39,$A77,'3-APÓS'!$B$31:$B$39)` |
| C77 | Limpeza, descarte e efluentes | FÓRMULA | `=IF('1-ANTES'!$B$8>0,B77/'1-ANTES'!$B$8,0)` |
| D77 | Limpeza, descarte e efluentes | FÓRMULA | `=IF('Resultado'!$B$9>0,B77/'Resultado'!$B$9,0)` |
| B78 | Custos fixos rateados | FÓRMULA | `=SUMIF('1-ANTES'!$J$64:$J$85,$A78,'1-ANTES'!$B$64:$B$85)+SUMIF('2-DURANTE'!$J$58:$J$69,$A78,'2-DURANTE'!$B$58:$B$69)+SUMIF('3-APÓS'!$J$31:$J$39,$A78,'3-APÓS'!$B$31:$B$39)` |
| C78 | Custos fixos rateados | FÓRMULA | `=IF('1-ANTES'!$B$8>0,B78/'1-ANTES'!$B$8,0)` |
| D78 | Custos fixos rateados | FÓRMULA | `=IF('Resultado'!$B$9>0,B78/'Resultado'!$B$9,0)` |
| B79 | TOTAL (deve ser igual ao custo direto) | FÓRMULA | `=SUM(B57:B78)` |
| C79 | TOTAL (deve ser igual ao custo direto) | FÓRMULA | `=SUM(C57:C78)` |
| D79 | TOTAL (deve ser igual ao custo direto) | FÓRMULA | `=SUM(D57:D78)` |
| B80 | Conferência: categorias × custo direto (diferença) | FÓRMULA | `=ROUND('Resultado'!$B$79-'Resultado'!$B$9,2)` |
| B84 | Cresce com os hectares | FÓRMULA | `='1-ANTES'!$C$86+'2-DURANTE'!$C$70+'3-APÓS'!$C$40` |
| B85 | Cresce com as horas de campo | FÓRMULA | `='1-ANTES'!$D$86+'2-DURANTE'!$D$70+'3-APÓS'!$D$40` |
| B86 | Cresce com os dias de campo | FÓRMULA | `='1-ANTES'!$E$86+'2-DURANTE'!$E$70+'3-APÓS'!$E$40` |
| B87 | Pedágios por viagem | FÓRMULA | `='1-ANTES'!$F$86+'2-DURANTE'!$F$70+'3-APÓS'!$F$40` |
| B88 | Custo por km rodado | FÓRMULA | `='1-ANTES'!$G$86+'2-DURANTE'!$G$70+'3-APÓS'!$G$40` |
| B89 | Fixo por serviço | FÓRMULA | `='1-ANTES'!$H$86+'2-DURANTE'!$H$70+'3-APÓS'!$H$40` |
| B90 | Viagens extras | FÓRMULA | `='1-ANTES'!$I$86+'2-DURANTE'!$I$70+'3-APÓS'!$I$40` |

## Cenários

| célula | rótulo | tipo | conteúdo |
|---|---|---|---|
| B5 | Área | ENTRADA | `300` |
| B6 | Distância até a propriedade (só ida) | ENTRADA | `40` |
| B7 | Perda por vento e clima | ENTRADA | `0.15` |
| B8 | Margem de lucro desejada para o dono | ENTRADA | `0.25` |
| B9 | Horas de campo | FÓRMULA | `=IFERROR('Cenários'!$B$5*'2-DURANTE'!$B$40/(1-'Cenários'!$B$7),0)` |
| B10 | Dias de campo | FÓRMULA | `=MAX(1,ROUNDUP('Cenários'!$B$9/'2-DURANTE'!$B$5,0))` |
| B11 | Custo direto | FÓRMULA | `=('Resultado'!$B$84/'1-ANTES'!$B$8*'Cenários'!$B$5+'Resultado'!$B$85/'2-DURANTE'!$B$43*'Cenários'!$B$9+'Resultado'!$B$86/'2-DURANTE'!$B$45*'Cenários'!$B$10+'1-ANTES'!$B$22*IF('1-ANTES'!$B$20="Sim",'Cenários'!$B$10,1)+'Equipamentos'!$B$76*IF('1-ANTES'!$B$20="Sim",'Cenários'!$B$10,1)*2*'Cenários'!$B$6` |
| B12 | Custo total (com contingência) | FÓRMULA | `='Cenários'!$B$11*(1+'Parâmetros'!$B$53)` |
| B13 | Preço total do serviço | FÓRMULA | `='Cenários'!$B$12/MAX(0.05,1-'Parâmetros'!$B$55-'Parâmetros'!$B$56-IF('Parâmetros'!$B$16="Lucro",('Cenários'!$B$8)/(1-'Parâmetros'!$B$18),('Cenários'!$B$8)))` |
| B14 | PREÇO POR HECTARE | FÓRMULA | `=IF('Cenários'!$B$5>0,'Cenários'!$B$13/'Cenários'!$B$5,0)` |
| B15 | Lucro líquido do dono | FÓRMULA | `='Cenários'!$B$13*'Cenários'!$B$8` |
| B18 | Custo direto pelo motor com os dados do serviço atual | FÓRMULA | `=('Resultado'!$B$84/'1-ANTES'!$B$8*'1-ANTES'!$B$8+'Resultado'!$B$85/'2-DURANTE'!$B$43*'2-DURANTE'!$B$43+'Resultado'!$B$86/'2-DURANTE'!$B$45*'2-DURANTE'!$B$45+'1-ANTES'!$B$22*IF('1-ANTES'!$B$20="Sim",'2-DURANTE'!$B$45,1)+'Equipamentos'!$B$76*IF('1-ANTES'!$B$20="Sim",'2-DURANTE'!$B$45,1)*2*'1-ANTES'!$` |
| B19 | Diferença para o custo direto da aba Resultado | FÓRMULA | `=ROUND('Cenários'!$B$18-'Resultado'!$B$9,2)` |
| D23 | Área (ha)  ↓   Distância (km)  → | ENTRADA | `5` |
| E23 | Área (ha)  ↓   Distância (km)  → | ENTRADA | `20` |
| F23 | Área (ha)  ↓   Distância (km)  → | ENTRADA | `50` |
| G23 | Área (ha)  ↓   Distância (km)  → | ENTRADA | `100` |
| H23 | Área (ha)  ↓   Distância (km)  → | ENTRADA | `150` |
| A24 |  | ENTRADA | `10` |
| B24 |  | FÓRMULA | `=IFERROR($A24*'2-DURANTE'!$B$40/(1-'2-DURANTE'!$B$6),0)` |
| C24 |  | FÓRMULA | `=MAX(1,ROUNDUP(B24/'2-DURANTE'!$B$5,0))` |
| D24 |  | FÓRMULA | `=(('Resultado'!$B$84/'1-ANTES'!$B$8*$A24+'Resultado'!$B$85/'2-DURANTE'!$B$43*$B24+'Resultado'!$B$86/'2-DURANTE'!$B$45*$C24+'1-ANTES'!$B$22*IF('1-ANTES'!$B$20="Sim",$C24,1)+'Equipamentos'!$B$76*IF('1-ANTES'!$B$20="Sim",$C24,1)*2*D$23+'Resultado'!$B$89+'1-ANTES'!$B$33*('1-ANTES'!$B$22+2*D$23*'Equipame` |
| E24 |  | FÓRMULA | `=(('Resultado'!$B$84/'1-ANTES'!$B$8*$A24+'Resultado'!$B$85/'2-DURANTE'!$B$43*$B24+'Resultado'!$B$86/'2-DURANTE'!$B$45*$C24+'1-ANTES'!$B$22*IF('1-ANTES'!$B$20="Sim",$C24,1)+'Equipamentos'!$B$76*IF('1-ANTES'!$B$20="Sim",$C24,1)*2*E$23+'Resultado'!$B$89+'1-ANTES'!$B$33*('1-ANTES'!$B$22+2*E$23*'Equipame` |
| F24 |  | FÓRMULA | `=(('Resultado'!$B$84/'1-ANTES'!$B$8*$A24+'Resultado'!$B$85/'2-DURANTE'!$B$43*$B24+'Resultado'!$B$86/'2-DURANTE'!$B$45*$C24+'1-ANTES'!$B$22*IF('1-ANTES'!$B$20="Sim",$C24,1)+'Equipamentos'!$B$76*IF('1-ANTES'!$B$20="Sim",$C24,1)*2*F$23+'Resultado'!$B$89+'1-ANTES'!$B$33*('1-ANTES'!$B$22+2*F$23*'Equipame` |
| G24 |  | FÓRMULA | `=(('Resultado'!$B$84/'1-ANTES'!$B$8*$A24+'Resultado'!$B$85/'2-DURANTE'!$B$43*$B24+'Resultado'!$B$86/'2-DURANTE'!$B$45*$C24+'1-ANTES'!$B$22*IF('1-ANTES'!$B$20="Sim",$C24,1)+'Equipamentos'!$B$76*IF('1-ANTES'!$B$20="Sim",$C24,1)*2*G$23+'Resultado'!$B$89+'1-ANTES'!$B$33*('1-ANTES'!$B$22+2*G$23*'Equipame` |
| H24 |  | FÓRMULA | `=(('Resultado'!$B$84/'1-ANTES'!$B$8*$A24+'Resultado'!$B$85/'2-DURANTE'!$B$43*$B24+'Resultado'!$B$86/'2-DURANTE'!$B$45*$C24+'1-ANTES'!$B$22*IF('1-ANTES'!$B$20="Sim",$C24,1)+'Equipamentos'!$B$76*IF('1-ANTES'!$B$20="Sim",$C24,1)*2*H$23+'Resultado'!$B$89+'1-ANTES'!$B$33*('1-ANTES'!$B$22+2*H$23*'Equipame` |
| A25 |  | ENTRADA | `25` |
| B25 |  | FÓRMULA | `=IFERROR($A25*'2-DURANTE'!$B$40/(1-'2-DURANTE'!$B$6),0)` |
| C25 |  | FÓRMULA | `=MAX(1,ROUNDUP(B25/'2-DURANTE'!$B$5,0))` |
| D25 |  | FÓRMULA | `=(('Resultado'!$B$84/'1-ANTES'!$B$8*$A25+'Resultado'!$B$85/'2-DURANTE'!$B$43*$B25+'Resultado'!$B$86/'2-DURANTE'!$B$45*$C25+'1-ANTES'!$B$22*IF('1-ANTES'!$B$20="Sim",$C25,1)+'Equipamentos'!$B$76*IF('1-ANTES'!$B$20="Sim",$C25,1)*2*D$23+'Resultado'!$B$89+'1-ANTES'!$B$33*('1-ANTES'!$B$22+2*D$23*'Equipame` |
| E25 |  | FÓRMULA | `=(('Resultado'!$B$84/'1-ANTES'!$B$8*$A25+'Resultado'!$B$85/'2-DURANTE'!$B$43*$B25+'Resultado'!$B$86/'2-DURANTE'!$B$45*$C25+'1-ANTES'!$B$22*IF('1-ANTES'!$B$20="Sim",$C25,1)+'Equipamentos'!$B$76*IF('1-ANTES'!$B$20="Sim",$C25,1)*2*E$23+'Resultado'!$B$89+'1-ANTES'!$B$33*('1-ANTES'!$B$22+2*E$23*'Equipame` |
| F25 |  | FÓRMULA | `=(('Resultado'!$B$84/'1-ANTES'!$B$8*$A25+'Resultado'!$B$85/'2-DURANTE'!$B$43*$B25+'Resultado'!$B$86/'2-DURANTE'!$B$45*$C25+'1-ANTES'!$B$22*IF('1-ANTES'!$B$20="Sim",$C25,1)+'Equipamentos'!$B$76*IF('1-ANTES'!$B$20="Sim",$C25,1)*2*F$23+'Resultado'!$B$89+'1-ANTES'!$B$33*('1-ANTES'!$B$22+2*F$23*'Equipame` |
| G25 |  | FÓRMULA | `=(('Resultado'!$B$84/'1-ANTES'!$B$8*$A25+'Resultado'!$B$85/'2-DURANTE'!$B$43*$B25+'Resultado'!$B$86/'2-DURANTE'!$B$45*$C25+'1-ANTES'!$B$22*IF('1-ANTES'!$B$20="Sim",$C25,1)+'Equipamentos'!$B$76*IF('1-ANTES'!$B$20="Sim",$C25,1)*2*G$23+'Resultado'!$B$89+'1-ANTES'!$B$33*('1-ANTES'!$B$22+2*G$23*'Equipame` |
| H25 |  | FÓRMULA | `=(('Resultado'!$B$84/'1-ANTES'!$B$8*$A25+'Resultado'!$B$85/'2-DURANTE'!$B$43*$B25+'Resultado'!$B$86/'2-DURANTE'!$B$45*$C25+'1-ANTES'!$B$22*IF('1-ANTES'!$B$20="Sim",$C25,1)+'Equipamentos'!$B$76*IF('1-ANTES'!$B$20="Sim",$C25,1)*2*H$23+'Resultado'!$B$89+'1-ANTES'!$B$33*('1-ANTES'!$B$22+2*H$23*'Equipame` |
| A26 |  | ENTRADA | `50` |
| B26 |  | FÓRMULA | `=IFERROR($A26*'2-DURANTE'!$B$40/(1-'2-DURANTE'!$B$6),0)` |
| C26 |  | FÓRMULA | `=MAX(1,ROUNDUP(B26/'2-DURANTE'!$B$5,0))` |
| D26 |  | FÓRMULA | `=(('Resultado'!$B$84/'1-ANTES'!$B$8*$A26+'Resultado'!$B$85/'2-DURANTE'!$B$43*$B26+'Resultado'!$B$86/'2-DURANTE'!$B$45*$C26+'1-ANTES'!$B$22*IF('1-ANTES'!$B$20="Sim",$C26,1)+'Equipamentos'!$B$76*IF('1-ANTES'!$B$20="Sim",$C26,1)*2*D$23+'Resultado'!$B$89+'1-ANTES'!$B$33*('1-ANTES'!$B$22+2*D$23*'Equipame` |
| E26 |  | FÓRMULA | `=(('Resultado'!$B$84/'1-ANTES'!$B$8*$A26+'Resultado'!$B$85/'2-DURANTE'!$B$43*$B26+'Resultado'!$B$86/'2-DURANTE'!$B$45*$C26+'1-ANTES'!$B$22*IF('1-ANTES'!$B$20="Sim",$C26,1)+'Equipamentos'!$B$76*IF('1-ANTES'!$B$20="Sim",$C26,1)*2*E$23+'Resultado'!$B$89+'1-ANTES'!$B$33*('1-ANTES'!$B$22+2*E$23*'Equipame` |
| F26 |  | FÓRMULA | `=(('Resultado'!$B$84/'1-ANTES'!$B$8*$A26+'Resultado'!$B$85/'2-DURANTE'!$B$43*$B26+'Resultado'!$B$86/'2-DURANTE'!$B$45*$C26+'1-ANTES'!$B$22*IF('1-ANTES'!$B$20="Sim",$C26,1)+'Equipamentos'!$B$76*IF('1-ANTES'!$B$20="Sim",$C26,1)*2*F$23+'Resultado'!$B$89+'1-ANTES'!$B$33*('1-ANTES'!$B$22+2*F$23*'Equipame` |
| G26 |  | FÓRMULA | `=(('Resultado'!$B$84/'1-ANTES'!$B$8*$A26+'Resultado'!$B$85/'2-DURANTE'!$B$43*$B26+'Resultado'!$B$86/'2-DURANTE'!$B$45*$C26+'1-ANTES'!$B$22*IF('1-ANTES'!$B$20="Sim",$C26,1)+'Equipamentos'!$B$76*IF('1-ANTES'!$B$20="Sim",$C26,1)*2*G$23+'Resultado'!$B$89+'1-ANTES'!$B$33*('1-ANTES'!$B$22+2*G$23*'Equipame` |
| H26 |  | FÓRMULA | `=(('Resultado'!$B$84/'1-ANTES'!$B$8*$A26+'Resultado'!$B$85/'2-DURANTE'!$B$43*$B26+'Resultado'!$B$86/'2-DURANTE'!$B$45*$C26+'1-ANTES'!$B$22*IF('1-ANTES'!$B$20="Sim",$C26,1)+'Equipamentos'!$B$76*IF('1-ANTES'!$B$20="Sim",$C26,1)*2*H$23+'Resultado'!$B$89+'1-ANTES'!$B$33*('1-ANTES'!$B$22+2*H$23*'Equipame` |
| A27 |  | ENTRADA | `100` |
| B27 |  | FÓRMULA | `=IFERROR($A27*'2-DURANTE'!$B$40/(1-'2-DURANTE'!$B$6),0)` |
| C27 |  | FÓRMULA | `=MAX(1,ROUNDUP(B27/'2-DURANTE'!$B$5,0))` |
| D27 |  | FÓRMULA | `=(('Resultado'!$B$84/'1-ANTES'!$B$8*$A27+'Resultado'!$B$85/'2-DURANTE'!$B$43*$B27+'Resultado'!$B$86/'2-DURANTE'!$B$45*$C27+'1-ANTES'!$B$22*IF('1-ANTES'!$B$20="Sim",$C27,1)+'Equipamentos'!$B$76*IF('1-ANTES'!$B$20="Sim",$C27,1)*2*D$23+'Resultado'!$B$89+'1-ANTES'!$B$33*('1-ANTES'!$B$22+2*D$23*'Equipame` |
| E27 |  | FÓRMULA | `=(('Resultado'!$B$84/'1-ANTES'!$B$8*$A27+'Resultado'!$B$85/'2-DURANTE'!$B$43*$B27+'Resultado'!$B$86/'2-DURANTE'!$B$45*$C27+'1-ANTES'!$B$22*IF('1-ANTES'!$B$20="Sim",$C27,1)+'Equipamentos'!$B$76*IF('1-ANTES'!$B$20="Sim",$C27,1)*2*E$23+'Resultado'!$B$89+'1-ANTES'!$B$33*('1-ANTES'!$B$22+2*E$23*'Equipame` |
| F27 |  | FÓRMULA | `=(('Resultado'!$B$84/'1-ANTES'!$B$8*$A27+'Resultado'!$B$85/'2-DURANTE'!$B$43*$B27+'Resultado'!$B$86/'2-DURANTE'!$B$45*$C27+'1-ANTES'!$B$22*IF('1-ANTES'!$B$20="Sim",$C27,1)+'Equipamentos'!$B$76*IF('1-ANTES'!$B$20="Sim",$C27,1)*2*F$23+'Resultado'!$B$89+'1-ANTES'!$B$33*('1-ANTES'!$B$22+2*F$23*'Equipame` |
| G27 |  | FÓRMULA | `=(('Resultado'!$B$84/'1-ANTES'!$B$8*$A27+'Resultado'!$B$85/'2-DURANTE'!$B$43*$B27+'Resultado'!$B$86/'2-DURANTE'!$B$45*$C27+'1-ANTES'!$B$22*IF('1-ANTES'!$B$20="Sim",$C27,1)+'Equipamentos'!$B$76*IF('1-ANTES'!$B$20="Sim",$C27,1)*2*G$23+'Resultado'!$B$89+'1-ANTES'!$B$33*('1-ANTES'!$B$22+2*G$23*'Equipame` |
| H27 |  | FÓRMULA | `=(('Resultado'!$B$84/'1-ANTES'!$B$8*$A27+'Resultado'!$B$85/'2-DURANTE'!$B$43*$B27+'Resultado'!$B$86/'2-DURANTE'!$B$45*$C27+'1-ANTES'!$B$22*IF('1-ANTES'!$B$20="Sim",$C27,1)+'Equipamentos'!$B$76*IF('1-ANTES'!$B$20="Sim",$C27,1)*2*H$23+'Resultado'!$B$89+'1-ANTES'!$B$33*('1-ANTES'!$B$22+2*H$23*'Equipame` |
| A28 |  | ENTRADA | `200` |
| B28 |  | FÓRMULA | `=IFERROR($A28*'2-DURANTE'!$B$40/(1-'2-DURANTE'!$B$6),0)` |
| C28 |  | FÓRMULA | `=MAX(1,ROUNDUP(B28/'2-DURANTE'!$B$5,0))` |
| D28 |  | FÓRMULA | `=(('Resultado'!$B$84/'1-ANTES'!$B$8*$A28+'Resultado'!$B$85/'2-DURANTE'!$B$43*$B28+'Resultado'!$B$86/'2-DURANTE'!$B$45*$C28+'1-ANTES'!$B$22*IF('1-ANTES'!$B$20="Sim",$C28,1)+'Equipamentos'!$B$76*IF('1-ANTES'!$B$20="Sim",$C28,1)*2*D$23+'Resultado'!$B$89+'1-ANTES'!$B$33*('1-ANTES'!$B$22+2*D$23*'Equipame` |
| E28 |  | FÓRMULA | `=(('Resultado'!$B$84/'1-ANTES'!$B$8*$A28+'Resultado'!$B$85/'2-DURANTE'!$B$43*$B28+'Resultado'!$B$86/'2-DURANTE'!$B$45*$C28+'1-ANTES'!$B$22*IF('1-ANTES'!$B$20="Sim",$C28,1)+'Equipamentos'!$B$76*IF('1-ANTES'!$B$20="Sim",$C28,1)*2*E$23+'Resultado'!$B$89+'1-ANTES'!$B$33*('1-ANTES'!$B$22+2*E$23*'Equipame` |
| F28 |  | FÓRMULA | `=(('Resultado'!$B$84/'1-ANTES'!$B$8*$A28+'Resultado'!$B$85/'2-DURANTE'!$B$43*$B28+'Resultado'!$B$86/'2-DURANTE'!$B$45*$C28+'1-ANTES'!$B$22*IF('1-ANTES'!$B$20="Sim",$C28,1)+'Equipamentos'!$B$76*IF('1-ANTES'!$B$20="Sim",$C28,1)*2*F$23+'Resultado'!$B$89+'1-ANTES'!$B$33*('1-ANTES'!$B$22+2*F$23*'Equipame` |
| G28 |  | FÓRMULA | `=(('Resultado'!$B$84/'1-ANTES'!$B$8*$A28+'Resultado'!$B$85/'2-DURANTE'!$B$43*$B28+'Resultado'!$B$86/'2-DURANTE'!$B$45*$C28+'1-ANTES'!$B$22*IF('1-ANTES'!$B$20="Sim",$C28,1)+'Equipamentos'!$B$76*IF('1-ANTES'!$B$20="Sim",$C28,1)*2*G$23+'Resultado'!$B$89+'1-ANTES'!$B$33*('1-ANTES'!$B$22+2*G$23*'Equipame` |
| H28 |  | FÓRMULA | `=(('Resultado'!$B$84/'1-ANTES'!$B$8*$A28+'Resultado'!$B$85/'2-DURANTE'!$B$43*$B28+'Resultado'!$B$86/'2-DURANTE'!$B$45*$C28+'1-ANTES'!$B$22*IF('1-ANTES'!$B$20="Sim",$C28,1)+'Equipamentos'!$B$76*IF('1-ANTES'!$B$20="Sim",$C28,1)*2*H$23+'Resultado'!$B$89+'1-ANTES'!$B$33*('1-ANTES'!$B$22+2*H$23*'Equipame` |
| A29 |  | ENTRADA | `500` |
| B29 |  | FÓRMULA | `=IFERROR($A29*'2-DURANTE'!$B$40/(1-'2-DURANTE'!$B$6),0)` |
| C29 |  | FÓRMULA | `=MAX(1,ROUNDUP(B29/'2-DURANTE'!$B$5,0))` |
| D29 |  | FÓRMULA | `=(('Resultado'!$B$84/'1-ANTES'!$B$8*$A29+'Resultado'!$B$85/'2-DURANTE'!$B$43*$B29+'Resultado'!$B$86/'2-DURANTE'!$B$45*$C29+'1-ANTES'!$B$22*IF('1-ANTES'!$B$20="Sim",$C29,1)+'Equipamentos'!$B$76*IF('1-ANTES'!$B$20="Sim",$C29,1)*2*D$23+'Resultado'!$B$89+'1-ANTES'!$B$33*('1-ANTES'!$B$22+2*D$23*'Equipame` |
| E29 |  | FÓRMULA | `=(('Resultado'!$B$84/'1-ANTES'!$B$8*$A29+'Resultado'!$B$85/'2-DURANTE'!$B$43*$B29+'Resultado'!$B$86/'2-DURANTE'!$B$45*$C29+'1-ANTES'!$B$22*IF('1-ANTES'!$B$20="Sim",$C29,1)+'Equipamentos'!$B$76*IF('1-ANTES'!$B$20="Sim",$C29,1)*2*E$23+'Resultado'!$B$89+'1-ANTES'!$B$33*('1-ANTES'!$B$22+2*E$23*'Equipame` |
| F29 |  | FÓRMULA | `=(('Resultado'!$B$84/'1-ANTES'!$B$8*$A29+'Resultado'!$B$85/'2-DURANTE'!$B$43*$B29+'Resultado'!$B$86/'2-DURANTE'!$B$45*$C29+'1-ANTES'!$B$22*IF('1-ANTES'!$B$20="Sim",$C29,1)+'Equipamentos'!$B$76*IF('1-ANTES'!$B$20="Sim",$C29,1)*2*F$23+'Resultado'!$B$89+'1-ANTES'!$B$33*('1-ANTES'!$B$22+2*F$23*'Equipame` |
| G29 |  | FÓRMULA | `=(('Resultado'!$B$84/'1-ANTES'!$B$8*$A29+'Resultado'!$B$85/'2-DURANTE'!$B$43*$B29+'Resultado'!$B$86/'2-DURANTE'!$B$45*$C29+'1-ANTES'!$B$22*IF('1-ANTES'!$B$20="Sim",$C29,1)+'Equipamentos'!$B$76*IF('1-ANTES'!$B$20="Sim",$C29,1)*2*G$23+'Resultado'!$B$89+'1-ANTES'!$B$33*('1-ANTES'!$B$22+2*G$23*'Equipame` |
| H29 |  | FÓRMULA | `=(('Resultado'!$B$84/'1-ANTES'!$B$8*$A29+'Resultado'!$B$85/'2-DURANTE'!$B$43*$B29+'Resultado'!$B$86/'2-DURANTE'!$B$45*$C29+'1-ANTES'!$B$22*IF('1-ANTES'!$B$20="Sim",$C29,1)+'Equipamentos'!$B$76*IF('1-ANTES'!$B$20="Sim",$C29,1)*2*H$23+'Resultado'!$B$89+'1-ANTES'!$B$33*('1-ANTES'!$B$22+2*H$23*'Equipame` |
| A30 |  | ENTRADA | `1000` |
| B30 |  | FÓRMULA | `=IFERROR($A30*'2-DURANTE'!$B$40/(1-'2-DURANTE'!$B$6),0)` |
| C30 |  | FÓRMULA | `=MAX(1,ROUNDUP(B30/'2-DURANTE'!$B$5,0))` |
| D30 |  | FÓRMULA | `=(('Resultado'!$B$84/'1-ANTES'!$B$8*$A30+'Resultado'!$B$85/'2-DURANTE'!$B$43*$B30+'Resultado'!$B$86/'2-DURANTE'!$B$45*$C30+'1-ANTES'!$B$22*IF('1-ANTES'!$B$20="Sim",$C30,1)+'Equipamentos'!$B$76*IF('1-ANTES'!$B$20="Sim",$C30,1)*2*D$23+'Resultado'!$B$89+'1-ANTES'!$B$33*('1-ANTES'!$B$22+2*D$23*'Equipame` |
| E30 |  | FÓRMULA | `=(('Resultado'!$B$84/'1-ANTES'!$B$8*$A30+'Resultado'!$B$85/'2-DURANTE'!$B$43*$B30+'Resultado'!$B$86/'2-DURANTE'!$B$45*$C30+'1-ANTES'!$B$22*IF('1-ANTES'!$B$20="Sim",$C30,1)+'Equipamentos'!$B$76*IF('1-ANTES'!$B$20="Sim",$C30,1)*2*E$23+'Resultado'!$B$89+'1-ANTES'!$B$33*('1-ANTES'!$B$22+2*E$23*'Equipame` |
| F30 |  | FÓRMULA | `=(('Resultado'!$B$84/'1-ANTES'!$B$8*$A30+'Resultado'!$B$85/'2-DURANTE'!$B$43*$B30+'Resultado'!$B$86/'2-DURANTE'!$B$45*$C30+'1-ANTES'!$B$22*IF('1-ANTES'!$B$20="Sim",$C30,1)+'Equipamentos'!$B$76*IF('1-ANTES'!$B$20="Sim",$C30,1)*2*F$23+'Resultado'!$B$89+'1-ANTES'!$B$33*('1-ANTES'!$B$22+2*F$23*'Equipame` |
| G30 |  | FÓRMULA | `=(('Resultado'!$B$84/'1-ANTES'!$B$8*$A30+'Resultado'!$B$85/'2-DURANTE'!$B$43*$B30+'Resultado'!$B$86/'2-DURANTE'!$B$45*$C30+'1-ANTES'!$B$22*IF('1-ANTES'!$B$20="Sim",$C30,1)+'Equipamentos'!$B$76*IF('1-ANTES'!$B$20="Sim",$C30,1)*2*G$23+'Resultado'!$B$89+'1-ANTES'!$B$33*('1-ANTES'!$B$22+2*G$23*'Equipame` |
| H30 |  | FÓRMULA | `=(('Resultado'!$B$84/'1-ANTES'!$B$8*$A30+'Resultado'!$B$85/'2-DURANTE'!$B$43*$B30+'Resultado'!$B$86/'2-DURANTE'!$B$45*$C30+'1-ANTES'!$B$22*IF('1-ANTES'!$B$20="Sim",$C30,1)+'Equipamentos'!$B$76*IF('1-ANTES'!$B$20="Sim",$C30,1)*2*H$23+'Resultado'!$B$89+'1-ANTES'!$B$33*('1-ANTES'!$B$22+2*H$23*'Equipame` |
| A31 |  | ENTRADA | `2000` |
| B31 |  | FÓRMULA | `=IFERROR($A31*'2-DURANTE'!$B$40/(1-'2-DURANTE'!$B$6),0)` |
| C31 |  | FÓRMULA | `=MAX(1,ROUNDUP(B31/'2-DURANTE'!$B$5,0))` |
| D31 |  | FÓRMULA | `=(('Resultado'!$B$84/'1-ANTES'!$B$8*$A31+'Resultado'!$B$85/'2-DURANTE'!$B$43*$B31+'Resultado'!$B$86/'2-DURANTE'!$B$45*$C31+'1-ANTES'!$B$22*IF('1-ANTES'!$B$20="Sim",$C31,1)+'Equipamentos'!$B$76*IF('1-ANTES'!$B$20="Sim",$C31,1)*2*D$23+'Resultado'!$B$89+'1-ANTES'!$B$33*('1-ANTES'!$B$22+2*D$23*'Equipame` |
| E31 |  | FÓRMULA | `=(('Resultado'!$B$84/'1-ANTES'!$B$8*$A31+'Resultado'!$B$85/'2-DURANTE'!$B$43*$B31+'Resultado'!$B$86/'2-DURANTE'!$B$45*$C31+'1-ANTES'!$B$22*IF('1-ANTES'!$B$20="Sim",$C31,1)+'Equipamentos'!$B$76*IF('1-ANTES'!$B$20="Sim",$C31,1)*2*E$23+'Resultado'!$B$89+'1-ANTES'!$B$33*('1-ANTES'!$B$22+2*E$23*'Equipame` |
| F31 |  | FÓRMULA | `=(('Resultado'!$B$84/'1-ANTES'!$B$8*$A31+'Resultado'!$B$85/'2-DURANTE'!$B$43*$B31+'Resultado'!$B$86/'2-DURANTE'!$B$45*$C31+'1-ANTES'!$B$22*IF('1-ANTES'!$B$20="Sim",$C31,1)+'Equipamentos'!$B$76*IF('1-ANTES'!$B$20="Sim",$C31,1)*2*F$23+'Resultado'!$B$89+'1-ANTES'!$B$33*('1-ANTES'!$B$22+2*F$23*'Equipame` |
| G31 |  | FÓRMULA | `=(('Resultado'!$B$84/'1-ANTES'!$B$8*$A31+'Resultado'!$B$85/'2-DURANTE'!$B$43*$B31+'Resultado'!$B$86/'2-DURANTE'!$B$45*$C31+'1-ANTES'!$B$22*IF('1-ANTES'!$B$20="Sim",$C31,1)+'Equipamentos'!$B$76*IF('1-ANTES'!$B$20="Sim",$C31,1)*2*G$23+'Resultado'!$B$89+'1-ANTES'!$B$33*('1-ANTES'!$B$22+2*G$23*'Equipame` |
| H31 |  | FÓRMULA | `=(('Resultado'!$B$84/'1-ANTES'!$B$8*$A31+'Resultado'!$B$85/'2-DURANTE'!$B$43*$B31+'Resultado'!$B$86/'2-DURANTE'!$B$45*$C31+'1-ANTES'!$B$22*IF('1-ANTES'!$B$20="Sim",$C31,1)+'Equipamentos'!$B$76*IF('1-ANTES'!$B$20="Sim",$C31,1)*2*H$23+'Resultado'!$B$89+'1-ANTES'!$B$33*('1-ANTES'!$B$22+2*H$23*'Equipame` |
| D35 | Perda por vento  ↓   Margem  → | ENTRADA | `0.1` |
| E35 | Perda por vento  ↓   Margem  → | ENTRADA | `0.15` |
| F35 | Perda por vento  ↓   Margem  → | ENTRADA | `0.2` |
| G35 | Perda por vento  ↓   Margem  → | ENTRADA | `0.25` |
| H35 | Perda por vento  ↓   Margem  → | ENTRADA | `0.3` |
| I35 | Perda por vento  ↓   Margem  → | ENTRADA | `0.35` |
| A36 |  | ENTRADA | `0` |
| B36 |  | FÓRMULA | `=IFERROR('1-ANTES'!$B$8*'2-DURANTE'!$B$40/(1-$A36),0)` |
| C36 |  | FÓRMULA | `=MAX(1,ROUNDUP(B36/'2-DURANTE'!$B$5,0))` |
| D36 |  | FÓRMULA | `=(('Resultado'!$B$84/'1-ANTES'!$B$8*'1-ANTES'!$B$8+'Resultado'!$B$85/'2-DURANTE'!$B$43*$B36+'Resultado'!$B$86/'2-DURANTE'!$B$45*$C36+'1-ANTES'!$B$22*IF('1-ANTES'!$B$20="Sim",$C36,1)+'Equipamentos'!$B$76*IF('1-ANTES'!$B$20="Sim",$C36,1)*2*'1-ANTES'!$B$19+'Resultado'!$B$89+'1-ANTES'!$B$33*('1-ANTES'!$` |
| E36 |  | FÓRMULA | `=(('Resultado'!$B$84/'1-ANTES'!$B$8*'1-ANTES'!$B$8+'Resultado'!$B$85/'2-DURANTE'!$B$43*$B36+'Resultado'!$B$86/'2-DURANTE'!$B$45*$C36+'1-ANTES'!$B$22*IF('1-ANTES'!$B$20="Sim",$C36,1)+'Equipamentos'!$B$76*IF('1-ANTES'!$B$20="Sim",$C36,1)*2*'1-ANTES'!$B$19+'Resultado'!$B$89+'1-ANTES'!$B$33*('1-ANTES'!$` |
| F36 |  | FÓRMULA | `=(('Resultado'!$B$84/'1-ANTES'!$B$8*'1-ANTES'!$B$8+'Resultado'!$B$85/'2-DURANTE'!$B$43*$B36+'Resultado'!$B$86/'2-DURANTE'!$B$45*$C36+'1-ANTES'!$B$22*IF('1-ANTES'!$B$20="Sim",$C36,1)+'Equipamentos'!$B$76*IF('1-ANTES'!$B$20="Sim",$C36,1)*2*'1-ANTES'!$B$19+'Resultado'!$B$89+'1-ANTES'!$B$33*('1-ANTES'!$` |
| G36 |  | FÓRMULA | `=(('Resultado'!$B$84/'1-ANTES'!$B$8*'1-ANTES'!$B$8+'Resultado'!$B$85/'2-DURANTE'!$B$43*$B36+'Resultado'!$B$86/'2-DURANTE'!$B$45*$C36+'1-ANTES'!$B$22*IF('1-ANTES'!$B$20="Sim",$C36,1)+'Equipamentos'!$B$76*IF('1-ANTES'!$B$20="Sim",$C36,1)*2*'1-ANTES'!$B$19+'Resultado'!$B$89+'1-ANTES'!$B$33*('1-ANTES'!$` |
| H36 |  | FÓRMULA | `=(('Resultado'!$B$84/'1-ANTES'!$B$8*'1-ANTES'!$B$8+'Resultado'!$B$85/'2-DURANTE'!$B$43*$B36+'Resultado'!$B$86/'2-DURANTE'!$B$45*$C36+'1-ANTES'!$B$22*IF('1-ANTES'!$B$20="Sim",$C36,1)+'Equipamentos'!$B$76*IF('1-ANTES'!$B$20="Sim",$C36,1)*2*'1-ANTES'!$B$19+'Resultado'!$B$89+'1-ANTES'!$B$33*('1-ANTES'!$` |
| I36 |  | FÓRMULA | `=(('Resultado'!$B$84/'1-ANTES'!$B$8*'1-ANTES'!$B$8+'Resultado'!$B$85/'2-DURANTE'!$B$43*$B36+'Resultado'!$B$86/'2-DURANTE'!$B$45*$C36+'1-ANTES'!$B$22*IF('1-ANTES'!$B$20="Sim",$C36,1)+'Equipamentos'!$B$76*IF('1-ANTES'!$B$20="Sim",$C36,1)*2*'1-ANTES'!$B$19+'Resultado'!$B$89+'1-ANTES'!$B$33*('1-ANTES'!$` |
| A37 |  | ENTRADA | `0.05` |
| B37 |  | FÓRMULA | `=IFERROR('1-ANTES'!$B$8*'2-DURANTE'!$B$40/(1-$A37),0)` |
| C37 |  | FÓRMULA | `=MAX(1,ROUNDUP(B37/'2-DURANTE'!$B$5,0))` |
| D37 |  | FÓRMULA | `=(('Resultado'!$B$84/'1-ANTES'!$B$8*'1-ANTES'!$B$8+'Resultado'!$B$85/'2-DURANTE'!$B$43*$B37+'Resultado'!$B$86/'2-DURANTE'!$B$45*$C37+'1-ANTES'!$B$22*IF('1-ANTES'!$B$20="Sim",$C37,1)+'Equipamentos'!$B$76*IF('1-ANTES'!$B$20="Sim",$C37,1)*2*'1-ANTES'!$B$19+'Resultado'!$B$89+'1-ANTES'!$B$33*('1-ANTES'!$` |
| E37 |  | FÓRMULA | `=(('Resultado'!$B$84/'1-ANTES'!$B$8*'1-ANTES'!$B$8+'Resultado'!$B$85/'2-DURANTE'!$B$43*$B37+'Resultado'!$B$86/'2-DURANTE'!$B$45*$C37+'1-ANTES'!$B$22*IF('1-ANTES'!$B$20="Sim",$C37,1)+'Equipamentos'!$B$76*IF('1-ANTES'!$B$20="Sim",$C37,1)*2*'1-ANTES'!$B$19+'Resultado'!$B$89+'1-ANTES'!$B$33*('1-ANTES'!$` |
| F37 |  | FÓRMULA | `=(('Resultado'!$B$84/'1-ANTES'!$B$8*'1-ANTES'!$B$8+'Resultado'!$B$85/'2-DURANTE'!$B$43*$B37+'Resultado'!$B$86/'2-DURANTE'!$B$45*$C37+'1-ANTES'!$B$22*IF('1-ANTES'!$B$20="Sim",$C37,1)+'Equipamentos'!$B$76*IF('1-ANTES'!$B$20="Sim",$C37,1)*2*'1-ANTES'!$B$19+'Resultado'!$B$89+'1-ANTES'!$B$33*('1-ANTES'!$` |
| G37 |  | FÓRMULA | `=(('Resultado'!$B$84/'1-ANTES'!$B$8*'1-ANTES'!$B$8+'Resultado'!$B$85/'2-DURANTE'!$B$43*$B37+'Resultado'!$B$86/'2-DURANTE'!$B$45*$C37+'1-ANTES'!$B$22*IF('1-ANTES'!$B$20="Sim",$C37,1)+'Equipamentos'!$B$76*IF('1-ANTES'!$B$20="Sim",$C37,1)*2*'1-ANTES'!$B$19+'Resultado'!$B$89+'1-ANTES'!$B$33*('1-ANTES'!$` |
| H37 |  | FÓRMULA | `=(('Resultado'!$B$84/'1-ANTES'!$B$8*'1-ANTES'!$B$8+'Resultado'!$B$85/'2-DURANTE'!$B$43*$B37+'Resultado'!$B$86/'2-DURANTE'!$B$45*$C37+'1-ANTES'!$B$22*IF('1-ANTES'!$B$20="Sim",$C37,1)+'Equipamentos'!$B$76*IF('1-ANTES'!$B$20="Sim",$C37,1)*2*'1-ANTES'!$B$19+'Resultado'!$B$89+'1-ANTES'!$B$33*('1-ANTES'!$` |
| I37 |  | FÓRMULA | `=(('Resultado'!$B$84/'1-ANTES'!$B$8*'1-ANTES'!$B$8+'Resultado'!$B$85/'2-DURANTE'!$B$43*$B37+'Resultado'!$B$86/'2-DURANTE'!$B$45*$C37+'1-ANTES'!$B$22*IF('1-ANTES'!$B$20="Sim",$C37,1)+'Equipamentos'!$B$76*IF('1-ANTES'!$B$20="Sim",$C37,1)*2*'1-ANTES'!$B$19+'Resultado'!$B$89+'1-ANTES'!$B$33*('1-ANTES'!$` |
| A38 |  | ENTRADA | `0.1` |
| B38 |  | FÓRMULA | `=IFERROR('1-ANTES'!$B$8*'2-DURANTE'!$B$40/(1-$A38),0)` |
| C38 |  | FÓRMULA | `=MAX(1,ROUNDUP(B38/'2-DURANTE'!$B$5,0))` |
| D38 |  | FÓRMULA | `=(('Resultado'!$B$84/'1-ANTES'!$B$8*'1-ANTES'!$B$8+'Resultado'!$B$85/'2-DURANTE'!$B$43*$B38+'Resultado'!$B$86/'2-DURANTE'!$B$45*$C38+'1-ANTES'!$B$22*IF('1-ANTES'!$B$20="Sim",$C38,1)+'Equipamentos'!$B$76*IF('1-ANTES'!$B$20="Sim",$C38,1)*2*'1-ANTES'!$B$19+'Resultado'!$B$89+'1-ANTES'!$B$33*('1-ANTES'!$` |
| E38 |  | FÓRMULA | `=(('Resultado'!$B$84/'1-ANTES'!$B$8*'1-ANTES'!$B$8+'Resultado'!$B$85/'2-DURANTE'!$B$43*$B38+'Resultado'!$B$86/'2-DURANTE'!$B$45*$C38+'1-ANTES'!$B$22*IF('1-ANTES'!$B$20="Sim",$C38,1)+'Equipamentos'!$B$76*IF('1-ANTES'!$B$20="Sim",$C38,1)*2*'1-ANTES'!$B$19+'Resultado'!$B$89+'1-ANTES'!$B$33*('1-ANTES'!$` |
| F38 |  | FÓRMULA | `=(('Resultado'!$B$84/'1-ANTES'!$B$8*'1-ANTES'!$B$8+'Resultado'!$B$85/'2-DURANTE'!$B$43*$B38+'Resultado'!$B$86/'2-DURANTE'!$B$45*$C38+'1-ANTES'!$B$22*IF('1-ANTES'!$B$20="Sim",$C38,1)+'Equipamentos'!$B$76*IF('1-ANTES'!$B$20="Sim",$C38,1)*2*'1-ANTES'!$B$19+'Resultado'!$B$89+'1-ANTES'!$B$33*('1-ANTES'!$` |
| G38 |  | FÓRMULA | `=(('Resultado'!$B$84/'1-ANTES'!$B$8*'1-ANTES'!$B$8+'Resultado'!$B$85/'2-DURANTE'!$B$43*$B38+'Resultado'!$B$86/'2-DURANTE'!$B$45*$C38+'1-ANTES'!$B$22*IF('1-ANTES'!$B$20="Sim",$C38,1)+'Equipamentos'!$B$76*IF('1-ANTES'!$B$20="Sim",$C38,1)*2*'1-ANTES'!$B$19+'Resultado'!$B$89+'1-ANTES'!$B$33*('1-ANTES'!$` |
| H38 |  | FÓRMULA | `=(('Resultado'!$B$84/'1-ANTES'!$B$8*'1-ANTES'!$B$8+'Resultado'!$B$85/'2-DURANTE'!$B$43*$B38+'Resultado'!$B$86/'2-DURANTE'!$B$45*$C38+'1-ANTES'!$B$22*IF('1-ANTES'!$B$20="Sim",$C38,1)+'Equipamentos'!$B$76*IF('1-ANTES'!$B$20="Sim",$C38,1)*2*'1-ANTES'!$B$19+'Resultado'!$B$89+'1-ANTES'!$B$33*('1-ANTES'!$` |
| I38 |  | FÓRMULA | `=(('Resultado'!$B$84/'1-ANTES'!$B$8*'1-ANTES'!$B$8+'Resultado'!$B$85/'2-DURANTE'!$B$43*$B38+'Resultado'!$B$86/'2-DURANTE'!$B$45*$C38+'1-ANTES'!$B$22*IF('1-ANTES'!$B$20="Sim",$C38,1)+'Equipamentos'!$B$76*IF('1-ANTES'!$B$20="Sim",$C38,1)*2*'1-ANTES'!$B$19+'Resultado'!$B$89+'1-ANTES'!$B$33*('1-ANTES'!$` |
| A39 |  | ENTRADA | `0.15` |
| B39 |  | FÓRMULA | `=IFERROR('1-ANTES'!$B$8*'2-DURANTE'!$B$40/(1-$A39),0)` |
| C39 |  | FÓRMULA | `=MAX(1,ROUNDUP(B39/'2-DURANTE'!$B$5,0))` |
| D39 |  | FÓRMULA | `=(('Resultado'!$B$84/'1-ANTES'!$B$8*'1-ANTES'!$B$8+'Resultado'!$B$85/'2-DURANTE'!$B$43*$B39+'Resultado'!$B$86/'2-DURANTE'!$B$45*$C39+'1-ANTES'!$B$22*IF('1-ANTES'!$B$20="Sim",$C39,1)+'Equipamentos'!$B$76*IF('1-ANTES'!$B$20="Sim",$C39,1)*2*'1-ANTES'!$B$19+'Resultado'!$B$89+'1-ANTES'!$B$33*('1-ANTES'!$` |
| E39 |  | FÓRMULA | `=(('Resultado'!$B$84/'1-ANTES'!$B$8*'1-ANTES'!$B$8+'Resultado'!$B$85/'2-DURANTE'!$B$43*$B39+'Resultado'!$B$86/'2-DURANTE'!$B$45*$C39+'1-ANTES'!$B$22*IF('1-ANTES'!$B$20="Sim",$C39,1)+'Equipamentos'!$B$76*IF('1-ANTES'!$B$20="Sim",$C39,1)*2*'1-ANTES'!$B$19+'Resultado'!$B$89+'1-ANTES'!$B$33*('1-ANTES'!$` |
| F39 |  | FÓRMULA | `=(('Resultado'!$B$84/'1-ANTES'!$B$8*'1-ANTES'!$B$8+'Resultado'!$B$85/'2-DURANTE'!$B$43*$B39+'Resultado'!$B$86/'2-DURANTE'!$B$45*$C39+'1-ANTES'!$B$22*IF('1-ANTES'!$B$20="Sim",$C39,1)+'Equipamentos'!$B$76*IF('1-ANTES'!$B$20="Sim",$C39,1)*2*'1-ANTES'!$B$19+'Resultado'!$B$89+'1-ANTES'!$B$33*('1-ANTES'!$` |
| G39 |  | FÓRMULA | `=(('Resultado'!$B$84/'1-ANTES'!$B$8*'1-ANTES'!$B$8+'Resultado'!$B$85/'2-DURANTE'!$B$43*$B39+'Resultado'!$B$86/'2-DURANTE'!$B$45*$C39+'1-ANTES'!$B$22*IF('1-ANTES'!$B$20="Sim",$C39,1)+'Equipamentos'!$B$76*IF('1-ANTES'!$B$20="Sim",$C39,1)*2*'1-ANTES'!$B$19+'Resultado'!$B$89+'1-ANTES'!$B$33*('1-ANTES'!$` |
| H39 |  | FÓRMULA | `=(('Resultado'!$B$84/'1-ANTES'!$B$8*'1-ANTES'!$B$8+'Resultado'!$B$85/'2-DURANTE'!$B$43*$B39+'Resultado'!$B$86/'2-DURANTE'!$B$45*$C39+'1-ANTES'!$B$22*IF('1-ANTES'!$B$20="Sim",$C39,1)+'Equipamentos'!$B$76*IF('1-ANTES'!$B$20="Sim",$C39,1)*2*'1-ANTES'!$B$19+'Resultado'!$B$89+'1-ANTES'!$B$33*('1-ANTES'!$` |
| I39 |  | FÓRMULA | `=(('Resultado'!$B$84/'1-ANTES'!$B$8*'1-ANTES'!$B$8+'Resultado'!$B$85/'2-DURANTE'!$B$43*$B39+'Resultado'!$B$86/'2-DURANTE'!$B$45*$C39+'1-ANTES'!$B$22*IF('1-ANTES'!$B$20="Sim",$C39,1)+'Equipamentos'!$B$76*IF('1-ANTES'!$B$20="Sim",$C39,1)*2*'1-ANTES'!$B$19+'Resultado'!$B$89+'1-ANTES'!$B$33*('1-ANTES'!$` |
| A40 |  | ENTRADA | `0.2` |
| B40 |  | FÓRMULA | `=IFERROR('1-ANTES'!$B$8*'2-DURANTE'!$B$40/(1-$A40),0)` |
| C40 |  | FÓRMULA | `=MAX(1,ROUNDUP(B40/'2-DURANTE'!$B$5,0))` |
| D40 |  | FÓRMULA | `=(('Resultado'!$B$84/'1-ANTES'!$B$8*'1-ANTES'!$B$8+'Resultado'!$B$85/'2-DURANTE'!$B$43*$B40+'Resultado'!$B$86/'2-DURANTE'!$B$45*$C40+'1-ANTES'!$B$22*IF('1-ANTES'!$B$20="Sim",$C40,1)+'Equipamentos'!$B$76*IF('1-ANTES'!$B$20="Sim",$C40,1)*2*'1-ANTES'!$B$19+'Resultado'!$B$89+'1-ANTES'!$B$33*('1-ANTES'!$` |
| E40 |  | FÓRMULA | `=(('Resultado'!$B$84/'1-ANTES'!$B$8*'1-ANTES'!$B$8+'Resultado'!$B$85/'2-DURANTE'!$B$43*$B40+'Resultado'!$B$86/'2-DURANTE'!$B$45*$C40+'1-ANTES'!$B$22*IF('1-ANTES'!$B$20="Sim",$C40,1)+'Equipamentos'!$B$76*IF('1-ANTES'!$B$20="Sim",$C40,1)*2*'1-ANTES'!$B$19+'Resultado'!$B$89+'1-ANTES'!$B$33*('1-ANTES'!$` |
| F40 |  | FÓRMULA | `=(('Resultado'!$B$84/'1-ANTES'!$B$8*'1-ANTES'!$B$8+'Resultado'!$B$85/'2-DURANTE'!$B$43*$B40+'Resultado'!$B$86/'2-DURANTE'!$B$45*$C40+'1-ANTES'!$B$22*IF('1-ANTES'!$B$20="Sim",$C40,1)+'Equipamentos'!$B$76*IF('1-ANTES'!$B$20="Sim",$C40,1)*2*'1-ANTES'!$B$19+'Resultado'!$B$89+'1-ANTES'!$B$33*('1-ANTES'!$` |
| G40 |  | FÓRMULA | `=(('Resultado'!$B$84/'1-ANTES'!$B$8*'1-ANTES'!$B$8+'Resultado'!$B$85/'2-DURANTE'!$B$43*$B40+'Resultado'!$B$86/'2-DURANTE'!$B$45*$C40+'1-ANTES'!$B$22*IF('1-ANTES'!$B$20="Sim",$C40,1)+'Equipamentos'!$B$76*IF('1-ANTES'!$B$20="Sim",$C40,1)*2*'1-ANTES'!$B$19+'Resultado'!$B$89+'1-ANTES'!$B$33*('1-ANTES'!$` |
| H40 |  | FÓRMULA | `=(('Resultado'!$B$84/'1-ANTES'!$B$8*'1-ANTES'!$B$8+'Resultado'!$B$85/'2-DURANTE'!$B$43*$B40+'Resultado'!$B$86/'2-DURANTE'!$B$45*$C40+'1-ANTES'!$B$22*IF('1-ANTES'!$B$20="Sim",$C40,1)+'Equipamentos'!$B$76*IF('1-ANTES'!$B$20="Sim",$C40,1)*2*'1-ANTES'!$B$19+'Resultado'!$B$89+'1-ANTES'!$B$33*('1-ANTES'!$` |
| I40 |  | FÓRMULA | `=(('Resultado'!$B$84/'1-ANTES'!$B$8*'1-ANTES'!$B$8+'Resultado'!$B$85/'2-DURANTE'!$B$43*$B40+'Resultado'!$B$86/'2-DURANTE'!$B$45*$C40+'1-ANTES'!$B$22*IF('1-ANTES'!$B$20="Sim",$C40,1)+'Equipamentos'!$B$76*IF('1-ANTES'!$B$20="Sim",$C40,1)*2*'1-ANTES'!$B$19+'Resultado'!$B$89+'1-ANTES'!$B$33*('1-ANTES'!$` |
| A41 |  | ENTRADA | `0.3` |
| B41 |  | FÓRMULA | `=IFERROR('1-ANTES'!$B$8*'2-DURANTE'!$B$40/(1-$A41),0)` |
| C41 |  | FÓRMULA | `=MAX(1,ROUNDUP(B41/'2-DURANTE'!$B$5,0))` |
| D41 |  | FÓRMULA | `=(('Resultado'!$B$84/'1-ANTES'!$B$8*'1-ANTES'!$B$8+'Resultado'!$B$85/'2-DURANTE'!$B$43*$B41+'Resultado'!$B$86/'2-DURANTE'!$B$45*$C41+'1-ANTES'!$B$22*IF('1-ANTES'!$B$20="Sim",$C41,1)+'Equipamentos'!$B$76*IF('1-ANTES'!$B$20="Sim",$C41,1)*2*'1-ANTES'!$B$19+'Resultado'!$B$89+'1-ANTES'!$B$33*('1-ANTES'!$` |
| E41 |  | FÓRMULA | `=(('Resultado'!$B$84/'1-ANTES'!$B$8*'1-ANTES'!$B$8+'Resultado'!$B$85/'2-DURANTE'!$B$43*$B41+'Resultado'!$B$86/'2-DURANTE'!$B$45*$C41+'1-ANTES'!$B$22*IF('1-ANTES'!$B$20="Sim",$C41,1)+'Equipamentos'!$B$76*IF('1-ANTES'!$B$20="Sim",$C41,1)*2*'1-ANTES'!$B$19+'Resultado'!$B$89+'1-ANTES'!$B$33*('1-ANTES'!$` |
| F41 |  | FÓRMULA | `=(('Resultado'!$B$84/'1-ANTES'!$B$8*'1-ANTES'!$B$8+'Resultado'!$B$85/'2-DURANTE'!$B$43*$B41+'Resultado'!$B$86/'2-DURANTE'!$B$45*$C41+'1-ANTES'!$B$22*IF('1-ANTES'!$B$20="Sim",$C41,1)+'Equipamentos'!$B$76*IF('1-ANTES'!$B$20="Sim",$C41,1)*2*'1-ANTES'!$B$19+'Resultado'!$B$89+'1-ANTES'!$B$33*('1-ANTES'!$` |
| G41 |  | FÓRMULA | `=(('Resultado'!$B$84/'1-ANTES'!$B$8*'1-ANTES'!$B$8+'Resultado'!$B$85/'2-DURANTE'!$B$43*$B41+'Resultado'!$B$86/'2-DURANTE'!$B$45*$C41+'1-ANTES'!$B$22*IF('1-ANTES'!$B$20="Sim",$C41,1)+'Equipamentos'!$B$76*IF('1-ANTES'!$B$20="Sim",$C41,1)*2*'1-ANTES'!$B$19+'Resultado'!$B$89+'1-ANTES'!$B$33*('1-ANTES'!$` |
| H41 |  | FÓRMULA | `=(('Resultado'!$B$84/'1-ANTES'!$B$8*'1-ANTES'!$B$8+'Resultado'!$B$85/'2-DURANTE'!$B$43*$B41+'Resultado'!$B$86/'2-DURANTE'!$B$45*$C41+'1-ANTES'!$B$22*IF('1-ANTES'!$B$20="Sim",$C41,1)+'Equipamentos'!$B$76*IF('1-ANTES'!$B$20="Sim",$C41,1)*2*'1-ANTES'!$B$19+'Resultado'!$B$89+'1-ANTES'!$B$33*('1-ANTES'!$` |
| I41 |  | FÓRMULA | `=(('Resultado'!$B$84/'1-ANTES'!$B$8*'1-ANTES'!$B$8+'Resultado'!$B$85/'2-DURANTE'!$B$43*$B41+'Resultado'!$B$86/'2-DURANTE'!$B$45*$C41+'1-ANTES'!$B$22*IF('1-ANTES'!$B$20="Sim",$C41,1)+'Equipamentos'!$B$76*IF('1-ANTES'!$B$20="Sim",$C41,1)*2*'1-ANTES'!$B$19+'Resultado'!$B$89+'1-ANTES'!$B$33*('1-ANTES'!$` |
| A42 |  | ENTRADA | `0.4` |
| B42 |  | FÓRMULA | `=IFERROR('1-ANTES'!$B$8*'2-DURANTE'!$B$40/(1-$A42),0)` |
| C42 |  | FÓRMULA | `=MAX(1,ROUNDUP(B42/'2-DURANTE'!$B$5,0))` |
| D42 |  | FÓRMULA | `=(('Resultado'!$B$84/'1-ANTES'!$B$8*'1-ANTES'!$B$8+'Resultado'!$B$85/'2-DURANTE'!$B$43*$B42+'Resultado'!$B$86/'2-DURANTE'!$B$45*$C42+'1-ANTES'!$B$22*IF('1-ANTES'!$B$20="Sim",$C42,1)+'Equipamentos'!$B$76*IF('1-ANTES'!$B$20="Sim",$C42,1)*2*'1-ANTES'!$B$19+'Resultado'!$B$89+'1-ANTES'!$B$33*('1-ANTES'!$` |
| E42 |  | FÓRMULA | `=(('Resultado'!$B$84/'1-ANTES'!$B$8*'1-ANTES'!$B$8+'Resultado'!$B$85/'2-DURANTE'!$B$43*$B42+'Resultado'!$B$86/'2-DURANTE'!$B$45*$C42+'1-ANTES'!$B$22*IF('1-ANTES'!$B$20="Sim",$C42,1)+'Equipamentos'!$B$76*IF('1-ANTES'!$B$20="Sim",$C42,1)*2*'1-ANTES'!$B$19+'Resultado'!$B$89+'1-ANTES'!$B$33*('1-ANTES'!$` |
| F42 |  | FÓRMULA | `=(('Resultado'!$B$84/'1-ANTES'!$B$8*'1-ANTES'!$B$8+'Resultado'!$B$85/'2-DURANTE'!$B$43*$B42+'Resultado'!$B$86/'2-DURANTE'!$B$45*$C42+'1-ANTES'!$B$22*IF('1-ANTES'!$B$20="Sim",$C42,1)+'Equipamentos'!$B$76*IF('1-ANTES'!$B$20="Sim",$C42,1)*2*'1-ANTES'!$B$19+'Resultado'!$B$89+'1-ANTES'!$B$33*('1-ANTES'!$` |
| G42 |  | FÓRMULA | `=(('Resultado'!$B$84/'1-ANTES'!$B$8*'1-ANTES'!$B$8+'Resultado'!$B$85/'2-DURANTE'!$B$43*$B42+'Resultado'!$B$86/'2-DURANTE'!$B$45*$C42+'1-ANTES'!$B$22*IF('1-ANTES'!$B$20="Sim",$C42,1)+'Equipamentos'!$B$76*IF('1-ANTES'!$B$20="Sim",$C42,1)*2*'1-ANTES'!$B$19+'Resultado'!$B$89+'1-ANTES'!$B$33*('1-ANTES'!$` |
| H42 |  | FÓRMULA | `=(('Resultado'!$B$84/'1-ANTES'!$B$8*'1-ANTES'!$B$8+'Resultado'!$B$85/'2-DURANTE'!$B$43*$B42+'Resultado'!$B$86/'2-DURANTE'!$B$45*$C42+'1-ANTES'!$B$22*IF('1-ANTES'!$B$20="Sim",$C42,1)+'Equipamentos'!$B$76*IF('1-ANTES'!$B$20="Sim",$C42,1)*2*'1-ANTES'!$B$19+'Resultado'!$B$89+'1-ANTES'!$B$33*('1-ANTES'!$` |
| I42 |  | FÓRMULA | `=(('Resultado'!$B$84/'1-ANTES'!$B$8*'1-ANTES'!$B$8+'Resultado'!$B$85/'2-DURANTE'!$B$43*$B42+'Resultado'!$B$86/'2-DURANTE'!$B$45*$C42+'1-ANTES'!$B$22*IF('1-ANTES'!$B$20="Sim",$C42,1)+'Equipamentos'!$B$76*IF('1-ANTES'!$B$20="Sim",$C42,1)*2*'1-ANTES'!$B$19+'Resultado'!$B$89+'1-ANTES'!$B$33*('1-ANTES'!$` |
| D46 | Área (ha)  ↓   Preço de mercado  → | ENTRADA | `50` |
| E46 | Área (ha)  ↓   Preço de mercado  → | ENTRADA | `65` |
| F46 | Área (ha)  ↓   Preço de mercado  → | ENTRADA | `80` |
| G46 | Área (ha)  ↓   Preço de mercado  → | ENTRADA | `95` |
| H46 | Área (ha)  ↓   Preço de mercado  → | ENTRADA | `110` |
| A47 |  | ENTRADA | `10` |
| B47 |  | FÓRMULA | `=IFERROR($A47*'2-DURANTE'!$B$40/(1-'2-DURANTE'!$B$6),0)` |
| C47 |  | FÓRMULA | `=MAX(1,ROUNDUP(B47/'2-DURANTE'!$B$5,0))` |
| D47 |  | FÓRMULA | `=IFERROR(IF('Parâmetros'!$B$16="Lucro",(1-'Parâmetros'!$B$18)*(1-'Parâmetros'!$B$55-(('Resultado'!$B$84/'1-ANTES'!$B$8*$A47+'Resultado'!$B$85/'2-DURANTE'!$B$43*$B47+'Resultado'!$B$86/'2-DURANTE'!$B$45*$C47+'1-ANTES'!$B$22*IF('1-ANTES'!$B$20="Sim",$C47,1)+'Equipamentos'!$B$76*IF('1-ANTES'!$B$20="Sim"` |
| E47 |  | FÓRMULA | `=IFERROR(IF('Parâmetros'!$B$16="Lucro",(1-'Parâmetros'!$B$18)*(1-'Parâmetros'!$B$55-(('Resultado'!$B$84/'1-ANTES'!$B$8*$A47+'Resultado'!$B$85/'2-DURANTE'!$B$43*$B47+'Resultado'!$B$86/'2-DURANTE'!$B$45*$C47+'1-ANTES'!$B$22*IF('1-ANTES'!$B$20="Sim",$C47,1)+'Equipamentos'!$B$76*IF('1-ANTES'!$B$20="Sim"` |
| F47 |  | FÓRMULA | `=IFERROR(IF('Parâmetros'!$B$16="Lucro",(1-'Parâmetros'!$B$18)*(1-'Parâmetros'!$B$55-(('Resultado'!$B$84/'1-ANTES'!$B$8*$A47+'Resultado'!$B$85/'2-DURANTE'!$B$43*$B47+'Resultado'!$B$86/'2-DURANTE'!$B$45*$C47+'1-ANTES'!$B$22*IF('1-ANTES'!$B$20="Sim",$C47,1)+'Equipamentos'!$B$76*IF('1-ANTES'!$B$20="Sim"` |
| G47 |  | FÓRMULA | `=IFERROR(IF('Parâmetros'!$B$16="Lucro",(1-'Parâmetros'!$B$18)*(1-'Parâmetros'!$B$55-(('Resultado'!$B$84/'1-ANTES'!$B$8*$A47+'Resultado'!$B$85/'2-DURANTE'!$B$43*$B47+'Resultado'!$B$86/'2-DURANTE'!$B$45*$C47+'1-ANTES'!$B$22*IF('1-ANTES'!$B$20="Sim",$C47,1)+'Equipamentos'!$B$76*IF('1-ANTES'!$B$20="Sim"` |
| H47 |  | FÓRMULA | `=IFERROR(IF('Parâmetros'!$B$16="Lucro",(1-'Parâmetros'!$B$18)*(1-'Parâmetros'!$B$55-(('Resultado'!$B$84/'1-ANTES'!$B$8*$A47+'Resultado'!$B$85/'2-DURANTE'!$B$43*$B47+'Resultado'!$B$86/'2-DURANTE'!$B$45*$C47+'1-ANTES'!$B$22*IF('1-ANTES'!$B$20="Sim",$C47,1)+'Equipamentos'!$B$76*IF('1-ANTES'!$B$20="Sim"` |
| A48 |  | ENTRADA | `25` |
| B48 |  | FÓRMULA | `=IFERROR($A48*'2-DURANTE'!$B$40/(1-'2-DURANTE'!$B$6),0)` |
| C48 |  | FÓRMULA | `=MAX(1,ROUNDUP(B48/'2-DURANTE'!$B$5,0))` |
| D48 |  | FÓRMULA | `=IFERROR(IF('Parâmetros'!$B$16="Lucro",(1-'Parâmetros'!$B$18)*(1-'Parâmetros'!$B$55-(('Resultado'!$B$84/'1-ANTES'!$B$8*$A48+'Resultado'!$B$85/'2-DURANTE'!$B$43*$B48+'Resultado'!$B$86/'2-DURANTE'!$B$45*$C48+'1-ANTES'!$B$22*IF('1-ANTES'!$B$20="Sim",$C48,1)+'Equipamentos'!$B$76*IF('1-ANTES'!$B$20="Sim"` |
| E48 |  | FÓRMULA | `=IFERROR(IF('Parâmetros'!$B$16="Lucro",(1-'Parâmetros'!$B$18)*(1-'Parâmetros'!$B$55-(('Resultado'!$B$84/'1-ANTES'!$B$8*$A48+'Resultado'!$B$85/'2-DURANTE'!$B$43*$B48+'Resultado'!$B$86/'2-DURANTE'!$B$45*$C48+'1-ANTES'!$B$22*IF('1-ANTES'!$B$20="Sim",$C48,1)+'Equipamentos'!$B$76*IF('1-ANTES'!$B$20="Sim"` |
| F48 |  | FÓRMULA | `=IFERROR(IF('Parâmetros'!$B$16="Lucro",(1-'Parâmetros'!$B$18)*(1-'Parâmetros'!$B$55-(('Resultado'!$B$84/'1-ANTES'!$B$8*$A48+'Resultado'!$B$85/'2-DURANTE'!$B$43*$B48+'Resultado'!$B$86/'2-DURANTE'!$B$45*$C48+'1-ANTES'!$B$22*IF('1-ANTES'!$B$20="Sim",$C48,1)+'Equipamentos'!$B$76*IF('1-ANTES'!$B$20="Sim"` |
| G48 |  | FÓRMULA | `=IFERROR(IF('Parâmetros'!$B$16="Lucro",(1-'Parâmetros'!$B$18)*(1-'Parâmetros'!$B$55-(('Resultado'!$B$84/'1-ANTES'!$B$8*$A48+'Resultado'!$B$85/'2-DURANTE'!$B$43*$B48+'Resultado'!$B$86/'2-DURANTE'!$B$45*$C48+'1-ANTES'!$B$22*IF('1-ANTES'!$B$20="Sim",$C48,1)+'Equipamentos'!$B$76*IF('1-ANTES'!$B$20="Sim"` |
| H48 |  | FÓRMULA | `=IFERROR(IF('Parâmetros'!$B$16="Lucro",(1-'Parâmetros'!$B$18)*(1-'Parâmetros'!$B$55-(('Resultado'!$B$84/'1-ANTES'!$B$8*$A48+'Resultado'!$B$85/'2-DURANTE'!$B$43*$B48+'Resultado'!$B$86/'2-DURANTE'!$B$45*$C48+'1-ANTES'!$B$22*IF('1-ANTES'!$B$20="Sim",$C48,1)+'Equipamentos'!$B$76*IF('1-ANTES'!$B$20="Sim"` |
| A49 |  | ENTRADA | `50` |
| B49 |  | FÓRMULA | `=IFERROR($A49*'2-DURANTE'!$B$40/(1-'2-DURANTE'!$B$6),0)` |
| C49 |  | FÓRMULA | `=MAX(1,ROUNDUP(B49/'2-DURANTE'!$B$5,0))` |
| D49 |  | FÓRMULA | `=IFERROR(IF('Parâmetros'!$B$16="Lucro",(1-'Parâmetros'!$B$18)*(1-'Parâmetros'!$B$55-(('Resultado'!$B$84/'1-ANTES'!$B$8*$A49+'Resultado'!$B$85/'2-DURANTE'!$B$43*$B49+'Resultado'!$B$86/'2-DURANTE'!$B$45*$C49+'1-ANTES'!$B$22*IF('1-ANTES'!$B$20="Sim",$C49,1)+'Equipamentos'!$B$76*IF('1-ANTES'!$B$20="Sim"` |
| E49 |  | FÓRMULA | `=IFERROR(IF('Parâmetros'!$B$16="Lucro",(1-'Parâmetros'!$B$18)*(1-'Parâmetros'!$B$55-(('Resultado'!$B$84/'1-ANTES'!$B$8*$A49+'Resultado'!$B$85/'2-DURANTE'!$B$43*$B49+'Resultado'!$B$86/'2-DURANTE'!$B$45*$C49+'1-ANTES'!$B$22*IF('1-ANTES'!$B$20="Sim",$C49,1)+'Equipamentos'!$B$76*IF('1-ANTES'!$B$20="Sim"` |
| F49 |  | FÓRMULA | `=IFERROR(IF('Parâmetros'!$B$16="Lucro",(1-'Parâmetros'!$B$18)*(1-'Parâmetros'!$B$55-(('Resultado'!$B$84/'1-ANTES'!$B$8*$A49+'Resultado'!$B$85/'2-DURANTE'!$B$43*$B49+'Resultado'!$B$86/'2-DURANTE'!$B$45*$C49+'1-ANTES'!$B$22*IF('1-ANTES'!$B$20="Sim",$C49,1)+'Equipamentos'!$B$76*IF('1-ANTES'!$B$20="Sim"` |
| G49 |  | FÓRMULA | `=IFERROR(IF('Parâmetros'!$B$16="Lucro",(1-'Parâmetros'!$B$18)*(1-'Parâmetros'!$B$55-(('Resultado'!$B$84/'1-ANTES'!$B$8*$A49+'Resultado'!$B$85/'2-DURANTE'!$B$43*$B49+'Resultado'!$B$86/'2-DURANTE'!$B$45*$C49+'1-ANTES'!$B$22*IF('1-ANTES'!$B$20="Sim",$C49,1)+'Equipamentos'!$B$76*IF('1-ANTES'!$B$20="Sim"` |
| H49 |  | FÓRMULA | `=IFERROR(IF('Parâmetros'!$B$16="Lucro",(1-'Parâmetros'!$B$18)*(1-'Parâmetros'!$B$55-(('Resultado'!$B$84/'1-ANTES'!$B$8*$A49+'Resultado'!$B$85/'2-DURANTE'!$B$43*$B49+'Resultado'!$B$86/'2-DURANTE'!$B$45*$C49+'1-ANTES'!$B$22*IF('1-ANTES'!$B$20="Sim",$C49,1)+'Equipamentos'!$B$76*IF('1-ANTES'!$B$20="Sim"` |
| A50 |  | ENTRADA | `100` |
| B50 |  | FÓRMULA | `=IFERROR($A50*'2-DURANTE'!$B$40/(1-'2-DURANTE'!$B$6),0)` |
| C50 |  | FÓRMULA | `=MAX(1,ROUNDUP(B50/'2-DURANTE'!$B$5,0))` |
| D50 |  | FÓRMULA | `=IFERROR(IF('Parâmetros'!$B$16="Lucro",(1-'Parâmetros'!$B$18)*(1-'Parâmetros'!$B$55-(('Resultado'!$B$84/'1-ANTES'!$B$8*$A50+'Resultado'!$B$85/'2-DURANTE'!$B$43*$B50+'Resultado'!$B$86/'2-DURANTE'!$B$45*$C50+'1-ANTES'!$B$22*IF('1-ANTES'!$B$20="Sim",$C50,1)+'Equipamentos'!$B$76*IF('1-ANTES'!$B$20="Sim"` |
| E50 |  | FÓRMULA | `=IFERROR(IF('Parâmetros'!$B$16="Lucro",(1-'Parâmetros'!$B$18)*(1-'Parâmetros'!$B$55-(('Resultado'!$B$84/'1-ANTES'!$B$8*$A50+'Resultado'!$B$85/'2-DURANTE'!$B$43*$B50+'Resultado'!$B$86/'2-DURANTE'!$B$45*$C50+'1-ANTES'!$B$22*IF('1-ANTES'!$B$20="Sim",$C50,1)+'Equipamentos'!$B$76*IF('1-ANTES'!$B$20="Sim"` |
| F50 |  | FÓRMULA | `=IFERROR(IF('Parâmetros'!$B$16="Lucro",(1-'Parâmetros'!$B$18)*(1-'Parâmetros'!$B$55-(('Resultado'!$B$84/'1-ANTES'!$B$8*$A50+'Resultado'!$B$85/'2-DURANTE'!$B$43*$B50+'Resultado'!$B$86/'2-DURANTE'!$B$45*$C50+'1-ANTES'!$B$22*IF('1-ANTES'!$B$20="Sim",$C50,1)+'Equipamentos'!$B$76*IF('1-ANTES'!$B$20="Sim"` |
| G50 |  | FÓRMULA | `=IFERROR(IF('Parâmetros'!$B$16="Lucro",(1-'Parâmetros'!$B$18)*(1-'Parâmetros'!$B$55-(('Resultado'!$B$84/'1-ANTES'!$B$8*$A50+'Resultado'!$B$85/'2-DURANTE'!$B$43*$B50+'Resultado'!$B$86/'2-DURANTE'!$B$45*$C50+'1-ANTES'!$B$22*IF('1-ANTES'!$B$20="Sim",$C50,1)+'Equipamentos'!$B$76*IF('1-ANTES'!$B$20="Sim"` |
| H50 |  | FÓRMULA | `=IFERROR(IF('Parâmetros'!$B$16="Lucro",(1-'Parâmetros'!$B$18)*(1-'Parâmetros'!$B$55-(('Resultado'!$B$84/'1-ANTES'!$B$8*$A50+'Resultado'!$B$85/'2-DURANTE'!$B$43*$B50+'Resultado'!$B$86/'2-DURANTE'!$B$45*$C50+'1-ANTES'!$B$22*IF('1-ANTES'!$B$20="Sim",$C50,1)+'Equipamentos'!$B$76*IF('1-ANTES'!$B$20="Sim"` |
| A51 |  | ENTRADA | `200` |
| B51 |  | FÓRMULA | `=IFERROR($A51*'2-DURANTE'!$B$40/(1-'2-DURANTE'!$B$6),0)` |
| C51 |  | FÓRMULA | `=MAX(1,ROUNDUP(B51/'2-DURANTE'!$B$5,0))` |
| D51 |  | FÓRMULA | `=IFERROR(IF('Parâmetros'!$B$16="Lucro",(1-'Parâmetros'!$B$18)*(1-'Parâmetros'!$B$55-(('Resultado'!$B$84/'1-ANTES'!$B$8*$A51+'Resultado'!$B$85/'2-DURANTE'!$B$43*$B51+'Resultado'!$B$86/'2-DURANTE'!$B$45*$C51+'1-ANTES'!$B$22*IF('1-ANTES'!$B$20="Sim",$C51,1)+'Equipamentos'!$B$76*IF('1-ANTES'!$B$20="Sim"` |
| E51 |  | FÓRMULA | `=IFERROR(IF('Parâmetros'!$B$16="Lucro",(1-'Parâmetros'!$B$18)*(1-'Parâmetros'!$B$55-(('Resultado'!$B$84/'1-ANTES'!$B$8*$A51+'Resultado'!$B$85/'2-DURANTE'!$B$43*$B51+'Resultado'!$B$86/'2-DURANTE'!$B$45*$C51+'1-ANTES'!$B$22*IF('1-ANTES'!$B$20="Sim",$C51,1)+'Equipamentos'!$B$76*IF('1-ANTES'!$B$20="Sim"` |
| F51 |  | FÓRMULA | `=IFERROR(IF('Parâmetros'!$B$16="Lucro",(1-'Parâmetros'!$B$18)*(1-'Parâmetros'!$B$55-(('Resultado'!$B$84/'1-ANTES'!$B$8*$A51+'Resultado'!$B$85/'2-DURANTE'!$B$43*$B51+'Resultado'!$B$86/'2-DURANTE'!$B$45*$C51+'1-ANTES'!$B$22*IF('1-ANTES'!$B$20="Sim",$C51,1)+'Equipamentos'!$B$76*IF('1-ANTES'!$B$20="Sim"` |
| G51 |  | FÓRMULA | `=IFERROR(IF('Parâmetros'!$B$16="Lucro",(1-'Parâmetros'!$B$18)*(1-'Parâmetros'!$B$55-(('Resultado'!$B$84/'1-ANTES'!$B$8*$A51+'Resultado'!$B$85/'2-DURANTE'!$B$43*$B51+'Resultado'!$B$86/'2-DURANTE'!$B$45*$C51+'1-ANTES'!$B$22*IF('1-ANTES'!$B$20="Sim",$C51,1)+'Equipamentos'!$B$76*IF('1-ANTES'!$B$20="Sim"` |
| H51 |  | FÓRMULA | `=IFERROR(IF('Parâmetros'!$B$16="Lucro",(1-'Parâmetros'!$B$18)*(1-'Parâmetros'!$B$55-(('Resultado'!$B$84/'1-ANTES'!$B$8*$A51+'Resultado'!$B$85/'2-DURANTE'!$B$43*$B51+'Resultado'!$B$86/'2-DURANTE'!$B$45*$C51+'1-ANTES'!$B$22*IF('1-ANTES'!$B$20="Sim",$C51,1)+'Equipamentos'!$B$76*IF('1-ANTES'!$B$20="Sim"` |
| A52 |  | ENTRADA | `500` |
| B52 |  | FÓRMULA | `=IFERROR($A52*'2-DURANTE'!$B$40/(1-'2-DURANTE'!$B$6),0)` |
| C52 |  | FÓRMULA | `=MAX(1,ROUNDUP(B52/'2-DURANTE'!$B$5,0))` |
| D52 |  | FÓRMULA | `=IFERROR(IF('Parâmetros'!$B$16="Lucro",(1-'Parâmetros'!$B$18)*(1-'Parâmetros'!$B$55-(('Resultado'!$B$84/'1-ANTES'!$B$8*$A52+'Resultado'!$B$85/'2-DURANTE'!$B$43*$B52+'Resultado'!$B$86/'2-DURANTE'!$B$45*$C52+'1-ANTES'!$B$22*IF('1-ANTES'!$B$20="Sim",$C52,1)+'Equipamentos'!$B$76*IF('1-ANTES'!$B$20="Sim"` |
| E52 |  | FÓRMULA | `=IFERROR(IF('Parâmetros'!$B$16="Lucro",(1-'Parâmetros'!$B$18)*(1-'Parâmetros'!$B$55-(('Resultado'!$B$84/'1-ANTES'!$B$8*$A52+'Resultado'!$B$85/'2-DURANTE'!$B$43*$B52+'Resultado'!$B$86/'2-DURANTE'!$B$45*$C52+'1-ANTES'!$B$22*IF('1-ANTES'!$B$20="Sim",$C52,1)+'Equipamentos'!$B$76*IF('1-ANTES'!$B$20="Sim"` |
| F52 |  | FÓRMULA | `=IFERROR(IF('Parâmetros'!$B$16="Lucro",(1-'Parâmetros'!$B$18)*(1-'Parâmetros'!$B$55-(('Resultado'!$B$84/'1-ANTES'!$B$8*$A52+'Resultado'!$B$85/'2-DURANTE'!$B$43*$B52+'Resultado'!$B$86/'2-DURANTE'!$B$45*$C52+'1-ANTES'!$B$22*IF('1-ANTES'!$B$20="Sim",$C52,1)+'Equipamentos'!$B$76*IF('1-ANTES'!$B$20="Sim"` |
| G52 |  | FÓRMULA | `=IFERROR(IF('Parâmetros'!$B$16="Lucro",(1-'Parâmetros'!$B$18)*(1-'Parâmetros'!$B$55-(('Resultado'!$B$84/'1-ANTES'!$B$8*$A52+'Resultado'!$B$85/'2-DURANTE'!$B$43*$B52+'Resultado'!$B$86/'2-DURANTE'!$B$45*$C52+'1-ANTES'!$B$22*IF('1-ANTES'!$B$20="Sim",$C52,1)+'Equipamentos'!$B$76*IF('1-ANTES'!$B$20="Sim"` |
| H52 |  | FÓRMULA | `=IFERROR(IF('Parâmetros'!$B$16="Lucro",(1-'Parâmetros'!$B$18)*(1-'Parâmetros'!$B$55-(('Resultado'!$B$84/'1-ANTES'!$B$8*$A52+'Resultado'!$B$85/'2-DURANTE'!$B$43*$B52+'Resultado'!$B$86/'2-DURANTE'!$B$45*$C52+'1-ANTES'!$B$22*IF('1-ANTES'!$B$20="Sim",$C52,1)+'Equipamentos'!$B$76*IF('1-ANTES'!$B$20="Sim"` |
| A53 |  | ENTRADA | `1000` |
| B53 |  | FÓRMULA | `=IFERROR($A53*'2-DURANTE'!$B$40/(1-'2-DURANTE'!$B$6),0)` |
| C53 |  | FÓRMULA | `=MAX(1,ROUNDUP(B53/'2-DURANTE'!$B$5,0))` |
| D53 |  | FÓRMULA | `=IFERROR(IF('Parâmetros'!$B$16="Lucro",(1-'Parâmetros'!$B$18)*(1-'Parâmetros'!$B$55-(('Resultado'!$B$84/'1-ANTES'!$B$8*$A53+'Resultado'!$B$85/'2-DURANTE'!$B$43*$B53+'Resultado'!$B$86/'2-DURANTE'!$B$45*$C53+'1-ANTES'!$B$22*IF('1-ANTES'!$B$20="Sim",$C53,1)+'Equipamentos'!$B$76*IF('1-ANTES'!$B$20="Sim"` |
| E53 |  | FÓRMULA | `=IFERROR(IF('Parâmetros'!$B$16="Lucro",(1-'Parâmetros'!$B$18)*(1-'Parâmetros'!$B$55-(('Resultado'!$B$84/'1-ANTES'!$B$8*$A53+'Resultado'!$B$85/'2-DURANTE'!$B$43*$B53+'Resultado'!$B$86/'2-DURANTE'!$B$45*$C53+'1-ANTES'!$B$22*IF('1-ANTES'!$B$20="Sim",$C53,1)+'Equipamentos'!$B$76*IF('1-ANTES'!$B$20="Sim"` |
| F53 |  | FÓRMULA | `=IFERROR(IF('Parâmetros'!$B$16="Lucro",(1-'Parâmetros'!$B$18)*(1-'Parâmetros'!$B$55-(('Resultado'!$B$84/'1-ANTES'!$B$8*$A53+'Resultado'!$B$85/'2-DURANTE'!$B$43*$B53+'Resultado'!$B$86/'2-DURANTE'!$B$45*$C53+'1-ANTES'!$B$22*IF('1-ANTES'!$B$20="Sim",$C53,1)+'Equipamentos'!$B$76*IF('1-ANTES'!$B$20="Sim"` |
| G53 |  | FÓRMULA | `=IFERROR(IF('Parâmetros'!$B$16="Lucro",(1-'Parâmetros'!$B$18)*(1-'Parâmetros'!$B$55-(('Resultado'!$B$84/'1-ANTES'!$B$8*$A53+'Resultado'!$B$85/'2-DURANTE'!$B$43*$B53+'Resultado'!$B$86/'2-DURANTE'!$B$45*$C53+'1-ANTES'!$B$22*IF('1-ANTES'!$B$20="Sim",$C53,1)+'Equipamentos'!$B$76*IF('1-ANTES'!$B$20="Sim"` |
| H53 |  | FÓRMULA | `=IFERROR(IF('Parâmetros'!$B$16="Lucro",(1-'Parâmetros'!$B$18)*(1-'Parâmetros'!$B$55-(('Resultado'!$B$84/'1-ANTES'!$B$8*$A53+'Resultado'!$B$85/'2-DURANTE'!$B$43*$B53+'Resultado'!$B$86/'2-DURANTE'!$B$45*$C53+'1-ANTES'!$B$22*IF('1-ANTES'!$B$20="Sim",$C53,1)+'Equipamentos'!$B$76*IF('1-ANTES'!$B$20="Sim"` |
| A54 |  | ENTRADA | `2000` |
| B54 |  | FÓRMULA | `=IFERROR($A54*'2-DURANTE'!$B$40/(1-'2-DURANTE'!$B$6),0)` |
| C54 |  | FÓRMULA | `=MAX(1,ROUNDUP(B54/'2-DURANTE'!$B$5,0))` |
| D54 |  | FÓRMULA | `=IFERROR(IF('Parâmetros'!$B$16="Lucro",(1-'Parâmetros'!$B$18)*(1-'Parâmetros'!$B$55-(('Resultado'!$B$84/'1-ANTES'!$B$8*$A54+'Resultado'!$B$85/'2-DURANTE'!$B$43*$B54+'Resultado'!$B$86/'2-DURANTE'!$B$45*$C54+'1-ANTES'!$B$22*IF('1-ANTES'!$B$20="Sim",$C54,1)+'Equipamentos'!$B$76*IF('1-ANTES'!$B$20="Sim"` |
| E54 |  | FÓRMULA | `=IFERROR(IF('Parâmetros'!$B$16="Lucro",(1-'Parâmetros'!$B$18)*(1-'Parâmetros'!$B$55-(('Resultado'!$B$84/'1-ANTES'!$B$8*$A54+'Resultado'!$B$85/'2-DURANTE'!$B$43*$B54+'Resultado'!$B$86/'2-DURANTE'!$B$45*$C54+'1-ANTES'!$B$22*IF('1-ANTES'!$B$20="Sim",$C54,1)+'Equipamentos'!$B$76*IF('1-ANTES'!$B$20="Sim"` |
| F54 |  | FÓRMULA | `=IFERROR(IF('Parâmetros'!$B$16="Lucro",(1-'Parâmetros'!$B$18)*(1-'Parâmetros'!$B$55-(('Resultado'!$B$84/'1-ANTES'!$B$8*$A54+'Resultado'!$B$85/'2-DURANTE'!$B$43*$B54+'Resultado'!$B$86/'2-DURANTE'!$B$45*$C54+'1-ANTES'!$B$22*IF('1-ANTES'!$B$20="Sim",$C54,1)+'Equipamentos'!$B$76*IF('1-ANTES'!$B$20="Sim"` |
| G54 |  | FÓRMULA | `=IFERROR(IF('Parâmetros'!$B$16="Lucro",(1-'Parâmetros'!$B$18)*(1-'Parâmetros'!$B$55-(('Resultado'!$B$84/'1-ANTES'!$B$8*$A54+'Resultado'!$B$85/'2-DURANTE'!$B$43*$B54+'Resultado'!$B$86/'2-DURANTE'!$B$45*$C54+'1-ANTES'!$B$22*IF('1-ANTES'!$B$20="Sim",$C54,1)+'Equipamentos'!$B$76*IF('1-ANTES'!$B$20="Sim"` |
| H54 |  | FÓRMULA | `=IFERROR(IF('Parâmetros'!$B$16="Lucro",(1-'Parâmetros'!$B$18)*(1-'Parâmetros'!$B$55-(('Resultado'!$B$84/'1-ANTES'!$B$8*$A54+'Resultado'!$B$85/'2-DURANTE'!$B$43*$B54+'Resultado'!$B$86/'2-DURANTE'!$B$45*$C54+'1-ANTES'!$B$22*IF('1-ANTES'!$B$20="Sim",$C54,1)+'Equipamentos'!$B$76*IF('1-ANTES'!$B$20="Sim"` |
| B56 | Margem desejada (referência para o destaque verde) | FÓRMULA | `='Parâmetros'!$B$54` |

## Diário de campo

| célula | rótulo | tipo | conteúdo |
|---|---|---|---|
| A6 |  | CONSTANTE | `1` |
| B6 |  | ENTRADA | |
| C6 |  | ENTRADA | `  [lista: Sim, Não]` |
| D6 |  | ENTRADA | `  [lista: Sim, Não]` |
| E6 |  | ENTRADA | |
| F6 |  | ENTRADA | |
| G6 |  | ENTRADA | |
| H6 |  | ENTRADA | |
| I6 |  | ENTRADA | |
| J6 |  | ENTRADA | |
| K6 |  | ENTRADA | |
| L6 |  | ENTRADA | |
| M6 |  | ENTRADA | |
| A7 |  | CONSTANTE | `2` |
| B7 |  | ENTRADA | |
| C7 |  | ENTRADA | `  [lista: Sim, Não]` |
| D7 |  | ENTRADA | `  [lista: Sim, Não]` |
| E7 |  | ENTRADA | |
| F7 |  | ENTRADA | |
| G7 |  | ENTRADA | |
| H7 |  | ENTRADA | |
| I7 |  | ENTRADA | |
| J7 |  | ENTRADA | |
| K7 |  | ENTRADA | |
| L7 |  | ENTRADA | |
| M7 |  | ENTRADA | |
| A8 |  | CONSTANTE | `3` |
| B8 |  | ENTRADA | |
| C8 |  | ENTRADA | `  [lista: Sim, Não]` |
| D8 |  | ENTRADA | `  [lista: Sim, Não]` |
| E8 |  | ENTRADA | |
| F8 |  | ENTRADA | |
| G8 |  | ENTRADA | |
| H8 |  | ENTRADA | |
| I8 |  | ENTRADA | |
| J8 |  | ENTRADA | |
| K8 |  | ENTRADA | |
| L8 |  | ENTRADA | |
| M8 |  | ENTRADA | |
| A9 |  | CONSTANTE | `4` |
| B9 |  | ENTRADA | |
| C9 |  | ENTRADA | `  [lista: Sim, Não]` |
| D9 |  | ENTRADA | `  [lista: Sim, Não]` |
| E9 |  | ENTRADA | |
| F9 |  | ENTRADA | |
| G9 |  | ENTRADA | |
| H9 |  | ENTRADA | |
| I9 |  | ENTRADA | |
| J9 |  | ENTRADA | |
| K9 |  | ENTRADA | |
| L9 |  | ENTRADA | |
| M9 |  | ENTRADA | |
| A10 |  | CONSTANTE | `5` |
| B10 |  | ENTRADA | |
| C10 |  | ENTRADA | `  [lista: Sim, Não]` |
| D10 |  | ENTRADA | `  [lista: Sim, Não]` |
| E10 |  | ENTRADA | |
| F10 |  | ENTRADA | |
| G10 |  | ENTRADA | |
| H10 |  | ENTRADA | |
| I10 |  | ENTRADA | |
| J10 |  | ENTRADA | |
| K10 |  | ENTRADA | |
| L10 |  | ENTRADA | |
| M10 |  | ENTRADA | |
| A11 |  | CONSTANTE | `6` |
| B11 |  | ENTRADA | |
| C11 |  | ENTRADA | `  [lista: Sim, Não]` |
| D11 |  | ENTRADA | `  [lista: Sim, Não]` |
| E11 |  | ENTRADA | |
| F11 |  | ENTRADA | |
| G11 |  | ENTRADA | |
| H11 |  | ENTRADA | |
| I11 |  | ENTRADA | |
| J11 |  | ENTRADA | |
| K11 |  | ENTRADA | |
| L11 |  | ENTRADA | |
| M11 |  | ENTRADA | |
| A12 |  | CONSTANTE | `7` |
| B12 |  | ENTRADA | |
| C12 |  | ENTRADA | `  [lista: Sim, Não]` |
| D12 |  | ENTRADA | `  [lista: Sim, Não]` |
| E12 |  | ENTRADA | |
| F12 |  | ENTRADA | |
| G12 |  | ENTRADA | |
| H12 |  | ENTRADA | |
| I12 |  | ENTRADA | |
| J12 |  | ENTRADA | |
| K12 |  | ENTRADA | |
| L12 |  | ENTRADA | |
| M12 |  | ENTRADA | |
| A13 |  | CONSTANTE | `8` |
| B13 |  | ENTRADA | |
| C13 |  | ENTRADA | `  [lista: Sim, Não]` |
| D13 |  | ENTRADA | `  [lista: Sim, Não]` |
| E13 |  | ENTRADA | |
| F13 |  | ENTRADA | |
| G13 |  | ENTRADA | |
| H13 |  | ENTRADA | |
| I13 |  | ENTRADA | |
| J13 |  | ENTRADA | |
| K13 |  | ENTRADA | |
| L13 |  | ENTRADA | |
| M13 |  | ENTRADA | |
| A14 |  | CONSTANTE | `9` |
| B14 |  | ENTRADA | |
| C14 |  | ENTRADA | `  [lista: Sim, Não]` |
| D14 |  | ENTRADA | `  [lista: Sim, Não]` |
| E14 |  | ENTRADA | |
| F14 |  | ENTRADA | |
| G14 |  | ENTRADA | |
| H14 |  | ENTRADA | |
| I14 |  | ENTRADA | |
| J14 |  | ENTRADA | |
| K14 |  | ENTRADA | |
| L14 |  | ENTRADA | |
| M14 |  | ENTRADA | |
| A15 |  | CONSTANTE | `10` |
| B15 |  | ENTRADA | |
| C15 |  | ENTRADA | `  [lista: Sim, Não]` |
| D15 |  | ENTRADA | `  [lista: Sim, Não]` |
| E15 |  | ENTRADA | |
| F15 |  | ENTRADA | |
| G15 |  | ENTRADA | |
| H15 |  | ENTRADA | |
| I15 |  | ENTRADA | |
| J15 |  | ENTRADA | |
| K15 |  | ENTRADA | |
| L15 |  | ENTRADA | |
| M15 |  | ENTRADA | |
| A16 |  | CONSTANTE | `11` |
| B16 |  | ENTRADA | |
| C16 |  | ENTRADA | `  [lista: Sim, Não]` |
| D16 |  | ENTRADA | `  [lista: Sim, Não]` |
| E16 |  | ENTRADA | |
| F16 |  | ENTRADA | |
| G16 |  | ENTRADA | |
| H16 |  | ENTRADA | |
| I16 |  | ENTRADA | |
| J16 |  | ENTRADA | |
| K16 |  | ENTRADA | |
| L16 |  | ENTRADA | |
| M16 |  | ENTRADA | |
| A17 |  | CONSTANTE | `12` |
| B17 |  | ENTRADA | |
| C17 |  | ENTRADA | `  [lista: Sim, Não]` |
| D17 |  | ENTRADA | `  [lista: Sim, Não]` |
| E17 |  | ENTRADA | |
| F17 |  | ENTRADA | |
| G17 |  | ENTRADA | |
| H17 |  | ENTRADA | |
| I17 |  | ENTRADA | |
| J17 |  | ENTRADA | |
| K17 |  | ENTRADA | |
| L17 |  | ENTRADA | |
| M17 |  | ENTRADA | |
| A18 |  | CONSTANTE | `13` |
| B18 |  | ENTRADA | |
| C18 |  | ENTRADA | `  [lista: Sim, Não]` |
| D18 |  | ENTRADA | `  [lista: Sim, Não]` |
| E18 |  | ENTRADA | |
| F18 |  | ENTRADA | |
| G18 |  | ENTRADA | |
| H18 |  | ENTRADA | |
| I18 |  | ENTRADA | |
| J18 |  | ENTRADA | |
| K18 |  | ENTRADA | |
| L18 |  | ENTRADA | |
| M18 |  | ENTRADA | |
| A19 |  | CONSTANTE | `14` |
| B19 |  | ENTRADA | |
| C19 |  | ENTRADA | `  [lista: Sim, Não]` |
| D19 |  | ENTRADA | `  [lista: Sim, Não]` |
| E19 |  | ENTRADA | |
| F19 |  | ENTRADA | |
| G19 |  | ENTRADA | |
| H19 |  | ENTRADA | |
| I19 |  | ENTRADA | |
| J19 |  | ENTRADA | |
| K19 |  | ENTRADA | |
| L19 |  | ENTRADA | |
| M19 |  | ENTRADA | |
| A20 |  | CONSTANTE | `15` |
| B20 |  | ENTRADA | |
| C20 |  | ENTRADA | `  [lista: Sim, Não]` |
| D20 |  | ENTRADA | `  [lista: Sim, Não]` |
| E20 |  | ENTRADA | |
| F20 |  | ENTRADA | |
| G20 |  | ENTRADA | |
| H20 |  | ENTRADA | |
| I20 |  | ENTRADA | |
| J20 |  | ENTRADA | |
| K20 |  | ENTRADA | |
| L20 |  | ENTRADA | |
| M20 |  | ENTRADA | |
| A21 |  | CONSTANTE | `16` |
| B21 |  | ENTRADA | |
| C21 |  | ENTRADA | `  [lista: Sim, Não]` |
| D21 |  | ENTRADA | `  [lista: Sim, Não]` |
| E21 |  | ENTRADA | |
| F21 |  | ENTRADA | |
| G21 |  | ENTRADA | |
| H21 |  | ENTRADA | |
| I21 |  | ENTRADA | |
| J21 |  | ENTRADA | |
| K21 |  | ENTRADA | |
| L21 |  | ENTRADA | |
| M21 |  | ENTRADA | |
| A22 |  | CONSTANTE | `17` |
| B22 |  | ENTRADA | |
| C22 |  | ENTRADA | `  [lista: Sim, Não]` |
| D22 |  | ENTRADA | `  [lista: Sim, Não]` |
| E22 |  | ENTRADA | |
| F22 |  | ENTRADA | |
| G22 |  | ENTRADA | |
| H22 |  | ENTRADA | |
| I22 |  | ENTRADA | |
| J22 |  | ENTRADA | |
| K22 |  | ENTRADA | |
| L22 |  | ENTRADA | |
| M22 |  | ENTRADA | |
| A23 |  | CONSTANTE | `18` |
| B23 |  | ENTRADA | |
| C23 |  | ENTRADA | `  [lista: Sim, Não]` |
| D23 |  | ENTRADA | `  [lista: Sim, Não]` |
| E23 |  | ENTRADA | |
| F23 |  | ENTRADA | |
| G23 |  | ENTRADA | |
| H23 |  | ENTRADA | |
| I23 |  | ENTRADA | |
| J23 |  | ENTRADA | |
| K23 |  | ENTRADA | |
| L23 |  | ENTRADA | |
| M23 |  | ENTRADA | |
| A24 |  | CONSTANTE | `19` |
| B24 |  | ENTRADA | |
| C24 |  | ENTRADA | `  [lista: Sim, Não]` |
| D24 |  | ENTRADA | `  [lista: Sim, Não]` |
| E24 |  | ENTRADA | |
| F24 |  | ENTRADA | |
| G24 |  | ENTRADA | |
| H24 |  | ENTRADA | |
| I24 |  | ENTRADA | |
| J24 |  | ENTRADA | |
| K24 |  | ENTRADA | |
| L24 |  | ENTRADA | |
| M24 |  | ENTRADA | |
| A25 |  | CONSTANTE | `20` |
| B25 |  | ENTRADA | |
| C25 |  | ENTRADA | `  [lista: Sim, Não]` |
| D25 |  | ENTRADA | `  [lista: Sim, Não]` |
| E25 |  | ENTRADA | |
| F25 |  | ENTRADA | |
| G25 |  | ENTRADA | |
| H25 |  | ENTRADA | |
| I25 |  | ENTRADA | |
| J25 |  | ENTRADA | |
| K25 |  | ENTRADA | |
| L25 |  | ENTRADA | |
| M25 |  | ENTRADA | |
| C26 | TOTAL | FÓRMULA | `=COUNTIF(C6:C25,"Sim")` |
| D26 | TOTAL | FÓRMULA | `=COUNTIF(D6:D25,"Sim")` |
| E26 | TOTAL | FÓRMULA | `=SUM(E6:E25)` |
| F26 | TOTAL | FÓRMULA | `=SUM(F6:F25)` |
| G26 | TOTAL | FÓRMULA | `=SUM(G6:G25)` |
| H26 | TOTAL | FÓRMULA | `=SUM(H6:H25)` |
| I26 | TOTAL | FÓRMULA | `=SUM(I6:I25)` |
| J26 | TOTAL | FÓRMULA | `=SUM(J6:J25)` |
| K26 | TOTAL | FÓRMULA | `=SUM(K6:K25)` |
| L26 | TOTAL | FÓRMULA | `=SUM(L6:L25)` |

## Dados do app

| célula | rótulo | tipo | conteúdo |
|---|---|---|---|
| A6 |  | CONSTANTE | `1` |
| B6 |  | ENTRADA | |
| C6 |  | ENTRADA | |
| D6 |  | ENTRADA | |
| E6 |  | ENTRADA | |
| F6 |  | ENTRADA | |
| G6 |  | ENTRADA | |
| H6 |  | FÓRMULA | `=IF(AND(N(F6)>0,N(G6)>0),F6*G6,"")` |
| I6 |  | FÓRMULA | `=IF(AND(N(E6)>0,N(G6)>0),E6*G6,"")` |
| J6 |  | ENTRADA | |
| K6 |  | ENTRADA | |
| L6 |  | ENTRADA | |
| M6 |  | ENTRADA | |
| N6 |  | ENTRADA | |
| O6 |  | ENTRADA | |
| P6 |  | ENTRADA | |
| Q6 |  | ENTRADA | |
| R6 |  | ENTRADA | |
| A7 |  | CONSTANTE | `2` |
| B7 |  | ENTRADA | |
| C7 |  | ENTRADA | |
| D7 |  | ENTRADA | |
| E7 |  | ENTRADA | |
| F7 |  | ENTRADA | |
| G7 |  | ENTRADA | |
| H7 |  | FÓRMULA | `=IF(AND(N(F7)>0,N(G7)>0),F7*G7,"")` |
| I7 |  | FÓRMULA | `=IF(AND(N(E7)>0,N(G7)>0),E7*G7,"")` |
| J7 |  | ENTRADA | |
| K7 |  | ENTRADA | |
| L7 |  | ENTRADA | |
| M7 |  | ENTRADA | |
| N7 |  | ENTRADA | |
| O7 |  | ENTRADA | |
| P7 |  | ENTRADA | |
| Q7 |  | ENTRADA | |
| R7 |  | ENTRADA | |
| A8 |  | CONSTANTE | `3` |
| B8 |  | ENTRADA | |
| C8 |  | ENTRADA | |
| D8 |  | ENTRADA | |
| E8 |  | ENTRADA | |
| F8 |  | ENTRADA | |
| G8 |  | ENTRADA | |
| H8 |  | FÓRMULA | `=IF(AND(N(F8)>0,N(G8)>0),F8*G8,"")` |
| I8 |  | FÓRMULA | `=IF(AND(N(E8)>0,N(G8)>0),E8*G8,"")` |
| J8 |  | ENTRADA | |
| K8 |  | ENTRADA | |
| L8 |  | ENTRADA | |
| M8 |  | ENTRADA | |
| N8 |  | ENTRADA | |
| O8 |  | ENTRADA | |
| P8 |  | ENTRADA | |
| Q8 |  | ENTRADA | |
| R8 |  | ENTRADA | |
| A9 |  | CONSTANTE | `4` |
| B9 |  | ENTRADA | |
| C9 |  | ENTRADA | |
| D9 |  | ENTRADA | |
| E9 |  | ENTRADA | |
| F9 |  | ENTRADA | |
| G9 |  | ENTRADA | |
| H9 |  | FÓRMULA | `=IF(AND(N(F9)>0,N(G9)>0),F9*G9,"")` |
| I9 |  | FÓRMULA | `=IF(AND(N(E9)>0,N(G9)>0),E9*G9,"")` |
| J9 |  | ENTRADA | |
| K9 |  | ENTRADA | |
| L9 |  | ENTRADA | |
| M9 |  | ENTRADA | |
| N9 |  | ENTRADA | |
| O9 |  | ENTRADA | |
| P9 |  | ENTRADA | |
| Q9 |  | ENTRADA | |
| R9 |  | ENTRADA | |
| A10 |  | CONSTANTE | `5` |
| B10 |  | ENTRADA | |
| C10 |  | ENTRADA | |
| D10 |  | ENTRADA | |
| E10 |  | ENTRADA | |
| F10 |  | ENTRADA | |
| G10 |  | ENTRADA | |
| H10 |  | FÓRMULA | `=IF(AND(N(F10)>0,N(G10)>0),F10*G10,"")` |
| I10 |  | FÓRMULA | `=IF(AND(N(E10)>0,N(G10)>0),E10*G10,"")` |
| J10 |  | ENTRADA | |
| K10 |  | ENTRADA | |
| L10 |  | ENTRADA | |
| M10 |  | ENTRADA | |
| N10 |  | ENTRADA | |
| O10 |  | ENTRADA | |
| P10 |  | ENTRADA | |
| Q10 |  | ENTRADA | |
| R10 |  | ENTRADA | |
| A11 |  | CONSTANTE | `6` |
| B11 |  | ENTRADA | |
| C11 |  | ENTRADA | |
| D11 |  | ENTRADA | |
| E11 |  | ENTRADA | |
| F11 |  | ENTRADA | |
| G11 |  | ENTRADA | |
| H11 |  | FÓRMULA | `=IF(AND(N(F11)>0,N(G11)>0),F11*G11,"")` |
| I11 |  | FÓRMULA | `=IF(AND(N(E11)>0,N(G11)>0),E11*G11,"")` |
| J11 |  | ENTRADA | |
| K11 |  | ENTRADA | |
| L11 |  | ENTRADA | |
| M11 |  | ENTRADA | |
| N11 |  | ENTRADA | |
| O11 |  | ENTRADA | |
| P11 |  | ENTRADA | |
| Q11 |  | ENTRADA | |
| R11 |  | ENTRADA | |
| A12 |  | CONSTANTE | `7` |
| B12 |  | ENTRADA | |
| C12 |  | ENTRADA | |
| D12 |  | ENTRADA | |
| E12 |  | ENTRADA | |
| F12 |  | ENTRADA | |
| G12 |  | ENTRADA | |
| H12 |  | FÓRMULA | `=IF(AND(N(F12)>0,N(G12)>0),F12*G12,"")` |
| I12 |  | FÓRMULA | `=IF(AND(N(E12)>0,N(G12)>0),E12*G12,"")` |
| J12 |  | ENTRADA | |
| K12 |  | ENTRADA | |
| L12 |  | ENTRADA | |
| M12 |  | ENTRADA | |
| N12 |  | ENTRADA | |
| O12 |  | ENTRADA | |
| P12 |  | ENTRADA | |
| Q12 |  | ENTRADA | |
| R12 |  | ENTRADA | |
| A13 |  | CONSTANTE | `8` |
| B13 |  | ENTRADA | |
| C13 |  | ENTRADA | |
| D13 |  | ENTRADA | |
| E13 |  | ENTRADA | |
| F13 |  | ENTRADA | |
| G13 |  | ENTRADA | |
| H13 |  | FÓRMULA | `=IF(AND(N(F13)>0,N(G13)>0),F13*G13,"")` |
| I13 |  | FÓRMULA | `=IF(AND(N(E13)>0,N(G13)>0),E13*G13,"")` |
| J13 |  | ENTRADA | |
| K13 |  | ENTRADA | |
| L13 |  | ENTRADA | |
| M13 |  | ENTRADA | |
| N13 |  | ENTRADA | |
| O13 |  | ENTRADA | |
| P13 |  | ENTRADA | |
| Q13 |  | ENTRADA | |
| R13 |  | ENTRADA | |
| A14 |  | CONSTANTE | `9` |
| B14 |  | ENTRADA | |
| C14 |  | ENTRADA | |
| D14 |  | ENTRADA | |
| E14 |  | ENTRADA | |
| F14 |  | ENTRADA | |
| G14 |  | ENTRADA | |
| H14 |  | FÓRMULA | `=IF(AND(N(F14)>0,N(G14)>0),F14*G14,"")` |
| I14 |  | FÓRMULA | `=IF(AND(N(E14)>0,N(G14)>0),E14*G14,"")` |
| J14 |  | ENTRADA | |
| K14 |  | ENTRADA | |
| L14 |  | ENTRADA | |
| M14 |  | ENTRADA | |
| N14 |  | ENTRADA | |
| O14 |  | ENTRADA | |
| P14 |  | ENTRADA | |
| Q14 |  | ENTRADA | |
| R14 |  | ENTRADA | |
| A15 |  | CONSTANTE | `10` |
| B15 |  | ENTRADA | |
| C15 |  | ENTRADA | |
| D15 |  | ENTRADA | |
| E15 |  | ENTRADA | |
| F15 |  | ENTRADA | |
| G15 |  | ENTRADA | |
| H15 |  | FÓRMULA | `=IF(AND(N(F15)>0,N(G15)>0),F15*G15,"")` |
| I15 |  | FÓRMULA | `=IF(AND(N(E15)>0,N(G15)>0),E15*G15,"")` |
| J15 |  | ENTRADA | |
| K15 |  | ENTRADA | |
| L15 |  | ENTRADA | |
| M15 |  | ENTRADA | |
| N15 |  | ENTRADA | |
| O15 |  | ENTRADA | |
| P15 |  | ENTRADA | |
| Q15 |  | ENTRADA | |
| R15 |  | ENTRADA | |
| A16 |  | CONSTANTE | `11` |
| B16 |  | ENTRADA | |
| C16 |  | ENTRADA | |
| D16 |  | ENTRADA | |
| E16 |  | ENTRADA | |
| F16 |  | ENTRADA | |
| G16 |  | ENTRADA | |
| H16 |  | FÓRMULA | `=IF(AND(N(F16)>0,N(G16)>0),F16*G16,"")` |
| I16 |  | FÓRMULA | `=IF(AND(N(E16)>0,N(G16)>0),E16*G16,"")` |
| J16 |  | ENTRADA | |
| K16 |  | ENTRADA | |
| L16 |  | ENTRADA | |
| M16 |  | ENTRADA | |
| N16 |  | ENTRADA | |
| O16 |  | ENTRADA | |
| P16 |  | ENTRADA | |
| Q16 |  | ENTRADA | |
| R16 |  | ENTRADA | |
| A17 |  | CONSTANTE | `12` |
| B17 |  | ENTRADA | |
| C17 |  | ENTRADA | |
| D17 |  | ENTRADA | |
| E17 |  | ENTRADA | |
| F17 |  | ENTRADA | |
| G17 |  | ENTRADA | |
| H17 |  | FÓRMULA | `=IF(AND(N(F17)>0,N(G17)>0),F17*G17,"")` |
| I17 |  | FÓRMULA | `=IF(AND(N(E17)>0,N(G17)>0),E17*G17,"")` |
| J17 |  | ENTRADA | |
| K17 |  | ENTRADA | |
| L17 |  | ENTRADA | |
| M17 |  | ENTRADA | |
| N17 |  | ENTRADA | |
| O17 |  | ENTRADA | |
| P17 |  | ENTRADA | |
| Q17 |  | ENTRADA | |
| R17 |  | ENTRADA | |
| A18 |  | CONSTANTE | `13` |
| B18 |  | ENTRADA | |
| C18 |  | ENTRADA | |
| D18 |  | ENTRADA | |
| E18 |  | ENTRADA | |
| F18 |  | ENTRADA | |
| G18 |  | ENTRADA | |
| H18 |  | FÓRMULA | `=IF(AND(N(F18)>0,N(G18)>0),F18*G18,"")` |
| I18 |  | FÓRMULA | `=IF(AND(N(E18)>0,N(G18)>0),E18*G18,"")` |
| J18 |  | ENTRADA | |
| K18 |  | ENTRADA | |
| L18 |  | ENTRADA | |
| M18 |  | ENTRADA | |
| N18 |  | ENTRADA | |
| O18 |  | ENTRADA | |
| P18 |  | ENTRADA | |
| Q18 |  | ENTRADA | |
| R18 |  | ENTRADA | |
| A19 |  | CONSTANTE | `14` |
| B19 |  | ENTRADA | |
| C19 |  | ENTRADA | |
| D19 |  | ENTRADA | |
| E19 |  | ENTRADA | |
| F19 |  | ENTRADA | |
| G19 |  | ENTRADA | |
| H19 |  | FÓRMULA | `=IF(AND(N(F19)>0,N(G19)>0),F19*G19,"")` |
| I19 |  | FÓRMULA | `=IF(AND(N(E19)>0,N(G19)>0),E19*G19,"")` |
| J19 |  | ENTRADA | |
| K19 |  | ENTRADA | |
| L19 |  | ENTRADA | |
| M19 |  | ENTRADA | |
| N19 |  | ENTRADA | |
| O19 |  | ENTRADA | |
| P19 |  | ENTRADA | |
| Q19 |  | ENTRADA | |
| R19 |  | ENTRADA | |
| A20 |  | CONSTANTE | `15` |
| B20 |  | ENTRADA | |
| C20 |  | ENTRADA | |
| D20 |  | ENTRADA | |
| E20 |  | ENTRADA | |
| F20 |  | ENTRADA | |
| G20 |  | ENTRADA | |
| H20 |  | FÓRMULA | `=IF(AND(N(F20)>0,N(G20)>0),F20*G20,"")` |
| I20 |  | FÓRMULA | `=IF(AND(N(E20)>0,N(G20)>0),E20*G20,"")` |
| J20 |  | ENTRADA | |
| K20 |  | ENTRADA | |
| L20 |  | ENTRADA | |
| M20 |  | ENTRADA | |
| N20 |  | ENTRADA | |
| O20 |  | ENTRADA | |
| P20 |  | ENTRADA | |
| Q20 |  | ENTRADA | |
| R20 |  | ENTRADA | |
| F21 | TOTAL / MÉDIA | FÓRMULA | `=IFERROR(H21/SUMPRODUCT((H6:H20<>"")*G6:G20),"")` |
| G21 | TOTAL / MÉDIA | FÓRMULA | `=SUM(G6:G20)` |
| H21 | TOTAL / MÉDIA | FÓRMULA | `=SUM(H6:H20)` |
| J21 | TOTAL / MÉDIA | FÓRMULA | `=SUM(J6:J20)` |
| K21 | TOTAL / MÉDIA | FÓRMULA | `=SUM(K6:K20)` |
| L21 | TOTAL / MÉDIA | FÓRMULA | `=IFERROR(AVERAGE(L6:L20),"")` |
| M21 | TOTAL / MÉDIA | FÓRMULA | `=IFERROR(AVERAGE(M6:M20),"")` |
| N21 | TOTAL / MÉDIA | FÓRMULA | `=IFERROR(AVERAGE(N6:N20),"")` |
| O21 | TOTAL / MÉDIA | FÓRMULA | `=IFERROR(AVERAGE(O6:O20),"")` |
| P21 | TOTAL / MÉDIA | FÓRMULA | `=IFERROR(AVERAGE(P6:P20),"")` |
| Q21 | TOTAL / MÉDIA | FÓRMULA | `=IF(COUNT(Q6:Q20)>0,MAX(Q6:Q20),"")` |
| G24 | Hectares somados nesta aba | FÓRMULA | `=G21` |
| G25 | Hectares no Diário de campo | FÓRMULA | `='Diário de campo'!$E$26` |
| G26 | Diferença | FÓRMULA | `=G24-G25` |
| A27 |  | FÓRMULA | `=IF(OR(G24=0,G25=0),"Preencha esta aba e o Diário de campo para comparar os hectares.",IF(ABS(G26)>0.5,"ALERTA: os hectares do app e do diário não batem – confira antes de fechar o relatório","OK: hectares do app e do diário conferem"))` |

## Imprevistos

| célula | rótulo | tipo | conteúdo |
|---|---|---|---|
| C6 |  | FÓRMULA | `=SUMIF($C$17:$C$76,B6,$D$17:$D$76)` |
| C7 |  | FÓRMULA | `=SUMIF($C$17:$C$76,B7,$D$17:$D$76)` |
| C8 |  | FÓRMULA | `=SUMIF($C$17:$C$76,B8,$D$17:$D$76)` |
| C9 |  | FÓRMULA | `=SUMIF($C$17:$C$76,B9,$D$17:$D$76)` |
| C10 |  | FÓRMULA | `=SUMIF($C$17:$C$76,B10,$D$17:$D$76)` |
| C11 |  | FÓRMULA | `=SUMIF($C$17:$C$76,B11,$D$17:$D$76)` |
| C12 |  | FÓRMULA | `=SUMIF($C$17:$C$76,B12,$D$17:$D$76)` |
| C13 |  | FÓRMULA | `=SUM(D17:D76)` |
| A17 | __/__ | ENTRADA | `__/__` |
| B17 | __/__ | ENTRADA | `Exemplo: conserto de hélice quebrada` |
| C17 | __/__ | ENTRADA | `Conserto e peças  [lista: Água e alimentação, Combustível (extra), Conserto e peças, Materiais, Diárias extras e pessoal, Pedágio / frete / hospedagem, Outros]` |
| D17 | __/__ | ENTRADA | `0` |
| E17 | __/__ | ENTRADA | `Durante  [lista: Antes, Durante, Após]` |
| F17 | __/__ | ENTRADA | `Apague e lance os seus` |
| A18 | __/__ | ENTRADA | `__/__` |
| B18 | __/__ | ENTRADA | `Exemplo: água e comida a mais por 1 dia extra` |
| C18 | __/__ | ENTRADA | `Água e alimentação  [lista: Água e alimentação, Combustível (extra), Conserto e peças, Materiais, Diárias extras e pessoal, Pedágio / frete / hospedagem, Outros]` |
| D18 | __/__ | ENTRADA | `0` |
| E18 | __/__ | ENTRADA | `Durante  [lista: Antes, Durante, Após]` |
| F18 | __/__ | ENTRADA | |
| A19 |  | ENTRADA | |
| B19 |  | ENTRADA | |
| C19 |  | ENTRADA | `  [lista: Água e alimentação, Combustível (extra), Conserto e peças, Materiais, Diárias extras e pessoal, Pedágio / frete / hospedagem, Outros]` |
| D19 |  | ENTRADA | |
| E19 |  | ENTRADA | `  [lista: Antes, Durante, Após]` |
| F19 |  | ENTRADA | |
| A20 |  | ENTRADA | |
| B20 |  | ENTRADA | |
| C20 |  | ENTRADA | `  [lista: Água e alimentação, Combustível (extra), Conserto e peças, Materiais, Diárias extras e pessoal, Pedágio / frete / hospedagem, Outros]` |
| D20 |  | ENTRADA | |
| E20 |  | ENTRADA | `  [lista: Antes, Durante, Após]` |
| F20 |  | ENTRADA | |
| A21 |  | ENTRADA | |
| B21 |  | ENTRADA | |
| C21 |  | ENTRADA | `  [lista: Água e alimentação, Combustível (extra), Conserto e peças, Materiais, Diárias extras e pessoal, Pedágio / frete / hospedagem, Outros]` |
| D21 |  | ENTRADA | |
| E21 |  | ENTRADA | `  [lista: Antes, Durante, Após]` |
| F21 |  | ENTRADA | |
| A22 |  | ENTRADA | |
| B22 |  | ENTRADA | |
| C22 |  | ENTRADA | `  [lista: Água e alimentação, Combustível (extra), Conserto e peças, Materiais, Diárias extras e pessoal, Pedágio / frete / hospedagem, Outros]` |
| D22 |  | ENTRADA | |
| E22 |  | ENTRADA | `  [lista: Antes, Durante, Após]` |
| F22 |  | ENTRADA | |
| A23 |  | ENTRADA | |
| B23 |  | ENTRADA | |
| C23 |  | ENTRADA | `  [lista: Água e alimentação, Combustível (extra), Conserto e peças, Materiais, Diárias extras e pessoal, Pedágio / frete / hospedagem, Outros]` |
| D23 |  | ENTRADA | |
| E23 |  | ENTRADA | `  [lista: Antes, Durante, Após]` |
| F23 |  | ENTRADA | |
| A24 |  | ENTRADA | |
| B24 |  | ENTRADA | |
| C24 |  | ENTRADA | `  [lista: Água e alimentação, Combustível (extra), Conserto e peças, Materiais, Diárias extras e pessoal, Pedágio / frete / hospedagem, Outros]` |
| D24 |  | ENTRADA | |
| E24 |  | ENTRADA | `  [lista: Antes, Durante, Após]` |
| F24 |  | ENTRADA | |
| A25 |  | ENTRADA | |
| B25 |  | ENTRADA | |
| C25 |  | ENTRADA | `  [lista: Água e alimentação, Combustível (extra), Conserto e peças, Materiais, Diárias extras e pessoal, Pedágio / frete / hospedagem, Outros]` |
| D25 |  | ENTRADA | |
| E25 |  | ENTRADA | `  [lista: Antes, Durante, Após]` |
| F25 |  | ENTRADA | |
| A26 |  | ENTRADA | |
| B26 |  | ENTRADA | |
| C26 |  | ENTRADA | `  [lista: Água e alimentação, Combustível (extra), Conserto e peças, Materiais, Diárias extras e pessoal, Pedágio / frete / hospedagem, Outros]` |
| D26 |  | ENTRADA | |
| E26 |  | ENTRADA | `  [lista: Antes, Durante, Após]` |
| F26 |  | ENTRADA | |
| A27 |  | ENTRADA | |
| B27 |  | ENTRADA | |
| C27 |  | ENTRADA | `  [lista: Água e alimentação, Combustível (extra), Conserto e peças, Materiais, Diárias extras e pessoal, Pedágio / frete / hospedagem, Outros]` |
| D27 |  | ENTRADA | |
| E27 |  | ENTRADA | `  [lista: Antes, Durante, Após]` |
| F27 |  | ENTRADA | |
| A28 |  | ENTRADA | |
| B28 |  | ENTRADA | |
| C28 |  | ENTRADA | `  [lista: Água e alimentação, Combustível (extra), Conserto e peças, Materiais, Diárias extras e pessoal, Pedágio / frete / hospedagem, Outros]` |
| D28 |  | ENTRADA | |
| E28 |  | ENTRADA | `  [lista: Antes, Durante, Após]` |
| F28 |  | ENTRADA | |
| A29 |  | ENTRADA | |
| B29 |  | ENTRADA | |
| C29 |  | ENTRADA | `  [lista: Água e alimentação, Combustível (extra), Conserto e peças, Materiais, Diárias extras e pessoal, Pedágio / frete / hospedagem, Outros]` |
| D29 |  | ENTRADA | |
| E29 |  | ENTRADA | `  [lista: Antes, Durante, Após]` |
| F29 |  | ENTRADA | |
| A30 |  | ENTRADA | |
| B30 |  | ENTRADA | |
| C30 |  | ENTRADA | `  [lista: Água e alimentação, Combustível (extra), Conserto e peças, Materiais, Diárias extras e pessoal, Pedágio / frete / hospedagem, Outros]` |
| D30 |  | ENTRADA | |
| E30 |  | ENTRADA | `  [lista: Antes, Durante, Após]` |
| F30 |  | ENTRADA | |
| A31 |  | ENTRADA | |
| B31 |  | ENTRADA | |
| C31 |  | ENTRADA | `  [lista: Água e alimentação, Combustível (extra), Conserto e peças, Materiais, Diárias extras e pessoal, Pedágio / frete / hospedagem, Outros]` |
| D31 |  | ENTRADA | |
| E31 |  | ENTRADA | `  [lista: Antes, Durante, Após]` |
| F31 |  | ENTRADA | |
| A32 |  | ENTRADA | |
| B32 |  | ENTRADA | |
| C32 |  | ENTRADA | `  [lista: Água e alimentação, Combustível (extra), Conserto e peças, Materiais, Diárias extras e pessoal, Pedágio / frete / hospedagem, Outros]` |
| D32 |  | ENTRADA | |
| E32 |  | ENTRADA | `  [lista: Antes, Durante, Após]` |
| F32 |  | ENTRADA | |
| A33 |  | ENTRADA | |
| B33 |  | ENTRADA | |
| C33 |  | ENTRADA | `  [lista: Água e alimentação, Combustível (extra), Conserto e peças, Materiais, Diárias extras e pessoal, Pedágio / frete / hospedagem, Outros]` |
| D33 |  | ENTRADA | |
| E33 |  | ENTRADA | `  [lista: Antes, Durante, Após]` |
| F33 |  | ENTRADA | |
| A34 |  | ENTRADA | |
| B34 |  | ENTRADA | |
| C34 |  | ENTRADA | `  [lista: Água e alimentação, Combustível (extra), Conserto e peças, Materiais, Diárias extras e pessoal, Pedágio / frete / hospedagem, Outros]` |
| D34 |  | ENTRADA | |
| E34 |  | ENTRADA | `  [lista: Antes, Durante, Após]` |
| F34 |  | ENTRADA | |
| A35 |  | ENTRADA | |
| B35 |  | ENTRADA | |
| C35 |  | ENTRADA | `  [lista: Água e alimentação, Combustível (extra), Conserto e peças, Materiais, Diárias extras e pessoal, Pedágio / frete / hospedagem, Outros]` |
| D35 |  | ENTRADA | |
| E35 |  | ENTRADA | `  [lista: Antes, Durante, Após]` |
| F35 |  | ENTRADA | |
| A36 |  | ENTRADA | |
| B36 |  | ENTRADA | |
| C36 |  | ENTRADA | `  [lista: Água e alimentação, Combustível (extra), Conserto e peças, Materiais, Diárias extras e pessoal, Pedágio / frete / hospedagem, Outros]` |
| D36 |  | ENTRADA | |
| E36 |  | ENTRADA | `  [lista: Antes, Durante, Após]` |
| F36 |  | ENTRADA | |
| A37 |  | ENTRADA | |
| B37 |  | ENTRADA | |
| C37 |  | ENTRADA | `  [lista: Água e alimentação, Combustível (extra), Conserto e peças, Materiais, Diárias extras e pessoal, Pedágio / frete / hospedagem, Outros]` |
| D37 |  | ENTRADA | |
| E37 |  | ENTRADA | `  [lista: Antes, Durante, Após]` |
| F37 |  | ENTRADA | |
| A38 |  | ENTRADA | |
| B38 |  | ENTRADA | |
| C38 |  | ENTRADA | `  [lista: Água e alimentação, Combustível (extra), Conserto e peças, Materiais, Diárias extras e pessoal, Pedágio / frete / hospedagem, Outros]` |
| D38 |  | ENTRADA | |
| E38 |  | ENTRADA | `  [lista: Antes, Durante, Após]` |
| F38 |  | ENTRADA | |
| A39 |  | ENTRADA | |
| B39 |  | ENTRADA | |
| C39 |  | ENTRADA | `  [lista: Água e alimentação, Combustível (extra), Conserto e peças, Materiais, Diárias extras e pessoal, Pedágio / frete / hospedagem, Outros]` |
| D39 |  | ENTRADA | |
| E39 |  | ENTRADA | `  [lista: Antes, Durante, Após]` |
| F39 |  | ENTRADA | |
| A40 |  | ENTRADA | |
| B40 |  | ENTRADA | |
| C40 |  | ENTRADA | `  [lista: Água e alimentação, Combustível (extra), Conserto e peças, Materiais, Diárias extras e pessoal, Pedágio / frete / hospedagem, Outros]` |
| D40 |  | ENTRADA | |
| E40 |  | ENTRADA | `  [lista: Antes, Durante, Após]` |
| F40 |  | ENTRADA | |
| A41 |  | ENTRADA | |
| B41 |  | ENTRADA | |
| C41 |  | ENTRADA | `  [lista: Água e alimentação, Combustível (extra), Conserto e peças, Materiais, Diárias extras e pessoal, Pedágio / frete / hospedagem, Outros]` |
| D41 |  | ENTRADA | |
| E41 |  | ENTRADA | `  [lista: Antes, Durante, Após]` |
| F41 |  | ENTRADA | |
| A42 |  | ENTRADA | |
| B42 |  | ENTRADA | |
| C42 |  | ENTRADA | `  [lista: Água e alimentação, Combustível (extra), Conserto e peças, Materiais, Diárias extras e pessoal, Pedágio / frete / hospedagem, Outros]` |
| D42 |  | ENTRADA | |
| E42 |  | ENTRADA | `  [lista: Antes, Durante, Após]` |
| F42 |  | ENTRADA | |
| A43 |  | ENTRADA | |
| B43 |  | ENTRADA | |
| C43 |  | ENTRADA | `  [lista: Água e alimentação, Combustível (extra), Conserto e peças, Materiais, Diárias extras e pessoal, Pedágio / frete / hospedagem, Outros]` |
| D43 |  | ENTRADA | |
| E43 |  | ENTRADA | `  [lista: Antes, Durante, Após]` |
| F43 |  | ENTRADA | |
| A44 |  | ENTRADA | |
| B44 |  | ENTRADA | |
| C44 |  | ENTRADA | `  [lista: Água e alimentação, Combustível (extra), Conserto e peças, Materiais, Diárias extras e pessoal, Pedágio / frete / hospedagem, Outros]` |
| D44 |  | ENTRADA | |
| E44 |  | ENTRADA | `  [lista: Antes, Durante, Após]` |
| F44 |  | ENTRADA | |
| A45 |  | ENTRADA | |
| B45 |  | ENTRADA | |
| C45 |  | ENTRADA | `  [lista: Água e alimentação, Combustível (extra), Conserto e peças, Materiais, Diárias extras e pessoal, Pedágio / frete / hospedagem, Outros]` |
| D45 |  | ENTRADA | |
| E45 |  | ENTRADA | `  [lista: Antes, Durante, Após]` |
| F45 |  | ENTRADA | |
| A46 |  | ENTRADA | |
| B46 |  | ENTRADA | |
| C46 |  | ENTRADA | `  [lista: Água e alimentação, Combustível (extra), Conserto e peças, Materiais, Diárias extras e pessoal, Pedágio / frete / hospedagem, Outros]` |
| D46 |  | ENTRADA | |
| E46 |  | ENTRADA | `  [lista: Antes, Durante, Após]` |
| F46 |  | ENTRADA | |
| A47 |  | ENTRADA | |
| B47 |  | ENTRADA | |
| C47 |  | ENTRADA | `  [lista: Água e alimentação, Combustível (extra), Conserto e peças, Materiais, Diárias extras e pessoal, Pedágio / frete / hospedagem, Outros]` |
| D47 |  | ENTRADA | |
| E47 |  | ENTRADA | `  [lista: Antes, Durante, Após]` |
| F47 |  | ENTRADA | |
| A48 |  | ENTRADA | |
| B48 |  | ENTRADA | |
| C48 |  | ENTRADA | `  [lista: Água e alimentação, Combustível (extra), Conserto e peças, Materiais, Diárias extras e pessoal, Pedágio / frete / hospedagem, Outros]` |
| D48 |  | ENTRADA | |
| E48 |  | ENTRADA | `  [lista: Antes, Durante, Após]` |
| F48 |  | ENTRADA | |
| A49 |  | ENTRADA | |
| B49 |  | ENTRADA | |
| C49 |  | ENTRADA | `  [lista: Água e alimentação, Combustível (extra), Conserto e peças, Materiais, Diárias extras e pessoal, Pedágio / frete / hospedagem, Outros]` |
| D49 |  | ENTRADA | |
| E49 |  | ENTRADA | `  [lista: Antes, Durante, Após]` |
| F49 |  | ENTRADA | |
| A50 |  | ENTRADA | |
| B50 |  | ENTRADA | |
| C50 |  | ENTRADA | `  [lista: Água e alimentação, Combustível (extra), Conserto e peças, Materiais, Diárias extras e pessoal, Pedágio / frete / hospedagem, Outros]` |
| D50 |  | ENTRADA | |
| E50 |  | ENTRADA | `  [lista: Antes, Durante, Após]` |
| F50 |  | ENTRADA | |
| A51 |  | ENTRADA | |
| B51 |  | ENTRADA | |
| C51 |  | ENTRADA | `  [lista: Água e alimentação, Combustível (extra), Conserto e peças, Materiais, Diárias extras e pessoal, Pedágio / frete / hospedagem, Outros]` |
| D51 |  | ENTRADA | |
| E51 |  | ENTRADA | `  [lista: Antes, Durante, Após]` |
| F51 |  | ENTRADA | |
| A52 |  | ENTRADA | |
| B52 |  | ENTRADA | |
| C52 |  | ENTRADA | `  [lista: Água e alimentação, Combustível (extra), Conserto e peças, Materiais, Diárias extras e pessoal, Pedágio / frete / hospedagem, Outros]` |
| D52 |  | ENTRADA | |
| E52 |  | ENTRADA | `  [lista: Antes, Durante, Após]` |
| F52 |  | ENTRADA | |
| A53 |  | ENTRADA | |
| B53 |  | ENTRADA | |
| C53 |  | ENTRADA | `  [lista: Água e alimentação, Combustível (extra), Conserto e peças, Materiais, Diárias extras e pessoal, Pedágio / frete / hospedagem, Outros]` |
| D53 |  | ENTRADA | |
| E53 |  | ENTRADA | `  [lista: Antes, Durante, Após]` |
| F53 |  | ENTRADA | |
| A54 |  | ENTRADA | |
| B54 |  | ENTRADA | |
| C54 |  | ENTRADA | `  [lista: Água e alimentação, Combustível (extra), Conserto e peças, Materiais, Diárias extras e pessoal, Pedágio / frete / hospedagem, Outros]` |
| D54 |  | ENTRADA | |
| E54 |  | ENTRADA | `  [lista: Antes, Durante, Após]` |
| F54 |  | ENTRADA | |
| A55 |  | ENTRADA | |
| B55 |  | ENTRADA | |
| C55 |  | ENTRADA | `  [lista: Água e alimentação, Combustível (extra), Conserto e peças, Materiais, Diárias extras e pessoal, Pedágio / frete / hospedagem, Outros]` |
| D55 |  | ENTRADA | |
| E55 |  | ENTRADA | `  [lista: Antes, Durante, Após]` |
| F55 |  | ENTRADA | |
| A56 |  | ENTRADA | |
| B56 |  | ENTRADA | |
| C56 |  | ENTRADA | `  [lista: Água e alimentação, Combustível (extra), Conserto e peças, Materiais, Diárias extras e pessoal, Pedágio / frete / hospedagem, Outros]` |
| D56 |  | ENTRADA | |
| E56 |  | ENTRADA | `  [lista: Antes, Durante, Após]` |
| F56 |  | ENTRADA | |
| A57 |  | ENTRADA | |
| B57 |  | ENTRADA | |
| C57 |  | ENTRADA | `  [lista: Água e alimentação, Combustível (extra), Conserto e peças, Materiais, Diárias extras e pessoal, Pedágio / frete / hospedagem, Outros]` |
| D57 |  | ENTRADA | |
| E57 |  | ENTRADA | `  [lista: Antes, Durante, Após]` |
| F57 |  | ENTRADA | |
| A58 |  | ENTRADA | |
| B58 |  | ENTRADA | |
| C58 |  | ENTRADA | `  [lista: Água e alimentação, Combustível (extra), Conserto e peças, Materiais, Diárias extras e pessoal, Pedágio / frete / hospedagem, Outros]` |
| D58 |  | ENTRADA | |
| E58 |  | ENTRADA | `  [lista: Antes, Durante, Após]` |
| F58 |  | ENTRADA | |
| A59 |  | ENTRADA | |
| B59 |  | ENTRADA | |
| C59 |  | ENTRADA | `  [lista: Água e alimentação, Combustível (extra), Conserto e peças, Materiais, Diárias extras e pessoal, Pedágio / frete / hospedagem, Outros]` |
| D59 |  | ENTRADA | |
| E59 |  | ENTRADA | `  [lista: Antes, Durante, Após]` |
| F59 |  | ENTRADA | |
| A60 |  | ENTRADA | |
| B60 |  | ENTRADA | |
| C60 |  | ENTRADA | `  [lista: Água e alimentação, Combustível (extra), Conserto e peças, Materiais, Diárias extras e pessoal, Pedágio / frete / hospedagem, Outros]` |
| D60 |  | ENTRADA | |
| E60 |  | ENTRADA | `  [lista: Antes, Durante, Após]` |
| F60 |  | ENTRADA | |
| A61 |  | ENTRADA | |
| B61 |  | ENTRADA | |
| C61 |  | ENTRADA | `  [lista: Água e alimentação, Combustível (extra), Conserto e peças, Materiais, Diárias extras e pessoal, Pedágio / frete / hospedagem, Outros]` |
| D61 |  | ENTRADA | |
| E61 |  | ENTRADA | `  [lista: Antes, Durante, Após]` |
| F61 |  | ENTRADA | |
| A62 |  | ENTRADA | |
| B62 |  | ENTRADA | |
| C62 |  | ENTRADA | `  [lista: Água e alimentação, Combustível (extra), Conserto e peças, Materiais, Diárias extras e pessoal, Pedágio / frete / hospedagem, Outros]` |
| D62 |  | ENTRADA | |
| E62 |  | ENTRADA | `  [lista: Antes, Durante, Após]` |
| F62 |  | ENTRADA | |
| A63 |  | ENTRADA | |
| B63 |  | ENTRADA | |
| C63 |  | ENTRADA | `  [lista: Água e alimentação, Combustível (extra), Conserto e peças, Materiais, Diárias extras e pessoal, Pedágio / frete / hospedagem, Outros]` |
| D63 |  | ENTRADA | |
| E63 |  | ENTRADA | `  [lista: Antes, Durante, Após]` |
| F63 |  | ENTRADA | |
| A64 |  | ENTRADA | |
| B64 |  | ENTRADA | |
| C64 |  | ENTRADA | `  [lista: Água e alimentação, Combustível (extra), Conserto e peças, Materiais, Diárias extras e pessoal, Pedágio / frete / hospedagem, Outros]` |
| D64 |  | ENTRADA | |
| E64 |  | ENTRADA | `  [lista: Antes, Durante, Após]` |
| F64 |  | ENTRADA | |
| A65 |  | ENTRADA | |
| B65 |  | ENTRADA | |
| C65 |  | ENTRADA | `  [lista: Água e alimentação, Combustível (extra), Conserto e peças, Materiais, Diárias extras e pessoal, Pedágio / frete / hospedagem, Outros]` |
| D65 |  | ENTRADA | |
| E65 |  | ENTRADA | `  [lista: Antes, Durante, Após]` |
| F65 |  | ENTRADA | |
| A66 |  | ENTRADA | |
| B66 |  | ENTRADA | |
| C66 |  | ENTRADA | `  [lista: Água e alimentação, Combustível (extra), Conserto e peças, Materiais, Diárias extras e pessoal, Pedágio / frete / hospedagem, Outros]` |
| D66 |  | ENTRADA | |
| E66 |  | ENTRADA | `  [lista: Antes, Durante, Após]` |
| F66 |  | ENTRADA | |
| A67 |  | ENTRADA | |
| B67 |  | ENTRADA | |
| C67 |  | ENTRADA | `  [lista: Água e alimentação, Combustível (extra), Conserto e peças, Materiais, Diárias extras e pessoal, Pedágio / frete / hospedagem, Outros]` |
| D67 |  | ENTRADA | |
| E67 |  | ENTRADA | `  [lista: Antes, Durante, Após]` |
| F67 |  | ENTRADA | |
| A68 |  | ENTRADA | |
| B68 |  | ENTRADA | |
| C68 |  | ENTRADA | `  [lista: Água e alimentação, Combustível (extra), Conserto e peças, Materiais, Diárias extras e pessoal, Pedágio / frete / hospedagem, Outros]` |
| D68 |  | ENTRADA | |
| E68 |  | ENTRADA | `  [lista: Antes, Durante, Após]` |
| F68 |  | ENTRADA | |
| A69 |  | ENTRADA | |
| B69 |  | ENTRADA | |
| C69 |  | ENTRADA | `  [lista: Água e alimentação, Combustível (extra), Conserto e peças, Materiais, Diárias extras e pessoal, Pedágio / frete / hospedagem, Outros]` |
| D69 |  | ENTRADA | |
| E69 |  | ENTRADA | `  [lista: Antes, Durante, Após]` |
| F69 |  | ENTRADA | |
| A70 |  | ENTRADA | |
| B70 |  | ENTRADA | |
| C70 |  | ENTRADA | `  [lista: Água e alimentação, Combustível (extra), Conserto e peças, Materiais, Diárias extras e pessoal, Pedágio / frete / hospedagem, Outros]` |
| D70 |  | ENTRADA | |
| E70 |  | ENTRADA | `  [lista: Antes, Durante, Após]` |
| F70 |  | ENTRADA | |
| A71 |  | ENTRADA | |
| B71 |  | ENTRADA | |
| C71 |  | ENTRADA | `  [lista: Água e alimentação, Combustível (extra), Conserto e peças, Materiais, Diárias extras e pessoal, Pedágio / frete / hospedagem, Outros]` |
| D71 |  | ENTRADA | |
| E71 |  | ENTRADA | `  [lista: Antes, Durante, Após]` |
| F71 |  | ENTRADA | |
| A72 |  | ENTRADA | |
| B72 |  | ENTRADA | |
| C72 |  | ENTRADA | `  [lista: Água e alimentação, Combustível (extra), Conserto e peças, Materiais, Diárias extras e pessoal, Pedágio / frete / hospedagem, Outros]` |
| D72 |  | ENTRADA | |
| E72 |  | ENTRADA | `  [lista: Antes, Durante, Após]` |
| F72 |  | ENTRADA | |
| A73 |  | ENTRADA | |
| B73 |  | ENTRADA | |
| C73 |  | ENTRADA | `  [lista: Água e alimentação, Combustível (extra), Conserto e peças, Materiais, Diárias extras e pessoal, Pedágio / frete / hospedagem, Outros]` |
| D73 |  | ENTRADA | |
| E73 |  | ENTRADA | `  [lista: Antes, Durante, Após]` |
| F73 |  | ENTRADA | |
| A74 |  | ENTRADA | |
| B74 |  | ENTRADA | |
| C74 |  | ENTRADA | `  [lista: Água e alimentação, Combustível (extra), Conserto e peças, Materiais, Diárias extras e pessoal, Pedágio / frete / hospedagem, Outros]` |
| D74 |  | ENTRADA | |
| E74 |  | ENTRADA | `  [lista: Antes, Durante, Após]` |
| F74 |  | ENTRADA | |
| A75 |  | ENTRADA | |
| B75 |  | ENTRADA | |
| C75 |  | ENTRADA | `  [lista: Água e alimentação, Combustível (extra), Conserto e peças, Materiais, Diárias extras e pessoal, Pedágio / frete / hospedagem, Outros]` |
| D75 |  | ENTRADA | |
| E75 |  | ENTRADA | `  [lista: Antes, Durante, Após]` |
| F75 |  | ENTRADA | |
| A76 |  | ENTRADA | |
| B76 |  | ENTRADA | |
| C76 |  | ENTRADA | `  [lista: Água e alimentação, Combustível (extra), Conserto e peças, Materiais, Diárias extras e pessoal, Pedágio / frete / hospedagem, Outros]` |
| D76 |  | ENTRADA | |
| E76 |  | ENTRADA | `  [lista: Antes, Durante, Após]` |
| F76 |  | ENTRADA | |

## Previsto x Realizado

| célula | rótulo | tipo | conteúdo |
|---|---|---|---|
| B7 | Situação do diário de campo | FÓRMULA | `=IF('Diário de campo'!$C$26>0,"Diário preenchido: "&'Diário de campo'!$C$26&" dia(s) de campo","Diário vazio: o realizado usa os dados previstos")` |
| B8 | Valor realmente faturado (opcional) | ENTRADA | `0` |
| B11 | Hectares aplicados | FÓRMULA | `=IF('Diário de campo'!$E$26>0,'Diário de campo'!$E$26,'1-ANTES'!$B$8)` |
| B12 | Dias de campo reais | FÓRMULA | `=IF('Diário de campo'!$C$26>0,'Diário de campo'!$C$26,'2-DURANTE'!$B$45)` |
| B13 | Dias de viagem reais | FÓRMULA | `=IF('Diário de campo'!$D$26>0,'Diário de campo'!$D$26,'1-ANTES'!$B$16)` |
| B14 | Horas de campo reais | FÓRMULA | `=IF('Diário de campo'!$H$26>0,'Diário de campo'!$H$26,IF('2-DURANTE'!$B$45>0,'2-DURANTE'!$B$43*'Previsto x Realizado'!$B$12/'2-DURANTE'!$B$45,0))` |
| B15 | Fator de hectares (real ÷ previsto) | FÓRMULA | `=IF('1-ANTES'!$B$8>0,'Previsto x Realizado'!$B$11/'1-ANTES'!$B$8,1)` |
| B16 | Fator de horas (real ÷ previsto) | FÓRMULA | `=IF('2-DURANTE'!$B$43>0,'Previsto x Realizado'!$B$14/'2-DURANTE'!$B$43,1)` |
| B17 | Fator de dias (real ÷ previsto) | FÓRMULA | `=IF('2-DURANTE'!$B$45>0,'Previsto x Realizado'!$B$12/'2-DURANTE'!$B$45,1)` |
| B18 | Fator de viagens (igual aos dias se voltam todo dia) | FÓRMULA | `=IF('1-ANTES'!$B$20="Sim",'Previsto x Realizado'!$B$17,1)` |
| B22 | Dias de campo | FÓRMULA | `='2-DURANTE'!$B$45` |
| C22 | Dias de campo | FÓRMULA | `='Diário de campo'!$C$26` |
| D22 | Dias de campo | FÓRMULA | `=IF(C22=0,"",C22-B22)` |
| E22 | Dias de campo | FÓRMULA | `=IF(OR(C22=0,B22=0),"",C22/B22-1)` |
| B23 | Hectares aplicados | FÓRMULA | `='1-ANTES'!$B$8` |
| C23 | Hectares aplicados | FÓRMULA | `='Diário de campo'!$E$26` |
| D23 | Hectares aplicados | FÓRMULA | `=IF(C23=0,"",C23-B23)` |
| E23 | Hectares aplicados | FÓRMULA | `=IF(OR(C23=0,B23=0),"",C23/B23-1)` |
| B24 | Hectares por dia | FÓRMULA | `='2-DURANTE'!$B$46` |
| C24 | Hectares por dia | FÓRMULA | `=IF('Diário de campo'!$C$26>0,'Diário de campo'!$E$26/'Diário de campo'!$C$26,0)` |
| D24 | Hectares por dia | FÓRMULA | `=IF(C24=0,"",C24-B24)` |
| E24 | Hectares por dia | FÓRMULA | `=IF(OR(C24=0,B24=0),"",C24/B24-1)` |
| B25 | Horas de voo de pulverização | FÓRMULA | `='2-DURANTE'!$E$29` |
| C25 | Horas de voo de pulverização | FÓRMULA | `='Diário de campo'!$F$26` |
| D25 | Horas de voo de pulverização | FÓRMULA | `=IF(C25=0,"",C25-B25)` |
| E25 | Horas de voo de pulverização | FÓRMULA | `=IF(OR(C25=0,B25=0),"",C25/B25-1)` |
| B26 | Horas de voo de mapeamento | FÓRMULA | `='1-ANTES'!$B$46` |
| C26 | Horas de voo de mapeamento | FÓRMULA | `='Diário de campo'!$G$26` |
| D26 | Horas de voo de mapeamento | FÓRMULA | `=IF(C26=0,"",C26-B26)` |
| E26 | Horas de voo de mapeamento | FÓRMULA | `=IF(OR(C26=0,B26=0),"",C26/B26-1)` |
| B27 | Horas da equipe em campo (relógio) | FÓRMULA | `='2-DURANTE'!$B$43` |
| C27 | Horas da equipe em campo (relógio) | FÓRMULA | `='Diário de campo'!$H$26` |
| D27 | Horas da equipe em campo (relógio) | FÓRMULA | `=IF(C27=0,"",C27-B27)` |
| E27 | Horas da equipe em campo (relógio) | FÓRMULA | `=IF(OR(C27=0,B27=0),"",C27/B27-1)` |
| B28 | Ciclos de bateria | FÓRMULA | `='2-DURANTE'!$E$28` |
| C28 | Ciclos de bateria | FÓRMULA | `='Diário de campo'!$I$26` |
| D28 | Ciclos de bateria | FÓRMULA | `=IF(C28=0,"",C28-B28)` |
| E28 | Ciclos de bateria | FÓRMULA | `=IF(OR(C28=0,B28=0),"",C28/B28-1)` |
| B29 | Diesel do gerador (L) | FÓRMULA | `='2-DURANTE'!$B$52` |
| C29 | Diesel do gerador (L) | FÓRMULA | `='Diário de campo'!$J$26` |
| D29 | Diesel do gerador (L) | FÓRMULA | `=IF(C29=0,"",C29-B29)` |
| E29 | Diesel do gerador (L) | FÓRMULA | `=IF(OR(C29=0,B29=0),"",C29/B29-1)` |
| B30 | Diesel da Hilux (L) | FÓRMULA | `='Resultado'!$B$51` |
| C30 | Diesel da Hilux (L) | FÓRMULA | `='Diário de campo'!$K$26` |
| D30 | Diesel da Hilux (L) | FÓRMULA | `=IF(C30=0,"",C30-B30)` |
| E30 | Diesel da Hilux (L) | FÓRMULA | `=IF(OR(C30=0,B30=0),"",C30/B30-1)` |
| B31 | Km rodados | FÓRMULA | `='Resultado'!$B$50` |
| C31 | Km rodados | FÓRMULA | `='Diário de campo'!$L$26` |
| D31 | Km rodados | FÓRMULA | `=IF(C31=0,"",C31-B31)` |
| E31 | Km rodados | FÓRMULA | `=IF(OR(C31=0,B31=0),"",C31/B31-1)` |
| B35 | Mão de obra (auxiliares e piloto fixo) | FÓRMULA | `=SUM(G35:M35)` |
| C35 | Mão de obra (auxiliares e piloto fixo) | FÓRMULA | `=G35*'Previsto x Realizado'!$B$15+H35*'Previsto x Realizado'!$B$16+I35*'Previsto x Realizado'!$B$17+J35*'Previsto x Realizado'!$B$18+K35*'Previsto x Realizado'!$B$18+L35+M35+'1-ANTES'!$B$13*('Previsto x Realizado'!$B$13-'1-ANTES'!$B$16)*'Parâmetros'!$B$12*(1+'Parâmetros'!$B$13)` |
| D35 | Mão de obra (auxiliares e piloto fixo) | FÓRMULA | `=C35-B35` |
| E35 | Mão de obra (auxiliares e piloto fixo) | FÓRMULA | `=IF(B35=0,"",C35/B35-1)` |
| G35 | Mão de obra (auxiliares e piloto fixo) | FÓRMULA | `=SUMIF('1-ANTES'!$J$64:$J$85,$A35,'1-ANTES'!$C$64:$C$85)+SUMIF('2-DURANTE'!$J$58:$J$69,$A35,'2-DURANTE'!$C$58:$C$69)+SUMIF('3-APÓS'!$J$31:$J$39,$A35,'3-APÓS'!$C$31:$C$39)` |
| H35 | Mão de obra (auxiliares e piloto fixo) | FÓRMULA | `=SUMIF('1-ANTES'!$J$64:$J$85,$A35,'1-ANTES'!$D$64:$D$85)+SUMIF('2-DURANTE'!$J$58:$J$69,$A35,'2-DURANTE'!$D$58:$D$69)+SUMIF('3-APÓS'!$J$31:$J$39,$A35,'3-APÓS'!$D$31:$D$39)` |
| I35 | Mão de obra (auxiliares e piloto fixo) | FÓRMULA | `=SUMIF('1-ANTES'!$J$64:$J$85,$A35,'1-ANTES'!$E$64:$E$85)+SUMIF('2-DURANTE'!$J$58:$J$69,$A35,'2-DURANTE'!$E$58:$E$69)+SUMIF('3-APÓS'!$J$31:$J$39,$A35,'3-APÓS'!$E$31:$E$39)` |
| J35 | Mão de obra (auxiliares e piloto fixo) | FÓRMULA | `=SUMIF('1-ANTES'!$J$64:$J$85,$A35,'1-ANTES'!$F$64:$F$85)+SUMIF('2-DURANTE'!$J$58:$J$69,$A35,'2-DURANTE'!$F$58:$F$69)+SUMIF('3-APÓS'!$J$31:$J$39,$A35,'3-APÓS'!$F$31:$F$39)` |
| K35 | Mão de obra (auxiliares e piloto fixo) | FÓRMULA | `=SUMIF('1-ANTES'!$J$64:$J$85,$A35,'1-ANTES'!$G$64:$G$85)+SUMIF('2-DURANTE'!$J$58:$J$69,$A35,'2-DURANTE'!$G$58:$G$69)+SUMIF('3-APÓS'!$J$31:$J$39,$A35,'3-APÓS'!$G$31:$G$39)` |
| L35 | Mão de obra (auxiliares e piloto fixo) | FÓRMULA | `=SUMIF('1-ANTES'!$J$64:$J$85,$A35,'1-ANTES'!$H$64:$H$85)+SUMIF('2-DURANTE'!$J$58:$J$69,$A35,'2-DURANTE'!$H$58:$H$69)+SUMIF('3-APÓS'!$J$31:$J$39,$A35,'3-APÓS'!$H$31:$H$39)` |
| M35 | Mão de obra (auxiliares e piloto fixo) | FÓRMULA | `=SUMIF('1-ANTES'!$J$64:$J$85,$A35,'1-ANTES'!$I$64:$I$85)+SUMIF('2-DURANTE'!$J$58:$J$69,$A35,'2-DURANTE'!$I$58:$I$69)+SUMIF('3-APÓS'!$J$31:$J$39,$A35,'3-APÓS'!$I$31:$I$39)` |
| B36 | Combustível – veículo | FÓRMULA | `=SUM(G36:M36)` |
| C36 | Combustível – veículo | FÓRMULA | `=IF(N('Compras'!$I$35)>0,'Compras'!$I$35,IF('Diário de campo'!$K$26>0,'Diário de campo'!$K$26*'Parâmetros'!$B$5,G36*'Previsto x Realizado'!$B$15+H36*'Previsto x Realizado'!$B$16+I36*'Previsto x Realizado'!$B$17+J36*'Previsto x Realizado'!$B$18+K36*'Previsto x Realizado'!$B$18+L36+M36))` |
| D36 | Combustível – veículo | FÓRMULA | `=C36-B36` |
| E36 | Combustível – veículo | FÓRMULA | `=IF(B36=0,"",C36/B36-1)` |
| G36 | Combustível – veículo | FÓRMULA | `=SUMIF('1-ANTES'!$J$64:$J$85,$A36,'1-ANTES'!$C$64:$C$85)+SUMIF('2-DURANTE'!$J$58:$J$69,$A36,'2-DURANTE'!$C$58:$C$69)+SUMIF('3-APÓS'!$J$31:$J$39,$A36,'3-APÓS'!$C$31:$C$39)` |
| H36 | Combustível – veículo | FÓRMULA | `=SUMIF('1-ANTES'!$J$64:$J$85,$A36,'1-ANTES'!$D$64:$D$85)+SUMIF('2-DURANTE'!$J$58:$J$69,$A36,'2-DURANTE'!$D$58:$D$69)+SUMIF('3-APÓS'!$J$31:$J$39,$A36,'3-APÓS'!$D$31:$D$39)` |
| I36 | Combustível – veículo | FÓRMULA | `=SUMIF('1-ANTES'!$J$64:$J$85,$A36,'1-ANTES'!$E$64:$E$85)+SUMIF('2-DURANTE'!$J$58:$J$69,$A36,'2-DURANTE'!$E$58:$E$69)+SUMIF('3-APÓS'!$J$31:$J$39,$A36,'3-APÓS'!$E$31:$E$39)` |
| J36 | Combustível – veículo | FÓRMULA | `=SUMIF('1-ANTES'!$J$64:$J$85,$A36,'1-ANTES'!$F$64:$F$85)+SUMIF('2-DURANTE'!$J$58:$J$69,$A36,'2-DURANTE'!$F$58:$F$69)+SUMIF('3-APÓS'!$J$31:$J$39,$A36,'3-APÓS'!$F$31:$F$39)` |
| K36 | Combustível – veículo | FÓRMULA | `=SUMIF('1-ANTES'!$J$64:$J$85,$A36,'1-ANTES'!$G$64:$G$85)+SUMIF('2-DURANTE'!$J$58:$J$69,$A36,'2-DURANTE'!$G$58:$G$69)+SUMIF('3-APÓS'!$J$31:$J$39,$A36,'3-APÓS'!$G$31:$G$39)` |
| L36 | Combustível – veículo | FÓRMULA | `=SUMIF('1-ANTES'!$J$64:$J$85,$A36,'1-ANTES'!$H$64:$H$85)+SUMIF('2-DURANTE'!$J$58:$J$69,$A36,'2-DURANTE'!$H$58:$H$69)+SUMIF('3-APÓS'!$J$31:$J$39,$A36,'3-APÓS'!$H$31:$H$39)` |
| M36 | Combustível – veículo | FÓRMULA | `=SUMIF('1-ANTES'!$J$64:$J$85,$A36,'1-ANTES'!$I$64:$I$85)+SUMIF('2-DURANTE'!$J$58:$J$69,$A36,'2-DURANTE'!$I$58:$I$69)+SUMIF('3-APÓS'!$J$31:$J$39,$A36,'3-APÓS'!$I$31:$I$39)` |
| B37 | Veículo – manutenção, depreciação e seguro | FÓRMULA | `=SUM(G37:M37)` |
| C37 | Veículo – manutenção, depreciação e seguro | FÓRMULA | `=G37*'Previsto x Realizado'!$B$15+H37*'Previsto x Realizado'!$B$16+I37*'Previsto x Realizado'!$B$17+J37*'Previsto x Realizado'!$B$18+K37*'Previsto x Realizado'!$B$18+L37+M37` |
| D37 | Veículo – manutenção, depreciação e seguro | FÓRMULA | `=C37-B37` |
| E37 | Veículo – manutenção, depreciação e seguro | FÓRMULA | `=IF(B37=0,"",C37/B37-1)` |
| G37 | Veículo – manutenção, depreciação e seguro | FÓRMULA | `=SUMIF('1-ANTES'!$J$64:$J$85,$A37,'1-ANTES'!$C$64:$C$85)+SUMIF('2-DURANTE'!$J$58:$J$69,$A37,'2-DURANTE'!$C$58:$C$69)+SUMIF('3-APÓS'!$J$31:$J$39,$A37,'3-APÓS'!$C$31:$C$39)` |
| H37 | Veículo – manutenção, depreciação e seguro | FÓRMULA | `=SUMIF('1-ANTES'!$J$64:$J$85,$A37,'1-ANTES'!$D$64:$D$85)+SUMIF('2-DURANTE'!$J$58:$J$69,$A37,'2-DURANTE'!$D$58:$D$69)+SUMIF('3-APÓS'!$J$31:$J$39,$A37,'3-APÓS'!$D$31:$D$39)` |
| I37 | Veículo – manutenção, depreciação e seguro | FÓRMULA | `=SUMIF('1-ANTES'!$J$64:$J$85,$A37,'1-ANTES'!$E$64:$E$85)+SUMIF('2-DURANTE'!$J$58:$J$69,$A37,'2-DURANTE'!$E$58:$E$69)+SUMIF('3-APÓS'!$J$31:$J$39,$A37,'3-APÓS'!$E$31:$E$39)` |
| J37 | Veículo – manutenção, depreciação e seguro | FÓRMULA | `=SUMIF('1-ANTES'!$J$64:$J$85,$A37,'1-ANTES'!$F$64:$F$85)+SUMIF('2-DURANTE'!$J$58:$J$69,$A37,'2-DURANTE'!$F$58:$F$69)+SUMIF('3-APÓS'!$J$31:$J$39,$A37,'3-APÓS'!$F$31:$F$39)` |
| K37 | Veículo – manutenção, depreciação e seguro | FÓRMULA | `=SUMIF('1-ANTES'!$J$64:$J$85,$A37,'1-ANTES'!$G$64:$G$85)+SUMIF('2-DURANTE'!$J$58:$J$69,$A37,'2-DURANTE'!$G$58:$G$69)+SUMIF('3-APÓS'!$J$31:$J$39,$A37,'3-APÓS'!$G$31:$G$39)` |
| L37 | Veículo – manutenção, depreciação e seguro | FÓRMULA | `=SUMIF('1-ANTES'!$J$64:$J$85,$A37,'1-ANTES'!$H$64:$H$85)+SUMIF('2-DURANTE'!$J$58:$J$69,$A37,'2-DURANTE'!$H$58:$H$69)+SUMIF('3-APÓS'!$J$31:$J$39,$A37,'3-APÓS'!$H$31:$H$39)` |
| M37 | Veículo – manutenção, depreciação e seguro | FÓRMULA | `=SUMIF('1-ANTES'!$J$64:$J$85,$A37,'1-ANTES'!$I$64:$I$85)+SUMIF('2-DURANTE'!$J$58:$J$69,$A37,'2-DURANTE'!$I$58:$I$69)+SUMIF('3-APÓS'!$J$31:$J$39,$A37,'3-APÓS'!$I$31:$I$39)` |
| B38 | Pedágios e hospedagem | FÓRMULA | `=SUM(G38:M38)` |
| C38 | Pedágios e hospedagem | FÓRMULA | `=G38*'Previsto x Realizado'!$B$15+H38*'Previsto x Realizado'!$B$16+I38*'Previsto x Realizado'!$B$17+J38*'Previsto x Realizado'!$B$18+K38*'Previsto x Realizado'!$B$18+L38+M38` |
| D38 | Pedágios e hospedagem | FÓRMULA | `=C38-B38` |
| E38 | Pedágios e hospedagem | FÓRMULA | `=IF(B38=0,"",C38/B38-1)` |
| G38 | Pedágios e hospedagem | FÓRMULA | `=SUMIF('1-ANTES'!$J$64:$J$85,$A38,'1-ANTES'!$C$64:$C$85)+SUMIF('2-DURANTE'!$J$58:$J$69,$A38,'2-DURANTE'!$C$58:$C$69)+SUMIF('3-APÓS'!$J$31:$J$39,$A38,'3-APÓS'!$C$31:$C$39)` |
| H38 | Pedágios e hospedagem | FÓRMULA | `=SUMIF('1-ANTES'!$J$64:$J$85,$A38,'1-ANTES'!$D$64:$D$85)+SUMIF('2-DURANTE'!$J$58:$J$69,$A38,'2-DURANTE'!$D$58:$D$69)+SUMIF('3-APÓS'!$J$31:$J$39,$A38,'3-APÓS'!$D$31:$D$39)` |
| I38 | Pedágios e hospedagem | FÓRMULA | `=SUMIF('1-ANTES'!$J$64:$J$85,$A38,'1-ANTES'!$E$64:$E$85)+SUMIF('2-DURANTE'!$J$58:$J$69,$A38,'2-DURANTE'!$E$58:$E$69)+SUMIF('3-APÓS'!$J$31:$J$39,$A38,'3-APÓS'!$E$31:$E$39)` |
| J38 | Pedágios e hospedagem | FÓRMULA | `=SUMIF('1-ANTES'!$J$64:$J$85,$A38,'1-ANTES'!$F$64:$F$85)+SUMIF('2-DURANTE'!$J$58:$J$69,$A38,'2-DURANTE'!$F$58:$F$69)+SUMIF('3-APÓS'!$J$31:$J$39,$A38,'3-APÓS'!$F$31:$F$39)` |
| K38 | Pedágios e hospedagem | FÓRMULA | `=SUMIF('1-ANTES'!$J$64:$J$85,$A38,'1-ANTES'!$G$64:$G$85)+SUMIF('2-DURANTE'!$J$58:$J$69,$A38,'2-DURANTE'!$G$58:$G$69)+SUMIF('3-APÓS'!$J$31:$J$39,$A38,'3-APÓS'!$G$31:$G$39)` |
| L38 | Pedágios e hospedagem | FÓRMULA | `=SUMIF('1-ANTES'!$J$64:$J$85,$A38,'1-ANTES'!$H$64:$H$85)+SUMIF('2-DURANTE'!$J$58:$J$69,$A38,'2-DURANTE'!$H$58:$H$69)+SUMIF('3-APÓS'!$J$31:$J$39,$A38,'3-APÓS'!$H$31:$H$39)` |
| M38 | Pedágios e hospedagem | FÓRMULA | `=SUMIF('1-ANTES'!$J$64:$J$85,$A38,'1-ANTES'!$I$64:$I$85)+SUMIF('2-DURANTE'!$J$58:$J$69,$A38,'2-DURANTE'!$I$58:$I$69)+SUMIF('3-APÓS'!$J$31:$J$39,$A38,'3-APÓS'!$I$31:$I$39)` |
| B39 | Alimentação e água da equipe | FÓRMULA | `=SUM(G39:M39)` |
| C39 | Alimentação e água da equipe | FÓRMULA | `=IF('Compras'!$G$28>0,'Compras'!$G$28,G39*'Previsto x Realizado'!$B$15+H39*'Previsto x Realizado'!$B$16+I39*'Previsto x Realizado'!$B$17+J39*'Previsto x Realizado'!$B$18+K39*'Previsto x Realizado'!$B$18+L39+M39)` |
| D39 | Alimentação e água da equipe | FÓRMULA | `=C39-B39` |
| E39 | Alimentação e água da equipe | FÓRMULA | `=IF(B39=0,"",C39/B39-1)` |
| G39 | Alimentação e água da equipe | FÓRMULA | `=SUMIF('1-ANTES'!$J$64:$J$85,$A39,'1-ANTES'!$C$64:$C$85)+SUMIF('2-DURANTE'!$J$58:$J$69,$A39,'2-DURANTE'!$C$58:$C$69)+SUMIF('3-APÓS'!$J$31:$J$39,$A39,'3-APÓS'!$C$31:$C$39)` |
| H39 | Alimentação e água da equipe | FÓRMULA | `=SUMIF('1-ANTES'!$J$64:$J$85,$A39,'1-ANTES'!$D$64:$D$85)+SUMIF('2-DURANTE'!$J$58:$J$69,$A39,'2-DURANTE'!$D$58:$D$69)+SUMIF('3-APÓS'!$J$31:$J$39,$A39,'3-APÓS'!$D$31:$D$39)` |
| I39 | Alimentação e água da equipe | FÓRMULA | `=SUMIF('1-ANTES'!$J$64:$J$85,$A39,'1-ANTES'!$E$64:$E$85)+SUMIF('2-DURANTE'!$J$58:$J$69,$A39,'2-DURANTE'!$E$58:$E$69)+SUMIF('3-APÓS'!$J$31:$J$39,$A39,'3-APÓS'!$E$31:$E$39)` |
| J39 | Alimentação e água da equipe | FÓRMULA | `=SUMIF('1-ANTES'!$J$64:$J$85,$A39,'1-ANTES'!$F$64:$F$85)+SUMIF('2-DURANTE'!$J$58:$J$69,$A39,'2-DURANTE'!$F$58:$F$69)+SUMIF('3-APÓS'!$J$31:$J$39,$A39,'3-APÓS'!$F$31:$F$39)` |
| K39 | Alimentação e água da equipe | FÓRMULA | `=SUMIF('1-ANTES'!$J$64:$J$85,$A39,'1-ANTES'!$G$64:$G$85)+SUMIF('2-DURANTE'!$J$58:$J$69,$A39,'2-DURANTE'!$G$58:$G$69)+SUMIF('3-APÓS'!$J$31:$J$39,$A39,'3-APÓS'!$G$31:$G$39)` |
| L39 | Alimentação e água da equipe | FÓRMULA | `=SUMIF('1-ANTES'!$J$64:$J$85,$A39,'1-ANTES'!$H$64:$H$85)+SUMIF('2-DURANTE'!$J$58:$J$69,$A39,'2-DURANTE'!$H$58:$H$69)+SUMIF('3-APÓS'!$J$31:$J$39,$A39,'3-APÓS'!$H$31:$H$39)` |
| M39 | Alimentação e água da equipe | FÓRMULA | `=SUMIF('1-ANTES'!$J$64:$J$85,$A39,'1-ANTES'!$I$64:$I$85)+SUMIF('2-DURANTE'!$J$58:$J$69,$A39,'2-DURANTE'!$I$58:$I$69)+SUMIF('3-APÓS'!$J$31:$J$39,$A39,'3-APÓS'!$I$31:$I$39)` |
| B40 | Materiais e compras da fazenda | FÓRMULA | `=SUM(G40:M40)` |
| C40 | Materiais e compras da fazenda | FÓRMULA | `=IF('Compras'!$G$29>0,'Compras'!$G$29,G40*'Previsto x Realizado'!$B$15+H40*'Previsto x Realizado'!$B$16+I40*'Previsto x Realizado'!$B$17+J40*'Previsto x Realizado'!$B$18+K40*'Previsto x Realizado'!$B$18+L40+M40)` |
| D40 | Materiais e compras da fazenda | FÓRMULA | `=C40-B40` |
| E40 | Materiais e compras da fazenda | FÓRMULA | `=IF(B40=0,"",C40/B40-1)` |
| G40 | Materiais e compras da fazenda | FÓRMULA | `=SUMIF('1-ANTES'!$J$64:$J$85,$A40,'1-ANTES'!$C$64:$C$85)+SUMIF('2-DURANTE'!$J$58:$J$69,$A40,'2-DURANTE'!$C$58:$C$69)+SUMIF('3-APÓS'!$J$31:$J$39,$A40,'3-APÓS'!$C$31:$C$39)` |
| H40 | Materiais e compras da fazenda | FÓRMULA | `=SUMIF('1-ANTES'!$J$64:$J$85,$A40,'1-ANTES'!$D$64:$D$85)+SUMIF('2-DURANTE'!$J$58:$J$69,$A40,'2-DURANTE'!$D$58:$D$69)+SUMIF('3-APÓS'!$J$31:$J$39,$A40,'3-APÓS'!$D$31:$D$39)` |
| I40 | Materiais e compras da fazenda | FÓRMULA | `=SUMIF('1-ANTES'!$J$64:$J$85,$A40,'1-ANTES'!$E$64:$E$85)+SUMIF('2-DURANTE'!$J$58:$J$69,$A40,'2-DURANTE'!$E$58:$E$69)+SUMIF('3-APÓS'!$J$31:$J$39,$A40,'3-APÓS'!$E$31:$E$39)` |
| J40 | Materiais e compras da fazenda | FÓRMULA | `=SUMIF('1-ANTES'!$J$64:$J$85,$A40,'1-ANTES'!$F$64:$F$85)+SUMIF('2-DURANTE'!$J$58:$J$69,$A40,'2-DURANTE'!$F$58:$F$69)+SUMIF('3-APÓS'!$J$31:$J$39,$A40,'3-APÓS'!$F$31:$F$39)` |
| K40 | Materiais e compras da fazenda | FÓRMULA | `=SUMIF('1-ANTES'!$J$64:$J$85,$A40,'1-ANTES'!$G$64:$G$85)+SUMIF('2-DURANTE'!$J$58:$J$69,$A40,'2-DURANTE'!$G$58:$G$69)+SUMIF('3-APÓS'!$J$31:$J$39,$A40,'3-APÓS'!$G$31:$G$39)` |
| L40 | Materiais e compras da fazenda | FÓRMULA | `=SUMIF('1-ANTES'!$J$64:$J$85,$A40,'1-ANTES'!$H$64:$H$85)+SUMIF('2-DURANTE'!$J$58:$J$69,$A40,'2-DURANTE'!$H$58:$H$69)+SUMIF('3-APÓS'!$J$31:$J$39,$A40,'3-APÓS'!$H$31:$H$39)` |
| M40 | Materiais e compras da fazenda | FÓRMULA | `=SUMIF('1-ANTES'!$J$64:$J$85,$A40,'1-ANTES'!$I$64:$I$85)+SUMIF('2-DURANTE'!$J$58:$J$69,$A40,'2-DURANTE'!$I$58:$I$69)+SUMIF('3-APÓS'!$J$31:$J$39,$A40,'3-APÓS'!$I$31:$I$39)` |
| B41 | Viagens extras (visita e monitoramento) | FÓRMULA | `=SUM(G41:M41)` |
| C41 | Viagens extras (visita e monitoramento) | FÓRMULA | `=G41*'Previsto x Realizado'!$B$15+H41*'Previsto x Realizado'!$B$16+I41*'Previsto x Realizado'!$B$17+J41*'Previsto x Realizado'!$B$18+K41*'Previsto x Realizado'!$B$18+L41+M41` |
| D41 | Viagens extras (visita e monitoramento) | FÓRMULA | `=C41-B41` |
| E41 | Viagens extras (visita e monitoramento) | FÓRMULA | `=IF(B41=0,"",C41/B41-1)` |
| G41 | Viagens extras (visita e monitoramento) | FÓRMULA | `=SUMIF('1-ANTES'!$J$64:$J$85,$A41,'1-ANTES'!$C$64:$C$85)+SUMIF('2-DURANTE'!$J$58:$J$69,$A41,'2-DURANTE'!$C$58:$C$69)+SUMIF('3-APÓS'!$J$31:$J$39,$A41,'3-APÓS'!$C$31:$C$39)` |
| H41 | Viagens extras (visita e monitoramento) | FÓRMULA | `=SUMIF('1-ANTES'!$J$64:$J$85,$A41,'1-ANTES'!$D$64:$D$85)+SUMIF('2-DURANTE'!$J$58:$J$69,$A41,'2-DURANTE'!$D$58:$D$69)+SUMIF('3-APÓS'!$J$31:$J$39,$A41,'3-APÓS'!$D$31:$D$39)` |
| I41 | Viagens extras (visita e monitoramento) | FÓRMULA | `=SUMIF('1-ANTES'!$J$64:$J$85,$A41,'1-ANTES'!$E$64:$E$85)+SUMIF('2-DURANTE'!$J$58:$J$69,$A41,'2-DURANTE'!$E$58:$E$69)+SUMIF('3-APÓS'!$J$31:$J$39,$A41,'3-APÓS'!$E$31:$E$39)` |
| J41 | Viagens extras (visita e monitoramento) | FÓRMULA | `=SUMIF('1-ANTES'!$J$64:$J$85,$A41,'1-ANTES'!$F$64:$F$85)+SUMIF('2-DURANTE'!$J$58:$J$69,$A41,'2-DURANTE'!$F$58:$F$69)+SUMIF('3-APÓS'!$J$31:$J$39,$A41,'3-APÓS'!$F$31:$F$39)` |
| K41 | Viagens extras (visita e monitoramento) | FÓRMULA | `=SUMIF('1-ANTES'!$J$64:$J$85,$A41,'1-ANTES'!$G$64:$G$85)+SUMIF('2-DURANTE'!$J$58:$J$69,$A41,'2-DURANTE'!$G$58:$G$69)+SUMIF('3-APÓS'!$J$31:$J$39,$A41,'3-APÓS'!$G$31:$G$39)` |
| L41 | Viagens extras (visita e monitoramento) | FÓRMULA | `=SUMIF('1-ANTES'!$J$64:$J$85,$A41,'1-ANTES'!$H$64:$H$85)+SUMIF('2-DURANTE'!$J$58:$J$69,$A41,'2-DURANTE'!$H$58:$H$69)+SUMIF('3-APÓS'!$J$31:$J$39,$A41,'3-APÓS'!$H$31:$H$39)` |
| M41 | Viagens extras (visita e monitoramento) | FÓRMULA | `=SUMIF('1-ANTES'!$J$64:$J$85,$A41,'1-ANTES'!$I$64:$I$85)+SUMIF('2-DURANTE'!$J$58:$J$69,$A41,'2-DURANTE'!$I$58:$I$69)+SUMIF('3-APÓS'!$J$31:$J$39,$A41,'3-APÓS'!$I$31:$I$39)` |
| B42 | Combustível – gerador | FÓRMULA | `=SUM(G42:M42)` |
| C42 | Combustível – gerador | FÓRMULA | `=IF(N('Compras'!$I$36)>0,'Compras'!$I$36,IF('Diário de campo'!$J$26>0,'Diário de campo'!$J$26*'Parâmetros'!$B$6,G42*'Previsto x Realizado'!$B$15+H42*'Previsto x Realizado'!$B$16+I42*'Previsto x Realizado'!$B$17+J42*'Previsto x Realizado'!$B$18+K42*'Previsto x Realizado'!$B$18+L42+M42))` |
| D42 | Combustível – gerador | FÓRMULA | `=C42-B42` |
| E42 | Combustível – gerador | FÓRMULA | `=IF(B42=0,"",C42/B42-1)` |
| G42 | Combustível – gerador | FÓRMULA | `=SUMIF('1-ANTES'!$J$64:$J$85,$A42,'1-ANTES'!$C$64:$C$85)+SUMIF('2-DURANTE'!$J$58:$J$69,$A42,'2-DURANTE'!$C$58:$C$69)+SUMIF('3-APÓS'!$J$31:$J$39,$A42,'3-APÓS'!$C$31:$C$39)` |
| H42 | Combustível – gerador | FÓRMULA | `=SUMIF('1-ANTES'!$J$64:$J$85,$A42,'1-ANTES'!$D$64:$D$85)+SUMIF('2-DURANTE'!$J$58:$J$69,$A42,'2-DURANTE'!$D$58:$D$69)+SUMIF('3-APÓS'!$J$31:$J$39,$A42,'3-APÓS'!$D$31:$D$39)` |
| I42 | Combustível – gerador | FÓRMULA | `=SUMIF('1-ANTES'!$J$64:$J$85,$A42,'1-ANTES'!$E$64:$E$85)+SUMIF('2-DURANTE'!$J$58:$J$69,$A42,'2-DURANTE'!$E$58:$E$69)+SUMIF('3-APÓS'!$J$31:$J$39,$A42,'3-APÓS'!$E$31:$E$39)` |
| J42 | Combustível – gerador | FÓRMULA | `=SUMIF('1-ANTES'!$J$64:$J$85,$A42,'1-ANTES'!$F$64:$F$85)+SUMIF('2-DURANTE'!$J$58:$J$69,$A42,'2-DURANTE'!$F$58:$F$69)+SUMIF('3-APÓS'!$J$31:$J$39,$A42,'3-APÓS'!$F$31:$F$39)` |
| K42 | Combustível – gerador | FÓRMULA | `=SUMIF('1-ANTES'!$J$64:$J$85,$A42,'1-ANTES'!$G$64:$G$85)+SUMIF('2-DURANTE'!$J$58:$J$69,$A42,'2-DURANTE'!$G$58:$G$69)+SUMIF('3-APÓS'!$J$31:$J$39,$A42,'3-APÓS'!$G$31:$G$39)` |
| L42 | Combustível – gerador | FÓRMULA | `=SUMIF('1-ANTES'!$J$64:$J$85,$A42,'1-ANTES'!$H$64:$H$85)+SUMIF('2-DURANTE'!$J$58:$J$69,$A42,'2-DURANTE'!$H$58:$H$69)+SUMIF('3-APÓS'!$J$31:$J$39,$A42,'3-APÓS'!$H$31:$H$39)` |
| M42 | Combustível – gerador | FÓRMULA | `=SUMIF('1-ANTES'!$J$64:$J$85,$A42,'1-ANTES'!$I$64:$I$85)+SUMIF('2-DURANTE'!$J$58:$J$69,$A42,'2-DURANTE'!$I$58:$I$69)+SUMIF('3-APÓS'!$J$31:$J$39,$A42,'3-APÓS'!$I$31:$I$39)` |
| B43 | Gerador – depreciação, capital e manutenção | FÓRMULA | `=SUM(G43:M43)` |
| C43 | Gerador – depreciação, capital e manutenção | FÓRMULA | `=G43*'Previsto x Realizado'!$B$15+H43*'Previsto x Realizado'!$B$16+I43*'Previsto x Realizado'!$B$17+J43*'Previsto x Realizado'!$B$18+K43*'Previsto x Realizado'!$B$18+L43+M43` |
| D43 | Gerador – depreciação, capital e manutenção | FÓRMULA | `=C43-B43` |
| E43 | Gerador – depreciação, capital e manutenção | FÓRMULA | `=IF(B43=0,"",C43/B43-1)` |
| G43 | Gerador – depreciação, capital e manutenção | FÓRMULA | `=SUMIF('1-ANTES'!$J$64:$J$85,$A43,'1-ANTES'!$C$64:$C$85)+SUMIF('2-DURANTE'!$J$58:$J$69,$A43,'2-DURANTE'!$C$58:$C$69)+SUMIF('3-APÓS'!$J$31:$J$39,$A43,'3-APÓS'!$C$31:$C$39)` |
| H43 | Gerador – depreciação, capital e manutenção | FÓRMULA | `=SUMIF('1-ANTES'!$J$64:$J$85,$A43,'1-ANTES'!$D$64:$D$85)+SUMIF('2-DURANTE'!$J$58:$J$69,$A43,'2-DURANTE'!$D$58:$D$69)+SUMIF('3-APÓS'!$J$31:$J$39,$A43,'3-APÓS'!$D$31:$D$39)` |
| I43 | Gerador – depreciação, capital e manutenção | FÓRMULA | `=SUMIF('1-ANTES'!$J$64:$J$85,$A43,'1-ANTES'!$E$64:$E$85)+SUMIF('2-DURANTE'!$J$58:$J$69,$A43,'2-DURANTE'!$E$58:$E$69)+SUMIF('3-APÓS'!$J$31:$J$39,$A43,'3-APÓS'!$E$31:$E$39)` |
| J43 | Gerador – depreciação, capital e manutenção | FÓRMULA | `=SUMIF('1-ANTES'!$J$64:$J$85,$A43,'1-ANTES'!$F$64:$F$85)+SUMIF('2-DURANTE'!$J$58:$J$69,$A43,'2-DURANTE'!$F$58:$F$69)+SUMIF('3-APÓS'!$J$31:$J$39,$A43,'3-APÓS'!$F$31:$F$39)` |
| K43 | Gerador – depreciação, capital e manutenção | FÓRMULA | `=SUMIF('1-ANTES'!$J$64:$J$85,$A43,'1-ANTES'!$G$64:$G$85)+SUMIF('2-DURANTE'!$J$58:$J$69,$A43,'2-DURANTE'!$G$58:$G$69)+SUMIF('3-APÓS'!$J$31:$J$39,$A43,'3-APÓS'!$G$31:$G$39)` |
| L43 | Gerador – depreciação, capital e manutenção | FÓRMULA | `=SUMIF('1-ANTES'!$J$64:$J$85,$A43,'1-ANTES'!$H$64:$H$85)+SUMIF('2-DURANTE'!$J$58:$J$69,$A43,'2-DURANTE'!$H$58:$H$69)+SUMIF('3-APÓS'!$J$31:$J$39,$A43,'3-APÓS'!$H$31:$H$39)` |
| M43 | Gerador – depreciação, capital e manutenção | FÓRMULA | `=SUMIF('1-ANTES'!$J$64:$J$85,$A43,'1-ANTES'!$I$64:$I$85)+SUMIF('2-DURANTE'!$J$58:$J$69,$A43,'2-DURANTE'!$I$58:$I$69)+SUMIF('3-APÓS'!$J$31:$J$39,$A43,'3-APÓS'!$I$31:$I$39)` |
| B44 | Energia elétrica (rede) | FÓRMULA | `=SUM(G44:M44)` |
| C44 | Energia elétrica (rede) | FÓRMULA | `=G44*'Previsto x Realizado'!$B$15+H44*'Previsto x Realizado'!$B$16+I44*'Previsto x Realizado'!$B$17+J44*'Previsto x Realizado'!$B$18+K44*'Previsto x Realizado'!$B$18+L44+M44` |
| D44 | Energia elétrica (rede) | FÓRMULA | `=C44-B44` |
| E44 | Energia elétrica (rede) | FÓRMULA | `=IF(B44=0,"",C44/B44-1)` |
| G44 | Energia elétrica (rede) | FÓRMULA | `=SUMIF('1-ANTES'!$J$64:$J$85,$A44,'1-ANTES'!$C$64:$C$85)+SUMIF('2-DURANTE'!$J$58:$J$69,$A44,'2-DURANTE'!$C$58:$C$69)+SUMIF('3-APÓS'!$J$31:$J$39,$A44,'3-APÓS'!$C$31:$C$39)` |
| H44 | Energia elétrica (rede) | FÓRMULA | `=SUMIF('1-ANTES'!$J$64:$J$85,$A44,'1-ANTES'!$D$64:$D$85)+SUMIF('2-DURANTE'!$J$58:$J$69,$A44,'2-DURANTE'!$D$58:$D$69)+SUMIF('3-APÓS'!$J$31:$J$39,$A44,'3-APÓS'!$D$31:$D$39)` |
| I44 | Energia elétrica (rede) | FÓRMULA | `=SUMIF('1-ANTES'!$J$64:$J$85,$A44,'1-ANTES'!$E$64:$E$85)+SUMIF('2-DURANTE'!$J$58:$J$69,$A44,'2-DURANTE'!$E$58:$E$69)+SUMIF('3-APÓS'!$J$31:$J$39,$A44,'3-APÓS'!$E$31:$E$39)` |
| J44 | Energia elétrica (rede) | FÓRMULA | `=SUMIF('1-ANTES'!$J$64:$J$85,$A44,'1-ANTES'!$F$64:$F$85)+SUMIF('2-DURANTE'!$J$58:$J$69,$A44,'2-DURANTE'!$F$58:$F$69)+SUMIF('3-APÓS'!$J$31:$J$39,$A44,'3-APÓS'!$F$31:$F$39)` |
| K44 | Energia elétrica (rede) | FÓRMULA | `=SUMIF('1-ANTES'!$J$64:$J$85,$A44,'1-ANTES'!$G$64:$G$85)+SUMIF('2-DURANTE'!$J$58:$J$69,$A44,'2-DURANTE'!$G$58:$G$69)+SUMIF('3-APÓS'!$J$31:$J$39,$A44,'3-APÓS'!$G$31:$G$39)` |
| L44 | Energia elétrica (rede) | FÓRMULA | `=SUMIF('1-ANTES'!$J$64:$J$85,$A44,'1-ANTES'!$H$64:$H$85)+SUMIF('2-DURANTE'!$J$58:$J$69,$A44,'2-DURANTE'!$H$58:$H$69)+SUMIF('3-APÓS'!$J$31:$J$39,$A44,'3-APÓS'!$H$31:$H$39)` |
| M44 | Energia elétrica (rede) | FÓRMULA | `=SUMIF('1-ANTES'!$J$64:$J$85,$A44,'1-ANTES'!$I$64:$I$85)+SUMIF('2-DURANTE'!$J$58:$J$69,$A44,'2-DURANTE'!$I$58:$I$69)+SUMIF('3-APÓS'!$J$31:$J$39,$A44,'3-APÓS'!$I$31:$I$39)` |
| B45 | Drones – depreciação e capital | FÓRMULA | `=SUM(G45:M45)` |
| C45 | Drones – depreciação e capital | FÓRMULA | `=G45*'Previsto x Realizado'!$B$15+H45*'Previsto x Realizado'!$B$16+I45*'Previsto x Realizado'!$B$17+J45*'Previsto x Realizado'!$B$18+K45*'Previsto x Realizado'!$B$18+L45+M45` |
| D45 | Drones – depreciação e capital | FÓRMULA | `=C45-B45` |
| E45 | Drones – depreciação e capital | FÓRMULA | `=IF(B45=0,"",C45/B45-1)` |
| G45 | Drones – depreciação e capital | FÓRMULA | `=SUMIF('1-ANTES'!$J$64:$J$85,$A45,'1-ANTES'!$C$64:$C$85)+SUMIF('2-DURANTE'!$J$58:$J$69,$A45,'2-DURANTE'!$C$58:$C$69)+SUMIF('3-APÓS'!$J$31:$J$39,$A45,'3-APÓS'!$C$31:$C$39)` |
| H45 | Drones – depreciação e capital | FÓRMULA | `=SUMIF('1-ANTES'!$J$64:$J$85,$A45,'1-ANTES'!$D$64:$D$85)+SUMIF('2-DURANTE'!$J$58:$J$69,$A45,'2-DURANTE'!$D$58:$D$69)+SUMIF('3-APÓS'!$J$31:$J$39,$A45,'3-APÓS'!$D$31:$D$39)` |
| I45 | Drones – depreciação e capital | FÓRMULA | `=SUMIF('1-ANTES'!$J$64:$J$85,$A45,'1-ANTES'!$E$64:$E$85)+SUMIF('2-DURANTE'!$J$58:$J$69,$A45,'2-DURANTE'!$E$58:$E$69)+SUMIF('3-APÓS'!$J$31:$J$39,$A45,'3-APÓS'!$E$31:$E$39)` |
| J45 | Drones – depreciação e capital | FÓRMULA | `=SUMIF('1-ANTES'!$J$64:$J$85,$A45,'1-ANTES'!$F$64:$F$85)+SUMIF('2-DURANTE'!$J$58:$J$69,$A45,'2-DURANTE'!$F$58:$F$69)+SUMIF('3-APÓS'!$J$31:$J$39,$A45,'3-APÓS'!$F$31:$F$39)` |
| K45 | Drones – depreciação e capital | FÓRMULA | `=SUMIF('1-ANTES'!$J$64:$J$85,$A45,'1-ANTES'!$G$64:$G$85)+SUMIF('2-DURANTE'!$J$58:$J$69,$A45,'2-DURANTE'!$G$58:$G$69)+SUMIF('3-APÓS'!$J$31:$J$39,$A45,'3-APÓS'!$G$31:$G$39)` |
| L45 | Drones – depreciação e capital | FÓRMULA | `=SUMIF('1-ANTES'!$J$64:$J$85,$A45,'1-ANTES'!$H$64:$H$85)+SUMIF('2-DURANTE'!$J$58:$J$69,$A45,'2-DURANTE'!$H$58:$H$69)+SUMIF('3-APÓS'!$J$31:$J$39,$A45,'3-APÓS'!$H$31:$H$39)` |
| M45 | Drones – depreciação e capital | FÓRMULA | `=SUMIF('1-ANTES'!$J$64:$J$85,$A45,'1-ANTES'!$I$64:$I$85)+SUMIF('2-DURANTE'!$J$58:$J$69,$A45,'2-DURANTE'!$I$58:$I$69)+SUMIF('3-APÓS'!$J$31:$J$39,$A45,'3-APÓS'!$I$31:$I$39)` |
| B46 | Drones – manutenção e consumíveis | FÓRMULA | `=SUM(G46:M46)` |
| C46 | Drones – manutenção e consumíveis | FÓRMULA | `=G46*'Previsto x Realizado'!$B$15+H46*'Previsto x Realizado'!$B$16+I46*'Previsto x Realizado'!$B$17+J46*'Previsto x Realizado'!$B$18+K46*'Previsto x Realizado'!$B$18+L46+M46` |
| D46 | Drones – manutenção e consumíveis | FÓRMULA | `=C46-B46` |
| E46 | Drones – manutenção e consumíveis | FÓRMULA | `=IF(B46=0,"",C46/B46-1)` |
| G46 | Drones – manutenção e consumíveis | FÓRMULA | `=SUMIF('1-ANTES'!$J$64:$J$85,$A46,'1-ANTES'!$C$64:$C$85)+SUMIF('2-DURANTE'!$J$58:$J$69,$A46,'2-DURANTE'!$C$58:$C$69)+SUMIF('3-APÓS'!$J$31:$J$39,$A46,'3-APÓS'!$C$31:$C$39)` |
| H46 | Drones – manutenção e consumíveis | FÓRMULA | `=SUMIF('1-ANTES'!$J$64:$J$85,$A46,'1-ANTES'!$D$64:$D$85)+SUMIF('2-DURANTE'!$J$58:$J$69,$A46,'2-DURANTE'!$D$58:$D$69)+SUMIF('3-APÓS'!$J$31:$J$39,$A46,'3-APÓS'!$D$31:$D$39)` |
| I46 | Drones – manutenção e consumíveis | FÓRMULA | `=SUMIF('1-ANTES'!$J$64:$J$85,$A46,'1-ANTES'!$E$64:$E$85)+SUMIF('2-DURANTE'!$J$58:$J$69,$A46,'2-DURANTE'!$E$58:$E$69)+SUMIF('3-APÓS'!$J$31:$J$39,$A46,'3-APÓS'!$E$31:$E$39)` |
| J46 | Drones – manutenção e consumíveis | FÓRMULA | `=SUMIF('1-ANTES'!$J$64:$J$85,$A46,'1-ANTES'!$F$64:$F$85)+SUMIF('2-DURANTE'!$J$58:$J$69,$A46,'2-DURANTE'!$F$58:$F$69)+SUMIF('3-APÓS'!$J$31:$J$39,$A46,'3-APÓS'!$F$31:$F$39)` |
| K46 | Drones – manutenção e consumíveis | FÓRMULA | `=SUMIF('1-ANTES'!$J$64:$J$85,$A46,'1-ANTES'!$G$64:$G$85)+SUMIF('2-DURANTE'!$J$58:$J$69,$A46,'2-DURANTE'!$G$58:$G$69)+SUMIF('3-APÓS'!$J$31:$J$39,$A46,'3-APÓS'!$G$31:$G$39)` |
| L46 | Drones – manutenção e consumíveis | FÓRMULA | `=SUMIF('1-ANTES'!$J$64:$J$85,$A46,'1-ANTES'!$H$64:$H$85)+SUMIF('2-DURANTE'!$J$58:$J$69,$A46,'2-DURANTE'!$H$58:$H$69)+SUMIF('3-APÓS'!$J$31:$J$39,$A46,'3-APÓS'!$H$31:$H$39)` |
| M46 | Drones – manutenção e consumíveis | FÓRMULA | `=SUMIF('1-ANTES'!$J$64:$J$85,$A46,'1-ANTES'!$I$64:$I$85)+SUMIF('2-DURANTE'!$J$58:$J$69,$A46,'2-DURANTE'!$I$58:$I$69)+SUMIF('3-APÓS'!$J$31:$J$39,$A46,'3-APÓS'!$I$31:$I$39)` |
| B47 | Drones – seguro e reserva de acidentes | FÓRMULA | `=SUM(G47:M47)` |
| C47 | Drones – seguro e reserva de acidentes | FÓRMULA | `=G47*'Previsto x Realizado'!$B$15+H47*'Previsto x Realizado'!$B$16+I47*'Previsto x Realizado'!$B$17+J47*'Previsto x Realizado'!$B$18+K47*'Previsto x Realizado'!$B$18+L47+M47` |
| D47 | Drones – seguro e reserva de acidentes | FÓRMULA | `=C47-B47` |
| E47 | Drones – seguro e reserva de acidentes | FÓRMULA | `=IF(B47=0,"",C47/B47-1)` |
| G47 | Drones – seguro e reserva de acidentes | FÓRMULA | `=SUMIF('1-ANTES'!$J$64:$J$85,$A47,'1-ANTES'!$C$64:$C$85)+SUMIF('2-DURANTE'!$J$58:$J$69,$A47,'2-DURANTE'!$C$58:$C$69)+SUMIF('3-APÓS'!$J$31:$J$39,$A47,'3-APÓS'!$C$31:$C$39)` |
| H47 | Drones – seguro e reserva de acidentes | FÓRMULA | `=SUMIF('1-ANTES'!$J$64:$J$85,$A47,'1-ANTES'!$D$64:$D$85)+SUMIF('2-DURANTE'!$J$58:$J$69,$A47,'2-DURANTE'!$D$58:$D$69)+SUMIF('3-APÓS'!$J$31:$J$39,$A47,'3-APÓS'!$D$31:$D$39)` |
| I47 | Drones – seguro e reserva de acidentes | FÓRMULA | `=SUMIF('1-ANTES'!$J$64:$J$85,$A47,'1-ANTES'!$E$64:$E$85)+SUMIF('2-DURANTE'!$J$58:$J$69,$A47,'2-DURANTE'!$E$58:$E$69)+SUMIF('3-APÓS'!$J$31:$J$39,$A47,'3-APÓS'!$E$31:$E$39)` |
| J47 | Drones – seguro e reserva de acidentes | FÓRMULA | `=SUMIF('1-ANTES'!$J$64:$J$85,$A47,'1-ANTES'!$F$64:$F$85)+SUMIF('2-DURANTE'!$J$58:$J$69,$A47,'2-DURANTE'!$F$58:$F$69)+SUMIF('3-APÓS'!$J$31:$J$39,$A47,'3-APÓS'!$F$31:$F$39)` |
| K47 | Drones – seguro e reserva de acidentes | FÓRMULA | `=SUMIF('1-ANTES'!$J$64:$J$85,$A47,'1-ANTES'!$G$64:$G$85)+SUMIF('2-DURANTE'!$J$58:$J$69,$A47,'2-DURANTE'!$G$58:$G$69)+SUMIF('3-APÓS'!$J$31:$J$39,$A47,'3-APÓS'!$G$31:$G$39)` |
| L47 | Drones – seguro e reserva de acidentes | FÓRMULA | `=SUMIF('1-ANTES'!$J$64:$J$85,$A47,'1-ANTES'!$H$64:$H$85)+SUMIF('2-DURANTE'!$J$58:$J$69,$A47,'2-DURANTE'!$H$58:$H$69)+SUMIF('3-APÓS'!$J$31:$J$39,$A47,'3-APÓS'!$H$31:$H$39)` |
| M47 | Drones – seguro e reserva de acidentes | FÓRMULA | `=SUMIF('1-ANTES'!$J$64:$J$85,$A47,'1-ANTES'!$I$64:$I$85)+SUMIF('2-DURANTE'!$J$58:$J$69,$A47,'2-DURANTE'!$I$58:$I$69)+SUMIF('3-APÓS'!$J$31:$J$39,$A47,'3-APÓS'!$I$31:$I$39)` |
| B48 | Baterias (desgaste por ciclo) | FÓRMULA | `=SUM(G48:M48)` |
| C48 | Baterias (desgaste por ciclo) | FÓRMULA | `=G48*'Previsto x Realizado'!$B$15+H48*'Previsto x Realizado'!$B$16+I48*'Previsto x Realizado'!$B$17+J48*'Previsto x Realizado'!$B$18+K48*'Previsto x Realizado'!$B$18+L48+M48` |
| D48 | Baterias (desgaste por ciclo) | FÓRMULA | `=C48-B48` |
| E48 | Baterias (desgaste por ciclo) | FÓRMULA | `=IF(B48=0,"",C48/B48-1)` |
| G48 | Baterias (desgaste por ciclo) | FÓRMULA | `=SUMIF('1-ANTES'!$J$64:$J$85,$A48,'1-ANTES'!$C$64:$C$85)+SUMIF('2-DURANTE'!$J$58:$J$69,$A48,'2-DURANTE'!$C$58:$C$69)+SUMIF('3-APÓS'!$J$31:$J$39,$A48,'3-APÓS'!$C$31:$C$39)` |
| H48 | Baterias (desgaste por ciclo) | FÓRMULA | `=SUMIF('1-ANTES'!$J$64:$J$85,$A48,'1-ANTES'!$D$64:$D$85)+SUMIF('2-DURANTE'!$J$58:$J$69,$A48,'2-DURANTE'!$D$58:$D$69)+SUMIF('3-APÓS'!$J$31:$J$39,$A48,'3-APÓS'!$D$31:$D$39)` |
| I48 | Baterias (desgaste por ciclo) | FÓRMULA | `=SUMIF('1-ANTES'!$J$64:$J$85,$A48,'1-ANTES'!$E$64:$E$85)+SUMIF('2-DURANTE'!$J$58:$J$69,$A48,'2-DURANTE'!$E$58:$E$69)+SUMIF('3-APÓS'!$J$31:$J$39,$A48,'3-APÓS'!$E$31:$E$39)` |
| J48 | Baterias (desgaste por ciclo) | FÓRMULA | `=SUMIF('1-ANTES'!$J$64:$J$85,$A48,'1-ANTES'!$F$64:$F$85)+SUMIF('2-DURANTE'!$J$58:$J$69,$A48,'2-DURANTE'!$F$58:$F$69)+SUMIF('3-APÓS'!$J$31:$J$39,$A48,'3-APÓS'!$F$31:$F$39)` |
| K48 | Baterias (desgaste por ciclo) | FÓRMULA | `=SUMIF('1-ANTES'!$J$64:$J$85,$A48,'1-ANTES'!$G$64:$G$85)+SUMIF('2-DURANTE'!$J$58:$J$69,$A48,'2-DURANTE'!$G$58:$G$69)+SUMIF('3-APÓS'!$J$31:$J$39,$A48,'3-APÓS'!$G$31:$G$39)` |
| L48 | Baterias (desgaste por ciclo) | FÓRMULA | `=SUMIF('1-ANTES'!$J$64:$J$85,$A48,'1-ANTES'!$H$64:$H$85)+SUMIF('2-DURANTE'!$J$58:$J$69,$A48,'2-DURANTE'!$H$58:$H$69)+SUMIF('3-APÓS'!$J$31:$J$39,$A48,'3-APÓS'!$H$31:$H$39)` |
| M48 | Baterias (desgaste por ciclo) | FÓRMULA | `=SUMIF('1-ANTES'!$J$64:$J$85,$A48,'1-ANTES'!$I$64:$I$85)+SUMIF('2-DURANTE'!$J$58:$J$69,$A48,'2-DURANTE'!$I$58:$I$69)+SUMIF('3-APÓS'!$J$31:$J$39,$A48,'3-APÓS'!$I$31:$I$39)` |
| B49 | EPIs | FÓRMULA | `=SUM(G49:M49)` |
| C49 | EPIs | FÓRMULA | `=IF(N('Compras'!$I$37)>0,'Compras'!$I$37,G49*'Previsto x Realizado'!$B$15+H49*'Previsto x Realizado'!$B$16+I49*'Previsto x Realizado'!$B$17+J49*'Previsto x Realizado'!$B$18+K49*'Previsto x Realizado'!$B$18+L49+M49)` |
| D49 | EPIs | FÓRMULA | `=C49-B49` |
| E49 | EPIs | FÓRMULA | `=IF(B49=0,"",C49/B49-1)` |
| G49 | EPIs | FÓRMULA | `=SUMIF('1-ANTES'!$J$64:$J$85,$A49,'1-ANTES'!$C$64:$C$85)+SUMIF('2-DURANTE'!$J$58:$J$69,$A49,'2-DURANTE'!$C$58:$C$69)+SUMIF('3-APÓS'!$J$31:$J$39,$A49,'3-APÓS'!$C$31:$C$39)` |
| H49 | EPIs | FÓRMULA | `=SUMIF('1-ANTES'!$J$64:$J$85,$A49,'1-ANTES'!$D$64:$D$85)+SUMIF('2-DURANTE'!$J$58:$J$69,$A49,'2-DURANTE'!$D$58:$D$69)+SUMIF('3-APÓS'!$J$31:$J$39,$A49,'3-APÓS'!$D$31:$D$39)` |
| I49 | EPIs | FÓRMULA | `=SUMIF('1-ANTES'!$J$64:$J$85,$A49,'1-ANTES'!$E$64:$E$85)+SUMIF('2-DURANTE'!$J$58:$J$69,$A49,'2-DURANTE'!$E$58:$E$69)+SUMIF('3-APÓS'!$J$31:$J$39,$A49,'3-APÓS'!$E$31:$E$39)` |
| J49 | EPIs | FÓRMULA | `=SUMIF('1-ANTES'!$J$64:$J$85,$A49,'1-ANTES'!$F$64:$F$85)+SUMIF('2-DURANTE'!$J$58:$J$69,$A49,'2-DURANTE'!$F$58:$F$69)+SUMIF('3-APÓS'!$J$31:$J$39,$A49,'3-APÓS'!$F$31:$F$39)` |
| K49 | EPIs | FÓRMULA | `=SUMIF('1-ANTES'!$J$64:$J$85,$A49,'1-ANTES'!$G$64:$G$85)+SUMIF('2-DURANTE'!$J$58:$J$69,$A49,'2-DURANTE'!$G$58:$G$69)+SUMIF('3-APÓS'!$J$31:$J$39,$A49,'3-APÓS'!$G$31:$G$39)` |
| L49 | EPIs | FÓRMULA | `=SUMIF('1-ANTES'!$J$64:$J$85,$A49,'1-ANTES'!$H$64:$H$85)+SUMIF('2-DURANTE'!$J$58:$J$69,$A49,'2-DURANTE'!$H$58:$H$69)+SUMIF('3-APÓS'!$J$31:$J$39,$A49,'3-APÓS'!$H$31:$H$39)` |
| M49 | EPIs | FÓRMULA | `=SUMIF('1-ANTES'!$J$64:$J$85,$A49,'1-ANTES'!$I$64:$I$85)+SUMIF('2-DURANTE'!$J$58:$J$69,$A49,'2-DURANTE'!$I$58:$I$69)+SUMIF('3-APÓS'!$J$31:$J$39,$A49,'3-APÓS'!$I$31:$I$39)` |
| B50 | Equipamentos de apoio | FÓRMULA | `=SUM(G50:M50)` |
| C50 | Equipamentos de apoio | FÓRMULA | `=G50*'Previsto x Realizado'!$B$15+H50*'Previsto x Realizado'!$B$16+I50*'Previsto x Realizado'!$B$17+J50*'Previsto x Realizado'!$B$18+K50*'Previsto x Realizado'!$B$18+L50+M50` |
| D50 | Equipamentos de apoio | FÓRMULA | `=C50-B50` |
| E50 | Equipamentos de apoio | FÓRMULA | `=IF(B50=0,"",C50/B50-1)` |
| G50 | Equipamentos de apoio | FÓRMULA | `=SUMIF('1-ANTES'!$J$64:$J$85,$A50,'1-ANTES'!$C$64:$C$85)+SUMIF('2-DURANTE'!$J$58:$J$69,$A50,'2-DURANTE'!$C$58:$C$69)+SUMIF('3-APÓS'!$J$31:$J$39,$A50,'3-APÓS'!$C$31:$C$39)` |
| H50 | Equipamentos de apoio | FÓRMULA | `=SUMIF('1-ANTES'!$J$64:$J$85,$A50,'1-ANTES'!$D$64:$D$85)+SUMIF('2-DURANTE'!$J$58:$J$69,$A50,'2-DURANTE'!$D$58:$D$69)+SUMIF('3-APÓS'!$J$31:$J$39,$A50,'3-APÓS'!$D$31:$D$39)` |
| I50 | Equipamentos de apoio | FÓRMULA | `=SUMIF('1-ANTES'!$J$64:$J$85,$A50,'1-ANTES'!$E$64:$E$85)+SUMIF('2-DURANTE'!$J$58:$J$69,$A50,'2-DURANTE'!$E$58:$E$69)+SUMIF('3-APÓS'!$J$31:$J$39,$A50,'3-APÓS'!$E$31:$E$39)` |
| J50 | Equipamentos de apoio | FÓRMULA | `=SUMIF('1-ANTES'!$J$64:$J$85,$A50,'1-ANTES'!$F$64:$F$85)+SUMIF('2-DURANTE'!$J$58:$J$69,$A50,'2-DURANTE'!$F$58:$F$69)+SUMIF('3-APÓS'!$J$31:$J$39,$A50,'3-APÓS'!$F$31:$F$39)` |
| K50 | Equipamentos de apoio | FÓRMULA | `=SUMIF('1-ANTES'!$J$64:$J$85,$A50,'1-ANTES'!$G$64:$G$85)+SUMIF('2-DURANTE'!$J$58:$J$69,$A50,'2-DURANTE'!$G$58:$G$69)+SUMIF('3-APÓS'!$J$31:$J$39,$A50,'3-APÓS'!$G$31:$G$39)` |
| L50 | Equipamentos de apoio | FÓRMULA | `=SUMIF('1-ANTES'!$J$64:$J$85,$A50,'1-ANTES'!$H$64:$H$85)+SUMIF('2-DURANTE'!$J$58:$J$69,$A50,'2-DURANTE'!$H$58:$H$69)+SUMIF('3-APÓS'!$J$31:$J$39,$A50,'3-APÓS'!$H$31:$H$39)` |
| M50 | Equipamentos de apoio | FÓRMULA | `=SUMIF('1-ANTES'!$J$64:$J$85,$A50,'1-ANTES'!$I$64:$I$85)+SUMIF('2-DURANTE'!$J$58:$J$69,$A50,'2-DURANTE'!$I$58:$I$69)+SUMIF('3-APÓS'!$J$31:$J$39,$A50,'3-APÓS'!$I$31:$I$39)` |
| B51 | Água, produtos e embalagens | FÓRMULA | `=SUM(G51:M51)` |
| C51 | Água, produtos e embalagens | FÓRMULA | `=IF(N('Compras'!$I$38)>0,'Compras'!$I$38,G51*'Previsto x Realizado'!$B$15+H51*'Previsto x Realizado'!$B$16+I51*'Previsto x Realizado'!$B$17+J51*'Previsto x Realizado'!$B$18+K51*'Previsto x Realizado'!$B$18+L51+M51)` |
| D51 | Água, produtos e embalagens | FÓRMULA | `=C51-B51` |
| E51 | Água, produtos e embalagens | FÓRMULA | `=IF(B51=0,"",C51/B51-1)` |
| G51 | Água, produtos e embalagens | FÓRMULA | `=SUMIF('1-ANTES'!$J$64:$J$85,$A51,'1-ANTES'!$C$64:$C$85)+SUMIF('2-DURANTE'!$J$58:$J$69,$A51,'2-DURANTE'!$C$58:$C$69)+SUMIF('3-APÓS'!$J$31:$J$39,$A51,'3-APÓS'!$C$31:$C$39)` |
| H51 | Água, produtos e embalagens | FÓRMULA | `=SUMIF('1-ANTES'!$J$64:$J$85,$A51,'1-ANTES'!$D$64:$D$85)+SUMIF('2-DURANTE'!$J$58:$J$69,$A51,'2-DURANTE'!$D$58:$D$69)+SUMIF('3-APÓS'!$J$31:$J$39,$A51,'3-APÓS'!$D$31:$D$39)` |
| I51 | Água, produtos e embalagens | FÓRMULA | `=SUMIF('1-ANTES'!$J$64:$J$85,$A51,'1-ANTES'!$E$64:$E$85)+SUMIF('2-DURANTE'!$J$58:$J$69,$A51,'2-DURANTE'!$E$58:$E$69)+SUMIF('3-APÓS'!$J$31:$J$39,$A51,'3-APÓS'!$E$31:$E$39)` |
| J51 | Água, produtos e embalagens | FÓRMULA | `=SUMIF('1-ANTES'!$J$64:$J$85,$A51,'1-ANTES'!$F$64:$F$85)+SUMIF('2-DURANTE'!$J$58:$J$69,$A51,'2-DURANTE'!$F$58:$F$69)+SUMIF('3-APÓS'!$J$31:$J$39,$A51,'3-APÓS'!$F$31:$F$39)` |
| K51 | Água, produtos e embalagens | FÓRMULA | `=SUMIF('1-ANTES'!$J$64:$J$85,$A51,'1-ANTES'!$G$64:$G$85)+SUMIF('2-DURANTE'!$J$58:$J$69,$A51,'2-DURANTE'!$G$58:$G$69)+SUMIF('3-APÓS'!$J$31:$J$39,$A51,'3-APÓS'!$G$31:$G$39)` |
| L51 | Água, produtos e embalagens | FÓRMULA | `=SUMIF('1-ANTES'!$J$64:$J$85,$A51,'1-ANTES'!$H$64:$H$85)+SUMIF('2-DURANTE'!$J$58:$J$69,$A51,'2-DURANTE'!$H$58:$H$69)+SUMIF('3-APÓS'!$J$31:$J$39,$A51,'3-APÓS'!$H$31:$H$39)` |
| M51 | Água, produtos e embalagens | FÓRMULA | `=SUMIF('1-ANTES'!$J$64:$J$85,$A51,'1-ANTES'!$I$64:$I$85)+SUMIF('2-DURANTE'!$J$58:$J$69,$A51,'2-DURANTE'!$I$58:$I$69)+SUMIF('3-APÓS'!$J$31:$J$39,$A51,'3-APÓS'!$I$31:$I$39)` |
| B52 | Taxas, ART e documentos | FÓRMULA | `=SUM(G52:M52)` |
| C52 | Taxas, ART e documentos | FÓRMULA | `=G52*'Previsto x Realizado'!$B$15+H52*'Previsto x Realizado'!$B$16+I52*'Previsto x Realizado'!$B$17+J52*'Previsto x Realizado'!$B$18+K52*'Previsto x Realizado'!$B$18+L52+M52` |
| D52 | Taxas, ART e documentos | FÓRMULA | `=C52-B52` |
| E52 | Taxas, ART e documentos | FÓRMULA | `=IF(B52=0,"",C52/B52-1)` |
| G52 | Taxas, ART e documentos | FÓRMULA | `=SUMIF('1-ANTES'!$J$64:$J$85,$A52,'1-ANTES'!$C$64:$C$85)+SUMIF('2-DURANTE'!$J$58:$J$69,$A52,'2-DURANTE'!$C$58:$C$69)+SUMIF('3-APÓS'!$J$31:$J$39,$A52,'3-APÓS'!$C$31:$C$39)` |
| H52 | Taxas, ART e documentos | FÓRMULA | `=SUMIF('1-ANTES'!$J$64:$J$85,$A52,'1-ANTES'!$D$64:$D$85)+SUMIF('2-DURANTE'!$J$58:$J$69,$A52,'2-DURANTE'!$D$58:$D$69)+SUMIF('3-APÓS'!$J$31:$J$39,$A52,'3-APÓS'!$D$31:$D$39)` |
| I52 | Taxas, ART e documentos | FÓRMULA | `=SUMIF('1-ANTES'!$J$64:$J$85,$A52,'1-ANTES'!$E$64:$E$85)+SUMIF('2-DURANTE'!$J$58:$J$69,$A52,'2-DURANTE'!$E$58:$E$69)+SUMIF('3-APÓS'!$J$31:$J$39,$A52,'3-APÓS'!$E$31:$E$39)` |
| J52 | Taxas, ART e documentos | FÓRMULA | `=SUMIF('1-ANTES'!$J$64:$J$85,$A52,'1-ANTES'!$F$64:$F$85)+SUMIF('2-DURANTE'!$J$58:$J$69,$A52,'2-DURANTE'!$F$58:$F$69)+SUMIF('3-APÓS'!$J$31:$J$39,$A52,'3-APÓS'!$F$31:$F$39)` |
| K52 | Taxas, ART e documentos | FÓRMULA | `=SUMIF('1-ANTES'!$J$64:$J$85,$A52,'1-ANTES'!$G$64:$G$85)+SUMIF('2-DURANTE'!$J$58:$J$69,$A52,'2-DURANTE'!$G$58:$G$69)+SUMIF('3-APÓS'!$J$31:$J$39,$A52,'3-APÓS'!$G$31:$G$39)` |
| L52 | Taxas, ART e documentos | FÓRMULA | `=SUMIF('1-ANTES'!$J$64:$J$85,$A52,'1-ANTES'!$H$64:$H$85)+SUMIF('2-DURANTE'!$J$58:$J$69,$A52,'2-DURANTE'!$H$58:$H$69)+SUMIF('3-APÓS'!$J$31:$J$39,$A52,'3-APÓS'!$H$31:$H$39)` |
| M52 | Taxas, ART e documentos | FÓRMULA | `=SUMIF('1-ANTES'!$J$64:$J$85,$A52,'1-ANTES'!$I$64:$I$85)+SUMIF('2-DURANTE'!$J$58:$J$69,$A52,'2-DURANTE'!$I$58:$I$69)+SUMIF('3-APÓS'!$J$31:$J$39,$A52,'3-APÓS'!$I$31:$I$39)` |
| B53 | Mapeamento e monitoramento | FÓRMULA | `=SUM(G53:M53)` |
| C53 | Mapeamento e monitoramento | FÓRMULA | `=G53*'Previsto x Realizado'!$B$15+H53*'Previsto x Realizado'!$B$16+I53*'Previsto x Realizado'!$B$17+J53*'Previsto x Realizado'!$B$18+K53*'Previsto x Realizado'!$B$18+L53+M53` |
| D53 | Mapeamento e monitoramento | FÓRMULA | `=C53-B53` |
| E53 | Mapeamento e monitoramento | FÓRMULA | `=IF(B53=0,"",C53/B53-1)` |
| G53 | Mapeamento e monitoramento | FÓRMULA | `=SUMIF('1-ANTES'!$J$64:$J$85,$A53,'1-ANTES'!$C$64:$C$85)+SUMIF('2-DURANTE'!$J$58:$J$69,$A53,'2-DURANTE'!$C$58:$C$69)+SUMIF('3-APÓS'!$J$31:$J$39,$A53,'3-APÓS'!$C$31:$C$39)` |
| H53 | Mapeamento e monitoramento | FÓRMULA | `=SUMIF('1-ANTES'!$J$64:$J$85,$A53,'1-ANTES'!$D$64:$D$85)+SUMIF('2-DURANTE'!$J$58:$J$69,$A53,'2-DURANTE'!$D$58:$D$69)+SUMIF('3-APÓS'!$J$31:$J$39,$A53,'3-APÓS'!$D$31:$D$39)` |
| I53 | Mapeamento e monitoramento | FÓRMULA | `=SUMIF('1-ANTES'!$J$64:$J$85,$A53,'1-ANTES'!$E$64:$E$85)+SUMIF('2-DURANTE'!$J$58:$J$69,$A53,'2-DURANTE'!$E$58:$E$69)+SUMIF('3-APÓS'!$J$31:$J$39,$A53,'3-APÓS'!$E$31:$E$39)` |
| J53 | Mapeamento e monitoramento | FÓRMULA | `=SUMIF('1-ANTES'!$J$64:$J$85,$A53,'1-ANTES'!$F$64:$F$85)+SUMIF('2-DURANTE'!$J$58:$J$69,$A53,'2-DURANTE'!$F$58:$F$69)+SUMIF('3-APÓS'!$J$31:$J$39,$A53,'3-APÓS'!$F$31:$F$39)` |
| K53 | Mapeamento e monitoramento | FÓRMULA | `=SUMIF('1-ANTES'!$J$64:$J$85,$A53,'1-ANTES'!$G$64:$G$85)+SUMIF('2-DURANTE'!$J$58:$J$69,$A53,'2-DURANTE'!$G$58:$G$69)+SUMIF('3-APÓS'!$J$31:$J$39,$A53,'3-APÓS'!$G$31:$G$39)` |
| L53 | Mapeamento e monitoramento | FÓRMULA | `=SUMIF('1-ANTES'!$J$64:$J$85,$A53,'1-ANTES'!$H$64:$H$85)+SUMIF('2-DURANTE'!$J$58:$J$69,$A53,'2-DURANTE'!$H$58:$H$69)+SUMIF('3-APÓS'!$J$31:$J$39,$A53,'3-APÓS'!$H$31:$H$39)` |
| M53 | Mapeamento e monitoramento | FÓRMULA | `=SUMIF('1-ANTES'!$J$64:$J$85,$A53,'1-ANTES'!$I$64:$I$85)+SUMIF('2-DURANTE'!$J$58:$J$69,$A53,'2-DURANTE'!$I$58:$I$69)+SUMIF('3-APÓS'!$J$31:$J$39,$A53,'3-APÓS'!$I$31:$I$39)` |
| B54 | Materiais de limpeza dos drones | FÓRMULA | `=SUM(G54:M54)` |
| C54 | Materiais de limpeza dos drones | FÓRMULA | `=IF('Compras'!$G$30>0,'Compras'!$G$30,G54*'Previsto x Realizado'!$B$15+H54*'Previsto x Realizado'!$B$16+I54*'Previsto x Realizado'!$B$17+J54*'Previsto x Realizado'!$B$18+K54*'Previsto x Realizado'!$B$18+L54+M54)` |
| D54 | Materiais de limpeza dos drones | FÓRMULA | `=C54-B54` |
| E54 | Materiais de limpeza dos drones | FÓRMULA | `=IF(B54=0,"",C54/B54-1)` |
| G54 | Materiais de limpeza dos drones | FÓRMULA | `=SUMIF('1-ANTES'!$J$64:$J$85,$A54,'1-ANTES'!$C$64:$C$85)+SUMIF('2-DURANTE'!$J$58:$J$69,$A54,'2-DURANTE'!$C$58:$C$69)+SUMIF('3-APÓS'!$J$31:$J$39,$A54,'3-APÓS'!$C$31:$C$39)` |
| H54 | Materiais de limpeza dos drones | FÓRMULA | `=SUMIF('1-ANTES'!$J$64:$J$85,$A54,'1-ANTES'!$D$64:$D$85)+SUMIF('2-DURANTE'!$J$58:$J$69,$A54,'2-DURANTE'!$D$58:$D$69)+SUMIF('3-APÓS'!$J$31:$J$39,$A54,'3-APÓS'!$D$31:$D$39)` |
| I54 | Materiais de limpeza dos drones | FÓRMULA | `=SUMIF('1-ANTES'!$J$64:$J$85,$A54,'1-ANTES'!$E$64:$E$85)+SUMIF('2-DURANTE'!$J$58:$J$69,$A54,'2-DURANTE'!$E$58:$E$69)+SUMIF('3-APÓS'!$J$31:$J$39,$A54,'3-APÓS'!$E$31:$E$39)` |
| J54 | Materiais de limpeza dos drones | FÓRMULA | `=SUMIF('1-ANTES'!$J$64:$J$85,$A54,'1-ANTES'!$F$64:$F$85)+SUMIF('2-DURANTE'!$J$58:$J$69,$A54,'2-DURANTE'!$F$58:$F$69)+SUMIF('3-APÓS'!$J$31:$J$39,$A54,'3-APÓS'!$F$31:$F$39)` |
| K54 | Materiais de limpeza dos drones | FÓRMULA | `=SUMIF('1-ANTES'!$J$64:$J$85,$A54,'1-ANTES'!$G$64:$G$85)+SUMIF('2-DURANTE'!$J$58:$J$69,$A54,'2-DURANTE'!$G$58:$G$69)+SUMIF('3-APÓS'!$J$31:$J$39,$A54,'3-APÓS'!$G$31:$G$39)` |
| L54 | Materiais de limpeza dos drones | FÓRMULA | `=SUMIF('1-ANTES'!$J$64:$J$85,$A54,'1-ANTES'!$H$64:$H$85)+SUMIF('2-DURANTE'!$J$58:$J$69,$A54,'2-DURANTE'!$H$58:$H$69)+SUMIF('3-APÓS'!$J$31:$J$39,$A54,'3-APÓS'!$H$31:$H$39)` |
| M54 | Materiais de limpeza dos drones | FÓRMULA | `=SUMIF('1-ANTES'!$J$64:$J$85,$A54,'1-ANTES'!$I$64:$I$85)+SUMIF('2-DURANTE'!$J$58:$J$69,$A54,'2-DURANTE'!$I$58:$I$69)+SUMIF('3-APÓS'!$J$31:$J$39,$A54,'3-APÓS'!$I$31:$I$39)` |
| B55 | Limpeza, descarte e efluentes | FÓRMULA | `=SUM(G55:M55)` |
| C55 | Limpeza, descarte e efluentes | FÓRMULA | `=G55*'Previsto x Realizado'!$B$15+H55*'Previsto x Realizado'!$B$16+I55*'Previsto x Realizado'!$B$17+J55*'Previsto x Realizado'!$B$18+K55*'Previsto x Realizado'!$B$18+L55+M55` |
| D55 | Limpeza, descarte e efluentes | FÓRMULA | `=C55-B55` |
| E55 | Limpeza, descarte e efluentes | FÓRMULA | `=IF(B55=0,"",C55/B55-1)` |
| G55 | Limpeza, descarte e efluentes | FÓRMULA | `=SUMIF('1-ANTES'!$J$64:$J$85,$A55,'1-ANTES'!$C$64:$C$85)+SUMIF('2-DURANTE'!$J$58:$J$69,$A55,'2-DURANTE'!$C$58:$C$69)+SUMIF('3-APÓS'!$J$31:$J$39,$A55,'3-APÓS'!$C$31:$C$39)` |
| H55 | Limpeza, descarte e efluentes | FÓRMULA | `=SUMIF('1-ANTES'!$J$64:$J$85,$A55,'1-ANTES'!$D$64:$D$85)+SUMIF('2-DURANTE'!$J$58:$J$69,$A55,'2-DURANTE'!$D$58:$D$69)+SUMIF('3-APÓS'!$J$31:$J$39,$A55,'3-APÓS'!$D$31:$D$39)` |
| I55 | Limpeza, descarte e efluentes | FÓRMULA | `=SUMIF('1-ANTES'!$J$64:$J$85,$A55,'1-ANTES'!$E$64:$E$85)+SUMIF('2-DURANTE'!$J$58:$J$69,$A55,'2-DURANTE'!$E$58:$E$69)+SUMIF('3-APÓS'!$J$31:$J$39,$A55,'3-APÓS'!$E$31:$E$39)` |
| J55 | Limpeza, descarte e efluentes | FÓRMULA | `=SUMIF('1-ANTES'!$J$64:$J$85,$A55,'1-ANTES'!$F$64:$F$85)+SUMIF('2-DURANTE'!$J$58:$J$69,$A55,'2-DURANTE'!$F$58:$F$69)+SUMIF('3-APÓS'!$J$31:$J$39,$A55,'3-APÓS'!$F$31:$F$39)` |
| K55 | Limpeza, descarte e efluentes | FÓRMULA | `=SUMIF('1-ANTES'!$J$64:$J$85,$A55,'1-ANTES'!$G$64:$G$85)+SUMIF('2-DURANTE'!$J$58:$J$69,$A55,'2-DURANTE'!$G$58:$G$69)+SUMIF('3-APÓS'!$J$31:$J$39,$A55,'3-APÓS'!$G$31:$G$39)` |
| L55 | Limpeza, descarte e efluentes | FÓRMULA | `=SUMIF('1-ANTES'!$J$64:$J$85,$A55,'1-ANTES'!$H$64:$H$85)+SUMIF('2-DURANTE'!$J$58:$J$69,$A55,'2-DURANTE'!$H$58:$H$69)+SUMIF('3-APÓS'!$J$31:$J$39,$A55,'3-APÓS'!$H$31:$H$39)` |
| M55 | Limpeza, descarte e efluentes | FÓRMULA | `=SUMIF('1-ANTES'!$J$64:$J$85,$A55,'1-ANTES'!$I$64:$I$85)+SUMIF('2-DURANTE'!$J$58:$J$69,$A55,'2-DURANTE'!$I$58:$I$69)+SUMIF('3-APÓS'!$J$31:$J$39,$A55,'3-APÓS'!$I$31:$I$39)` |
| B56 | Custos fixos rateados | FÓRMULA | `=SUM(G56:M56)` |
| C56 | Custos fixos rateados | FÓRMULA | `=G56*'Previsto x Realizado'!$B$15+H56*'Previsto x Realizado'!$B$16+I56*'Previsto x Realizado'!$B$17+J56*'Previsto x Realizado'!$B$18+K56*'Previsto x Realizado'!$B$18+L56+M56` |
| D56 | Custos fixos rateados | FÓRMULA | `=C56-B56` |
| E56 | Custos fixos rateados | FÓRMULA | `=IF(B56=0,"",C56/B56-1)` |
| G56 | Custos fixos rateados | FÓRMULA | `=SUMIF('1-ANTES'!$J$64:$J$85,$A56,'1-ANTES'!$C$64:$C$85)+SUMIF('2-DURANTE'!$J$58:$J$69,$A56,'2-DURANTE'!$C$58:$C$69)+SUMIF('3-APÓS'!$J$31:$J$39,$A56,'3-APÓS'!$C$31:$C$39)` |
| H56 | Custos fixos rateados | FÓRMULA | `=SUMIF('1-ANTES'!$J$64:$J$85,$A56,'1-ANTES'!$D$64:$D$85)+SUMIF('2-DURANTE'!$J$58:$J$69,$A56,'2-DURANTE'!$D$58:$D$69)+SUMIF('3-APÓS'!$J$31:$J$39,$A56,'3-APÓS'!$D$31:$D$39)` |
| I56 | Custos fixos rateados | FÓRMULA | `=SUMIF('1-ANTES'!$J$64:$J$85,$A56,'1-ANTES'!$E$64:$E$85)+SUMIF('2-DURANTE'!$J$58:$J$69,$A56,'2-DURANTE'!$E$58:$E$69)+SUMIF('3-APÓS'!$J$31:$J$39,$A56,'3-APÓS'!$E$31:$E$39)` |
| J56 | Custos fixos rateados | FÓRMULA | `=SUMIF('1-ANTES'!$J$64:$J$85,$A56,'1-ANTES'!$F$64:$F$85)+SUMIF('2-DURANTE'!$J$58:$J$69,$A56,'2-DURANTE'!$F$58:$F$69)+SUMIF('3-APÓS'!$J$31:$J$39,$A56,'3-APÓS'!$F$31:$F$39)` |
| K56 | Custos fixos rateados | FÓRMULA | `=SUMIF('1-ANTES'!$J$64:$J$85,$A56,'1-ANTES'!$G$64:$G$85)+SUMIF('2-DURANTE'!$J$58:$J$69,$A56,'2-DURANTE'!$G$58:$G$69)+SUMIF('3-APÓS'!$J$31:$J$39,$A56,'3-APÓS'!$G$31:$G$39)` |
| L56 | Custos fixos rateados | FÓRMULA | `=SUMIF('1-ANTES'!$J$64:$J$85,$A56,'1-ANTES'!$H$64:$H$85)+SUMIF('2-DURANTE'!$J$58:$J$69,$A56,'2-DURANTE'!$H$58:$H$69)+SUMIF('3-APÓS'!$J$31:$J$39,$A56,'3-APÓS'!$H$31:$H$39)` |
| M56 | Custos fixos rateados | FÓRMULA | `=SUMIF('1-ANTES'!$J$64:$J$85,$A56,'1-ANTES'!$I$64:$I$85)+SUMIF('2-DURANTE'!$J$58:$J$69,$A56,'2-DURANTE'!$I$58:$I$69)+SUMIF('3-APÓS'!$J$31:$J$39,$A56,'3-APÓS'!$I$31:$I$39)` |
| B57 | CUSTO DIRETO (modelo) | FÓRMULA | `=SUM(B35:B56)` |
| C57 | CUSTO DIRETO (modelo) | FÓRMULA | `=SUM(C35:C56)` |
| D57 | CUSTO DIRETO (modelo) | FÓRMULA | `=C57-B57` |
| E57 | CUSTO DIRETO (modelo) | FÓRMULA | `=IF(B57=0,"",C57/B57-1)` |
| B59 | Água e alimentação | CONSTANTE | `0` |
| C59 | Água e alimentação | FÓRMULA | `='Imprevistos'!$C$6` |
| D59 | Água e alimentação | FÓRMULA | `=C59-B59` |
| B60 | Combustível (extra) | CONSTANTE | `0` |
| C60 | Combustível (extra) | FÓRMULA | `='Imprevistos'!$C$7` |
| D60 | Combustível (extra) | FÓRMULA | `=C60-B60` |
| B61 | Conserto e peças | CONSTANTE | `0` |
| C61 | Conserto e peças | FÓRMULA | `='Imprevistos'!$C$8` |
| D61 | Conserto e peças | FÓRMULA | `=C61-B61` |
| B62 | Materiais | CONSTANTE | `0` |
| C62 | Materiais | FÓRMULA | `='Imprevistos'!$C$9` |
| D62 | Materiais | FÓRMULA | `=C62-B62` |
| B63 | Diárias extras e pessoal | CONSTANTE | `0` |
| C63 | Diárias extras e pessoal | FÓRMULA | `='Imprevistos'!$C$10` |
| D63 | Diárias extras e pessoal | FÓRMULA | `=C63-B63` |
| B64 | Pedágio / frete / hospedagem | CONSTANTE | `0` |
| C64 | Pedágio / frete / hospedagem | FÓRMULA | `='Imprevistos'!$C$11` |
| D64 | Pedágio / frete / hospedagem | FÓRMULA | `=C64-B64` |
| B65 | Outros | CONSTANTE | `0` |
| C65 | Outros | FÓRMULA | `='Imprevistos'!$C$12` |
| D65 | Outros | FÓRMULA | `=C65-B65` |
| B66 | Sem categoria | CONSTANTE | `0` |
| C66 | Sem categoria | FÓRMULA | `='Imprevistos'!$C$13-SUM(C59:C65)` |
| D66 | Sem categoria | FÓRMULA | `=C66-B66` |
| B67 | TOTAL DE IMPREVISTOS | FÓRMULA | `=SUM(B59:B66)` |
| C67 | TOTAL DE IMPREVISTOS | FÓRMULA | `=SUM(C59:C66)` |
| D67 | TOTAL DE IMPREVISTOS | FÓRMULA | `=C67-B67` |
| B68 | Contingência prevista (colchão para imprevistos) | FÓRMULA | `='Resultado'!$B$10` |
| B69 | CUSTO TOTAL | FÓRMULA | `='Resultado'!$B$11` |
| C69 | CUSTO TOTAL | FÓRMULA | `='Previsto x Realizado'!$C$57+'Previsto x Realizado'!$C$67` |
| D69 | CUSTO TOTAL | FÓRMULA | `=C69-B69` |
| E69 | CUSTO TOTAL | FÓRMULA | `=IF(B69=0,"",C69/B69-1)` |
| B70 | Folga (+) ou estouro (−) da contingência | FÓRMULA | `='Resultado'!$B$10-('Previsto x Realizado'!$B$71-'Resultado'!$B$9)` |
| B71 | Custo real total (sem a porcentagem do piloto) | FÓRMULA | `='Previsto x Realizado'!$C$57+'Previsto x Realizado'!$C$67` |
| B75 | Receita | FÓRMULA | `='Resultado'!$B$25` |
| C75 | Receita | FÓRMULA | `=IF('Previsto x Realizado'!$B$8>0,'Previsto x Realizado'!$B$8,'Resultado'!$B$24*'Previsto x Realizado'!$B$11)` |
| D75 | Receita | FÓRMULA | `=C75-B75` |
| E75 | Receita | FÓRMULA | `=IF(B75=0,"",C75/B75-1)` |
| B76 | Impostos, inadimplência, taxas e custo financeiro | FÓRMULA | `='Resultado'!$B$26` |
| C76 | Impostos, inadimplência, taxas e custo financeiro | FÓRMULA | `='Previsto x Realizado'!$C$75*'Parâmetros'!$B$55` |
| D76 | Impostos, inadimplência, taxas e custo financeiro | FÓRMULA | `=C76-B76` |
| E76 | Impostos, inadimplência, taxas e custo financeiro | FÓRMULA | `=IF(B76=0,"",C76/B76-1)` |
| B77 | Custo total | FÓRMULA | `='Resultado'!$B$11` |
| C77 | Custo total | FÓRMULA | `='Previsto x Realizado'!$B$71` |
| D77 | Custo total | FÓRMULA | `=C77-B77` |
| E77 | Custo total | FÓRMULA | `=IF(B77=0,"",C77/B77-1)` |
| B78 | Ganho do(s) piloto(s) (porcentagem) | FÓRMULA | `='Resultado'!$B$28` |
| C78 | Ganho do(s) piloto(s) (porcentagem) | FÓRMULA | `=IF('Parâmetros'!$B$16="Lucro",'Parâmetros'!$B$18*MAX(0,'Previsto x Realizado'!$C$75-'Previsto x Realizado'!$C$76-'Previsto x Realizado'!$B$71),'Parâmetros'!$B$56*'Previsto x Realizado'!$C$75)` |
| D78 | Ganho do(s) piloto(s) (porcentagem) | FÓRMULA | `=C78-B78` |
| E78 | Ganho do(s) piloto(s) (porcentagem) | FÓRMULA | `=IF(B78=0,"",C78/B78-1)` |
| B79 | LUCRO LÍQUIDO DO DONO | FÓRMULA | `='Resultado'!$B$29` |
| C79 | LUCRO LÍQUIDO DO DONO | FÓRMULA | `='Previsto x Realizado'!$C$75-'Previsto x Realizado'!$C$76-'Previsto x Realizado'!$B$71-'Previsto x Realizado'!$C$78` |
| D79 | LUCRO LÍQUIDO DO DONO | FÓRMULA | `=C79-B79` |
| E79 | LUCRO LÍQUIDO DO DONO | FÓRMULA | `=IF(B79=0,"",C79/B79-1)` |
| B80 | Margem líquida do dono | FÓRMULA | `='Resultado'!$B$30` |
| C80 | Margem líquida do dono | FÓRMULA | `=IF('Previsto x Realizado'!$C$75>0,'Previsto x Realizado'!$C$79/'Previsto x Realizado'!$C$75,0)` |
| D80 | Margem líquida do dono | FÓRMULA | `=C80-B80` |
| B81 | Lucro do dono por dia de campo | FÓRMULA | `='Resultado'!$B$31` |
| C81 | Lucro do dono por dia de campo | FÓRMULA | `=IF('Previsto x Realizado'!$B$12>0,'Previsto x Realizado'!$C$79/'Previsto x Realizado'!$B$12,0)` |
| D81 | Lucro do dono por dia de campo | FÓRMULA | `=C81-B81` |
| E81 | Lucro do dono por dia de campo | FÓRMULA | `=IF(B81=0,"",C81/B81-1)` |
| B82 | Custo total por hectare | FÓRMULA | `='Resultado'!$B$52` |
| C82 | Custo total por hectare | FÓRMULA | `=IF('Previsto x Realizado'!$B$11>0,'Previsto x Realizado'!$B$71/'Previsto x Realizado'!$B$11,0)` |
| D82 | Custo total por hectare | FÓRMULA | `=C82-B82` |
| E82 | Custo total por hectare | FÓRMULA | `=IF(B82=0,"",C82/B82-1)` |
| B83 | Auxiliar(es) – total de diárias | FÓRMULA | `='Resultado'!$B$35` |
| C83 | Auxiliar(es) – total de diárias | FÓRMULA | `='1-ANTES'!$B$13*('Previsto x Realizado'!$B$12*'Parâmetros'!$B$11+'Previsto x Realizado'!$B$13*'Parâmetros'!$B$12)*(1+'Parâmetros'!$B$13)` |
| D83 | Auxiliar(es) – total de diárias | FÓRMULA | `=C83-B83` |
| E83 | Auxiliar(es) – total de diárias | FÓRMULA | `=IF(B83=0,"",C83/B83-1)` |
| B84 | Situação do resultado real | FÓRMULA | `=IF('Previsto x Realizado'!$C$79<0,"ALERTA: PREJUÍZO",IF('Previsto x Realizado'!$C$80<'Parâmetros'!$B$54-0.0001,"ALERTA: margem abaixo da desejada","OK: margem desejada atingida"))` |
| B87 | Custo de UM dia a mais de campo | FÓRMULA | `=IF('2-DURANTE'!$B$45>0,'Resultado'!$B$86/'2-DURANTE'!$B$45+IF('1-ANTES'!$B$20="Sim",'1-ANTES'!$B$22+2*'1-ANTES'!$B$19*'Equipamentos'!$B$76,0),0)` |
| B88 | Dias a mais que o previsto | FÓRMULA | `='Previsto x Realizado'!$B$12-'2-DURANTE'!$B$45` |
| B89 | Custo estimado dos dias a mais | FÓRMULA | `=MAX(0,'Previsto x Realizado'!$B$88)*'Previsto x Realizado'!$B$87` |

## Orçamento

| célula | rótulo | tipo | conteúdo |
|---|---|---|---|
| C4 |  | ENTRADA | `Sua Empresa de Serviços Agrícolas` |
| C5 |  | ENTRADA | `00.000.000/0000-00` |
| C6 |  | ENTRADA | `(00) 00000-0000` |
| C7 |  | ENTRADA | `__/__/____` |
| C8 |  | ENTRADA | `7` |
| C11 |  | FÓRMULA | `='1-ANTES'!$B$5` |
| C12 |  | FÓRMULA | `='1-ANTES'!$B$6` |
| C13 |  | FÓRMULA | `='1-ANTES'!$B$7` |
| C14 |  | FÓRMULA | `='1-ANTES'!$B$8` |
| C15 |  | FÓRMULA | `='1-ANTES'!$B$9` |
| C16 |  | FÓRMULA | `='2-DURANTE'!$B$45` |
| C20 |  | FÓRMULA | `='1-ANTES'!$B$8` |
| E20 |  | FÓRMULA | `='Resultado'!$B$24` |
| F20 |  | FÓRMULA | `=C20*E20` |
| C21 |  | FÓRMULA | `=IF('1-ANTES'!$B$42="Sim","Incluso no valor","Não contratado")` |
| C22 |  | FÓRMULA | `=IF('1-ANTES'!$B$29="Sim","Inclusa no valor","Não contratada")` |
| C23 |  | FÓRMULA | `=IF('3-APÓS'!$B$17="Sim","Incluso no valor","Não contratado")` |
| C24 |  | FÓRMULA | `=IF('1-ANTES'!$B$53="Sim","Fornecidos pela contratada e inclusos","Fornecidos pelo contratante")` |
| F25 |  | FÓRMULA | `=F20` |
| C28 |  | FÓRMULA | `="Prazo de "&'Parâmetros'!$B$51&" dias após a conclusão do serviço. Forma: ________________"` |
| C29 |  | FÓRMULA | `="Esta proposta vale por "&'Orçamento'!$C$8&" dias."` |
| C30 |  | ENTRADA | `Aplicações dependem de vento, temperatura e umidade dentro dos limites seguros. Paradas por clima não geram cobrança extra e podem alterar o prazo.` |
| C31 |  | ENTRADA | `Acesso à área, croqui ou limites do talhão, ponto de água para a calda (se não incluso) e informação de obstáculos (redes elétricas, torres, residências).` |
| C32 |  | ENTRADA | `A recomendação técnica (produto, dose e momento) segue receituário agronômico. A aplicação é executada conforme a receita fornecida.` |
| C33 |  | ENTRADA | `Ao final é entregue relatório da aplicação com mapa, condições climáticas e registros do voo.` |

## Relatório final

| célula | rótulo | tipo | conteúdo |
|---|---|---|---|
| C5 | Contratada | FÓRMULA | `='Orçamento'!$C$4&" – CNPJ/CPF "&'Orçamento'!$C$5` |
| C6 | Cliente / propriedade | FÓRMULA | `='1-ANTES'!$B$5&" – "&'1-ANTES'!$B$6` |
| C7 | Cultura e alvo | FÓRMULA | `='1-ANTES'!$B$7` |
| C8 | Engenheiro agrônomo | ENTRADA | |
| D8 | Engenheiro agrônomo | ENTRADA | |
| E8 | Engenheiro agrônomo | ENTRADA | |
| F8 | Engenheiro agrônomo | ENTRADA | |
| G8 | Engenheiro agrônomo | ENTRADA | |
| H8 | Engenheiro agrônomo | ENTRADA | |
| C9 | Receituário / ART nº | ENTRADA | |
| D9 | Receituário / ART nº | ENTRADA | |
| E9 | Receituário / ART nº | ENTRADA | |
| F9 | Receituário / ART nº | ENTRADA | |
| G9 | Receituário / ART nº | ENTRADA | |
| H9 | Receituário / ART nº | ENTRADA | |
| C10 | Piloto remoto | ENTRADA | |
| D10 | Piloto remoto | ENTRADA | |
| E10 | Piloto remoto | ENTRADA | |
| F10 | Piloto remoto | ENTRADA | |
| G10 | Piloto remoto | ENTRADA | |
| H10 | Piloto remoto | ENTRADA | |
| C11 | Aeronave | FÓRMULA | `='Equipamentos'!$B$7` |
| C12 | Período da operação | ENTRADA | |
| D12 | Período da operação | ENTRADA | |
| E12 | Período da operação | ENTRADA | |
| F12 | Período da operação | ENTRADA | |
| G12 | Período da operação | ENTRADA | |
| H12 | Período da operação | ENTRADA | |
| C13 | Data do relatório | ENTRADA | |
| D13 | Data do relatório | ENTRADA | |
| E13 | Data do relatório | ENTRADA | |
| F13 | Data do relatório | ENTRADA | |
| G13 | Data do relatório | ENTRADA | |
| H13 | Data do relatório | ENTRADA | |
| D17 | Área tratada (ha) | FÓRMULA | `='1-ANTES'!$B$8` |
| F17 | Área tratada (ha) | FÓRMULA | `=IF(N('Dados do app'!$G$21)>0,'Dados do app'!$G$21,IF(N('Diário de campo'!$E$26)>0,'Diário de campo'!$E$26,""))` |
| D18 | Dias de campo | FÓRMULA | `='2-DURANTE'!$B$45` |
| F18 | Dias de campo | FÓRMULA | `=IF(N('Diário de campo'!$C$26)>0,'Diário de campo'!$C$26,"")` |
| D19 | Hectares por dia | FÓRMULA | `='2-DURANTE'!$B$46` |
| F19 | Hectares por dia | FÓRMULA | `=IF(N('Previsto x Realizado'!$C$24)>0,'Previsto x Realizado'!$C$24,"")` |
| D20 | Horas de voo de pulverização (h) | FÓRMULA | `='2-DURANTE'!$E$29` |
| F20 | Horas de voo de pulverização (h) | FÓRMULA | `=IF(N('Dados do app'!$K$21)>0,'Dados do app'!$K$21,IF(N('Diário de campo'!$F$26)>0,'Diário de campo'!$F$26,""))` |
| D21 | Voos / ciclos de bateria | FÓRMULA | `='2-DURANTE'!$E$28` |
| F21 | Voos / ciclos de bateria | FÓRMULA | `=IF(N('Dados do app'!$J$21)>0,'Dados do app'!$J$21,IF(N('Diário de campo'!$I$26)>0,'Diário de campo'!$I$26,""))` |
| D22 | Calda total aplicada (L) | FÓRMULA | `='1-ANTES'!$B$8*'1-ANTES'!$B$9` |
| F22 | Calda total aplicada (L) | FÓRMULA | `=IF(N('Dados do app'!$H$21)>0,'Dados do app'!$H$21,"")` |
| D23 | Taxa média de aplicação (L/ha) | FÓRMULA | `='1-ANTES'!$B$9` |
| F23 | Taxa média de aplicação (L/ha) | FÓRMULA | `=IF(N('Dados do app'!$F$21)>0,'Dados do app'!$F$21,"")` |
| A27 |  | FÓRMULA | `='Dados do app'!$L$21` |
| C27 |  | FÓRMULA | `='Dados do app'!$M$21` |
| E27 |  | FÓRMULA | `='Dados do app'!$N$21` |
| G27 |  | FÓRMULA | `='Dados do app'!$O$21` |
| A29 |  | FÓRMULA | `='Dados do app'!$P$21` |
| C29 |  | FÓRMULA | `='Dados do app'!$Q$21` |
| E29 |  | FÓRMULA | `='Dados do app'!$F$21` |
| G29 |  | FÓRMULA | `=IF(N('Dados do app'!$K$21)>0,'Dados do app'!$G$21/'Dados do app'!$K$21,"")` |
| A33 |  | FÓRMULA | `=IF(AND('Dados do app'!B6="",'Dados do app'!C6="",'Dados do app'!D6="",N('Dados do app'!G6)=0),"",IF('Dados do app'!B6="","–",'Dados do app'!B6))` |
| B33 |  | FÓRMULA | `=IF(AND('Dados do app'!B6="",'Dados do app'!C6="",'Dados do app'!D6="",N('Dados do app'!G6)=0),"",'Dados do app'!C6)` |
| C33 |  | FÓRMULA | `=IF(AND('Dados do app'!B6="",'Dados do app'!C6="",'Dados do app'!D6="",N('Dados do app'!G6)=0),"",'Dados do app'!D6)` |
| E33 |  | FÓRMULA | `=IF(AND('Dados do app'!B6="",'Dados do app'!C6="",'Dados do app'!D6="",N('Dados do app'!G6)=0),"",IF(N('Dados do app'!E6)>0,'Dados do app'!E6,""))` |
| F33 |  | FÓRMULA | `=IF(AND('Dados do app'!B6="",'Dados do app'!C6="",'Dados do app'!D6="",N('Dados do app'!G6)=0),"",IF(N('Dados do app'!F6)>0,'Dados do app'!F6,""))` |
| G33 |  | FÓRMULA | `=IF(AND('Dados do app'!B6="",'Dados do app'!C6="",'Dados do app'!D6="",N('Dados do app'!G6)=0),"",IF(N('Dados do app'!G6)>0,'Dados do app'!G6,""))` |
| H33 |  | FÓRMULA | `=IF(AND('Dados do app'!B6="",'Dados do app'!C6="",'Dados do app'!D6="",N('Dados do app'!G6)=0),"",IF(N('Dados do app'!H6)>0,'Dados do app'!H6,""))` |
| A34 |  | FÓRMULA | `=IF(AND('Dados do app'!B6="",'Dados do app'!C6="",'Dados do app'!D6="",N('Dados do app'!G6)=0),"",IF(N('Dados do app'!J6)>0,"Voos: "&FIXED('Dados do app'!J6,0)&" · ","")&IF(N('Dados do app'!K6)>0,FIXED('Dados do app'!K6,1)&" h de voo · ","")&IF(N('Dados do app'!L6)>0,"altura "&FIXED('Dados do app'!L` |
| A35 |  | FÓRMULA | `=IF(AND('Dados do app'!B7="",'Dados do app'!C7="",'Dados do app'!D7="",N('Dados do app'!G7)=0),"",IF('Dados do app'!B7="","–",'Dados do app'!B7))` |
| B35 |  | FÓRMULA | `=IF(AND('Dados do app'!B7="",'Dados do app'!C7="",'Dados do app'!D7="",N('Dados do app'!G7)=0),"",'Dados do app'!C7)` |
| C35 |  | FÓRMULA | `=IF(AND('Dados do app'!B7="",'Dados do app'!C7="",'Dados do app'!D7="",N('Dados do app'!G7)=0),"",'Dados do app'!D7)` |
| E35 |  | FÓRMULA | `=IF(AND('Dados do app'!B7="",'Dados do app'!C7="",'Dados do app'!D7="",N('Dados do app'!G7)=0),"",IF(N('Dados do app'!E7)>0,'Dados do app'!E7,""))` |
| F35 |  | FÓRMULA | `=IF(AND('Dados do app'!B7="",'Dados do app'!C7="",'Dados do app'!D7="",N('Dados do app'!G7)=0),"",IF(N('Dados do app'!F7)>0,'Dados do app'!F7,""))` |
| G35 |  | FÓRMULA | `=IF(AND('Dados do app'!B7="",'Dados do app'!C7="",'Dados do app'!D7="",N('Dados do app'!G7)=0),"",IF(N('Dados do app'!G7)>0,'Dados do app'!G7,""))` |
| H35 |  | FÓRMULA | `=IF(AND('Dados do app'!B7="",'Dados do app'!C7="",'Dados do app'!D7="",N('Dados do app'!G7)=0),"",IF(N('Dados do app'!H7)>0,'Dados do app'!H7,""))` |
| A36 |  | FÓRMULA | `=IF(AND('Dados do app'!B7="",'Dados do app'!C7="",'Dados do app'!D7="",N('Dados do app'!G7)=0),"",IF(N('Dados do app'!J7)>0,"Voos: "&FIXED('Dados do app'!J7,0)&" · ","")&IF(N('Dados do app'!K7)>0,FIXED('Dados do app'!K7,1)&" h de voo · ","")&IF(N('Dados do app'!L7)>0,"altura "&FIXED('Dados do app'!L` |
| A37 |  | FÓRMULA | `=IF(AND('Dados do app'!B8="",'Dados do app'!C8="",'Dados do app'!D8="",N('Dados do app'!G8)=0),"",IF('Dados do app'!B8="","–",'Dados do app'!B8))` |
| B37 |  | FÓRMULA | `=IF(AND('Dados do app'!B8="",'Dados do app'!C8="",'Dados do app'!D8="",N('Dados do app'!G8)=0),"",'Dados do app'!C8)` |
| C37 |  | FÓRMULA | `=IF(AND('Dados do app'!B8="",'Dados do app'!C8="",'Dados do app'!D8="",N('Dados do app'!G8)=0),"",'Dados do app'!D8)` |
| E37 |  | FÓRMULA | `=IF(AND('Dados do app'!B8="",'Dados do app'!C8="",'Dados do app'!D8="",N('Dados do app'!G8)=0),"",IF(N('Dados do app'!E8)>0,'Dados do app'!E8,""))` |
| F37 |  | FÓRMULA | `=IF(AND('Dados do app'!B8="",'Dados do app'!C8="",'Dados do app'!D8="",N('Dados do app'!G8)=0),"",IF(N('Dados do app'!F8)>0,'Dados do app'!F8,""))` |
| G37 |  | FÓRMULA | `=IF(AND('Dados do app'!B8="",'Dados do app'!C8="",'Dados do app'!D8="",N('Dados do app'!G8)=0),"",IF(N('Dados do app'!G8)>0,'Dados do app'!G8,""))` |
| H37 |  | FÓRMULA | `=IF(AND('Dados do app'!B8="",'Dados do app'!C8="",'Dados do app'!D8="",N('Dados do app'!G8)=0),"",IF(N('Dados do app'!H8)>0,'Dados do app'!H8,""))` |
| A38 |  | FÓRMULA | `=IF(AND('Dados do app'!B8="",'Dados do app'!C8="",'Dados do app'!D8="",N('Dados do app'!G8)=0),"",IF(N('Dados do app'!J8)>0,"Voos: "&FIXED('Dados do app'!J8,0)&" · ","")&IF(N('Dados do app'!K8)>0,FIXED('Dados do app'!K8,1)&" h de voo · ","")&IF(N('Dados do app'!L8)>0,"altura "&FIXED('Dados do app'!L` |
| A39 |  | FÓRMULA | `=IF(AND('Dados do app'!B9="",'Dados do app'!C9="",'Dados do app'!D9="",N('Dados do app'!G9)=0),"",IF('Dados do app'!B9="","–",'Dados do app'!B9))` |
| B39 |  | FÓRMULA | `=IF(AND('Dados do app'!B9="",'Dados do app'!C9="",'Dados do app'!D9="",N('Dados do app'!G9)=0),"",'Dados do app'!C9)` |
| C39 |  | FÓRMULA | `=IF(AND('Dados do app'!B9="",'Dados do app'!C9="",'Dados do app'!D9="",N('Dados do app'!G9)=0),"",'Dados do app'!D9)` |
| E39 |  | FÓRMULA | `=IF(AND('Dados do app'!B9="",'Dados do app'!C9="",'Dados do app'!D9="",N('Dados do app'!G9)=0),"",IF(N('Dados do app'!E9)>0,'Dados do app'!E9,""))` |
| F39 |  | FÓRMULA | `=IF(AND('Dados do app'!B9="",'Dados do app'!C9="",'Dados do app'!D9="",N('Dados do app'!G9)=0),"",IF(N('Dados do app'!F9)>0,'Dados do app'!F9,""))` |
| G39 |  | FÓRMULA | `=IF(AND('Dados do app'!B9="",'Dados do app'!C9="",'Dados do app'!D9="",N('Dados do app'!G9)=0),"",IF(N('Dados do app'!G9)>0,'Dados do app'!G9,""))` |
| H39 |  | FÓRMULA | `=IF(AND('Dados do app'!B9="",'Dados do app'!C9="",'Dados do app'!D9="",N('Dados do app'!G9)=0),"",IF(N('Dados do app'!H9)>0,'Dados do app'!H9,""))` |
| A40 |  | FÓRMULA | `=IF(AND('Dados do app'!B9="",'Dados do app'!C9="",'Dados do app'!D9="",N('Dados do app'!G9)=0),"",IF(N('Dados do app'!J9)>0,"Voos: "&FIXED('Dados do app'!J9,0)&" · ","")&IF(N('Dados do app'!K9)>0,FIXED('Dados do app'!K9,1)&" h de voo · ","")&IF(N('Dados do app'!L9)>0,"altura "&FIXED('Dados do app'!L` |
| A41 |  | FÓRMULA | `=IF(AND('Dados do app'!B10="",'Dados do app'!C10="",'Dados do app'!D10="",N('Dados do app'!G10)=0),"",IF('Dados do app'!B10="","–",'Dados do app'!B10))` |
| B41 |  | FÓRMULA | `=IF(AND('Dados do app'!B10="",'Dados do app'!C10="",'Dados do app'!D10="",N('Dados do app'!G10)=0),"",'Dados do app'!C10)` |
| C41 |  | FÓRMULA | `=IF(AND('Dados do app'!B10="",'Dados do app'!C10="",'Dados do app'!D10="",N('Dados do app'!G10)=0),"",'Dados do app'!D10)` |
| E41 |  | FÓRMULA | `=IF(AND('Dados do app'!B10="",'Dados do app'!C10="",'Dados do app'!D10="",N('Dados do app'!G10)=0),"",IF(N('Dados do app'!E10)>0,'Dados do app'!E10,""))` |
| F41 |  | FÓRMULA | `=IF(AND('Dados do app'!B10="",'Dados do app'!C10="",'Dados do app'!D10="",N('Dados do app'!G10)=0),"",IF(N('Dados do app'!F10)>0,'Dados do app'!F10,""))` |
| G41 |  | FÓRMULA | `=IF(AND('Dados do app'!B10="",'Dados do app'!C10="",'Dados do app'!D10="",N('Dados do app'!G10)=0),"",IF(N('Dados do app'!G10)>0,'Dados do app'!G10,""))` |
| H41 |  | FÓRMULA | `=IF(AND('Dados do app'!B10="",'Dados do app'!C10="",'Dados do app'!D10="",N('Dados do app'!G10)=0),"",IF(N('Dados do app'!H10)>0,'Dados do app'!H10,""))` |
| A42 |  | FÓRMULA | `=IF(AND('Dados do app'!B10="",'Dados do app'!C10="",'Dados do app'!D10="",N('Dados do app'!G10)=0),"",IF(N('Dados do app'!J10)>0,"Voos: "&FIXED('Dados do app'!J10,0)&" · ","")&IF(N('Dados do app'!K10)>0,FIXED('Dados do app'!K10,1)&" h de voo · ","")&IF(N('Dados do app'!L10)>0,"altura "&FIXED('Dados ` |
| A43 |  | FÓRMULA | `=IF(AND('Dados do app'!B11="",'Dados do app'!C11="",'Dados do app'!D11="",N('Dados do app'!G11)=0),"",IF('Dados do app'!B11="","–",'Dados do app'!B11))` |
| B43 |  | FÓRMULA | `=IF(AND('Dados do app'!B11="",'Dados do app'!C11="",'Dados do app'!D11="",N('Dados do app'!G11)=0),"",'Dados do app'!C11)` |
| C43 |  | FÓRMULA | `=IF(AND('Dados do app'!B11="",'Dados do app'!C11="",'Dados do app'!D11="",N('Dados do app'!G11)=0),"",'Dados do app'!D11)` |
| E43 |  | FÓRMULA | `=IF(AND('Dados do app'!B11="",'Dados do app'!C11="",'Dados do app'!D11="",N('Dados do app'!G11)=0),"",IF(N('Dados do app'!E11)>0,'Dados do app'!E11,""))` |
| F43 |  | FÓRMULA | `=IF(AND('Dados do app'!B11="",'Dados do app'!C11="",'Dados do app'!D11="",N('Dados do app'!G11)=0),"",IF(N('Dados do app'!F11)>0,'Dados do app'!F11,""))` |
| G43 |  | FÓRMULA | `=IF(AND('Dados do app'!B11="",'Dados do app'!C11="",'Dados do app'!D11="",N('Dados do app'!G11)=0),"",IF(N('Dados do app'!G11)>0,'Dados do app'!G11,""))` |
| H43 |  | FÓRMULA | `=IF(AND('Dados do app'!B11="",'Dados do app'!C11="",'Dados do app'!D11="",N('Dados do app'!G11)=0),"",IF(N('Dados do app'!H11)>0,'Dados do app'!H11,""))` |
| A44 |  | FÓRMULA | `=IF(AND('Dados do app'!B11="",'Dados do app'!C11="",'Dados do app'!D11="",N('Dados do app'!G11)=0),"",IF(N('Dados do app'!J11)>0,"Voos: "&FIXED('Dados do app'!J11,0)&" · ","")&IF(N('Dados do app'!K11)>0,FIXED('Dados do app'!K11,1)&" h de voo · ","")&IF(N('Dados do app'!L11)>0,"altura "&FIXED('Dados ` |
| A45 |  | FÓRMULA | `=IF(AND('Dados do app'!B12="",'Dados do app'!C12="",'Dados do app'!D12="",N('Dados do app'!G12)=0),"",IF('Dados do app'!B12="","–",'Dados do app'!B12))` |
| B45 |  | FÓRMULA | `=IF(AND('Dados do app'!B12="",'Dados do app'!C12="",'Dados do app'!D12="",N('Dados do app'!G12)=0),"",'Dados do app'!C12)` |
| C45 |  | FÓRMULA | `=IF(AND('Dados do app'!B12="",'Dados do app'!C12="",'Dados do app'!D12="",N('Dados do app'!G12)=0),"",'Dados do app'!D12)` |
| E45 |  | FÓRMULA | `=IF(AND('Dados do app'!B12="",'Dados do app'!C12="",'Dados do app'!D12="",N('Dados do app'!G12)=0),"",IF(N('Dados do app'!E12)>0,'Dados do app'!E12,""))` |
| F45 |  | FÓRMULA | `=IF(AND('Dados do app'!B12="",'Dados do app'!C12="",'Dados do app'!D12="",N('Dados do app'!G12)=0),"",IF(N('Dados do app'!F12)>0,'Dados do app'!F12,""))` |
| G45 |  | FÓRMULA | `=IF(AND('Dados do app'!B12="",'Dados do app'!C12="",'Dados do app'!D12="",N('Dados do app'!G12)=0),"",IF(N('Dados do app'!G12)>0,'Dados do app'!G12,""))` |
| H45 |  | FÓRMULA | `=IF(AND('Dados do app'!B12="",'Dados do app'!C12="",'Dados do app'!D12="",N('Dados do app'!G12)=0),"",IF(N('Dados do app'!H12)>0,'Dados do app'!H12,""))` |
| A46 |  | FÓRMULA | `=IF(AND('Dados do app'!B12="",'Dados do app'!C12="",'Dados do app'!D12="",N('Dados do app'!G12)=0),"",IF(N('Dados do app'!J12)>0,"Voos: "&FIXED('Dados do app'!J12,0)&" · ","")&IF(N('Dados do app'!K12)>0,FIXED('Dados do app'!K12,1)&" h de voo · ","")&IF(N('Dados do app'!L12)>0,"altura "&FIXED('Dados ` |
| A47 |  | FÓRMULA | `=IF(AND('Dados do app'!B13="",'Dados do app'!C13="",'Dados do app'!D13="",N('Dados do app'!G13)=0),"",IF('Dados do app'!B13="","–",'Dados do app'!B13))` |
| B47 |  | FÓRMULA | `=IF(AND('Dados do app'!B13="",'Dados do app'!C13="",'Dados do app'!D13="",N('Dados do app'!G13)=0),"",'Dados do app'!C13)` |
| C47 |  | FÓRMULA | `=IF(AND('Dados do app'!B13="",'Dados do app'!C13="",'Dados do app'!D13="",N('Dados do app'!G13)=0),"",'Dados do app'!D13)` |
| E47 |  | FÓRMULA | `=IF(AND('Dados do app'!B13="",'Dados do app'!C13="",'Dados do app'!D13="",N('Dados do app'!G13)=0),"",IF(N('Dados do app'!E13)>0,'Dados do app'!E13,""))` |
| F47 |  | FÓRMULA | `=IF(AND('Dados do app'!B13="",'Dados do app'!C13="",'Dados do app'!D13="",N('Dados do app'!G13)=0),"",IF(N('Dados do app'!F13)>0,'Dados do app'!F13,""))` |
| G47 |  | FÓRMULA | `=IF(AND('Dados do app'!B13="",'Dados do app'!C13="",'Dados do app'!D13="",N('Dados do app'!G13)=0),"",IF(N('Dados do app'!G13)>0,'Dados do app'!G13,""))` |
| H47 |  | FÓRMULA | `=IF(AND('Dados do app'!B13="",'Dados do app'!C13="",'Dados do app'!D13="",N('Dados do app'!G13)=0),"",IF(N('Dados do app'!H13)>0,'Dados do app'!H13,""))` |
| A48 |  | FÓRMULA | `=IF(AND('Dados do app'!B13="",'Dados do app'!C13="",'Dados do app'!D13="",N('Dados do app'!G13)=0),"",IF(N('Dados do app'!J13)>0,"Voos: "&FIXED('Dados do app'!J13,0)&" · ","")&IF(N('Dados do app'!K13)>0,FIXED('Dados do app'!K13,1)&" h de voo · ","")&IF(N('Dados do app'!L13)>0,"altura "&FIXED('Dados ` |
| A49 |  | FÓRMULA | `=IF(AND('Dados do app'!B14="",'Dados do app'!C14="",'Dados do app'!D14="",N('Dados do app'!G14)=0),"",IF('Dados do app'!B14="","–",'Dados do app'!B14))` |
| B49 |  | FÓRMULA | `=IF(AND('Dados do app'!B14="",'Dados do app'!C14="",'Dados do app'!D14="",N('Dados do app'!G14)=0),"",'Dados do app'!C14)` |
| C49 |  | FÓRMULA | `=IF(AND('Dados do app'!B14="",'Dados do app'!C14="",'Dados do app'!D14="",N('Dados do app'!G14)=0),"",'Dados do app'!D14)` |
| E49 |  | FÓRMULA | `=IF(AND('Dados do app'!B14="",'Dados do app'!C14="",'Dados do app'!D14="",N('Dados do app'!G14)=0),"",IF(N('Dados do app'!E14)>0,'Dados do app'!E14,""))` |
| F49 |  | FÓRMULA | `=IF(AND('Dados do app'!B14="",'Dados do app'!C14="",'Dados do app'!D14="",N('Dados do app'!G14)=0),"",IF(N('Dados do app'!F14)>0,'Dados do app'!F14,""))` |
| G49 |  | FÓRMULA | `=IF(AND('Dados do app'!B14="",'Dados do app'!C14="",'Dados do app'!D14="",N('Dados do app'!G14)=0),"",IF(N('Dados do app'!G14)>0,'Dados do app'!G14,""))` |
| H49 |  | FÓRMULA | `=IF(AND('Dados do app'!B14="",'Dados do app'!C14="",'Dados do app'!D14="",N('Dados do app'!G14)=0),"",IF(N('Dados do app'!H14)>0,'Dados do app'!H14,""))` |
| A50 |  | FÓRMULA | `=IF(AND('Dados do app'!B14="",'Dados do app'!C14="",'Dados do app'!D14="",N('Dados do app'!G14)=0),"",IF(N('Dados do app'!J14)>0,"Voos: "&FIXED('Dados do app'!J14,0)&" · ","")&IF(N('Dados do app'!K14)>0,FIXED('Dados do app'!K14,1)&" h de voo · ","")&IF(N('Dados do app'!L14)>0,"altura "&FIXED('Dados ` |
| A51 |  | FÓRMULA | `=IF(AND('Dados do app'!B15="",'Dados do app'!C15="",'Dados do app'!D15="",N('Dados do app'!G15)=0),"",IF('Dados do app'!B15="","–",'Dados do app'!B15))` |
| B51 |  | FÓRMULA | `=IF(AND('Dados do app'!B15="",'Dados do app'!C15="",'Dados do app'!D15="",N('Dados do app'!G15)=0),"",'Dados do app'!C15)` |
| C51 |  | FÓRMULA | `=IF(AND('Dados do app'!B15="",'Dados do app'!C15="",'Dados do app'!D15="",N('Dados do app'!G15)=0),"",'Dados do app'!D15)` |
| E51 |  | FÓRMULA | `=IF(AND('Dados do app'!B15="",'Dados do app'!C15="",'Dados do app'!D15="",N('Dados do app'!G15)=0),"",IF(N('Dados do app'!E15)>0,'Dados do app'!E15,""))` |
| F51 |  | FÓRMULA | `=IF(AND('Dados do app'!B15="",'Dados do app'!C15="",'Dados do app'!D15="",N('Dados do app'!G15)=0),"",IF(N('Dados do app'!F15)>0,'Dados do app'!F15,""))` |
| G51 |  | FÓRMULA | `=IF(AND('Dados do app'!B15="",'Dados do app'!C15="",'Dados do app'!D15="",N('Dados do app'!G15)=0),"",IF(N('Dados do app'!G15)>0,'Dados do app'!G15,""))` |
| H51 |  | FÓRMULA | `=IF(AND('Dados do app'!B15="",'Dados do app'!C15="",'Dados do app'!D15="",N('Dados do app'!G15)=0),"",IF(N('Dados do app'!H15)>0,'Dados do app'!H15,""))` |
| A52 |  | FÓRMULA | `=IF(AND('Dados do app'!B15="",'Dados do app'!C15="",'Dados do app'!D15="",N('Dados do app'!G15)=0),"",IF(N('Dados do app'!J15)>0,"Voos: "&FIXED('Dados do app'!J15,0)&" · ","")&IF(N('Dados do app'!K15)>0,FIXED('Dados do app'!K15,1)&" h de voo · ","")&IF(N('Dados do app'!L15)>0,"altura "&FIXED('Dados ` |
| A53 |  | FÓRMULA | `=IF(AND('Dados do app'!B16="",'Dados do app'!C16="",'Dados do app'!D16="",N('Dados do app'!G16)=0),"",IF('Dados do app'!B16="","–",'Dados do app'!B16))` |
| B53 |  | FÓRMULA | `=IF(AND('Dados do app'!B16="",'Dados do app'!C16="",'Dados do app'!D16="",N('Dados do app'!G16)=0),"",'Dados do app'!C16)` |
| C53 |  | FÓRMULA | `=IF(AND('Dados do app'!B16="",'Dados do app'!C16="",'Dados do app'!D16="",N('Dados do app'!G16)=0),"",'Dados do app'!D16)` |
| E53 |  | FÓRMULA | `=IF(AND('Dados do app'!B16="",'Dados do app'!C16="",'Dados do app'!D16="",N('Dados do app'!G16)=0),"",IF(N('Dados do app'!E16)>0,'Dados do app'!E16,""))` |
| F53 |  | FÓRMULA | `=IF(AND('Dados do app'!B16="",'Dados do app'!C16="",'Dados do app'!D16="",N('Dados do app'!G16)=0),"",IF(N('Dados do app'!F16)>0,'Dados do app'!F16,""))` |
| G53 |  | FÓRMULA | `=IF(AND('Dados do app'!B16="",'Dados do app'!C16="",'Dados do app'!D16="",N('Dados do app'!G16)=0),"",IF(N('Dados do app'!G16)>0,'Dados do app'!G16,""))` |
| H53 |  | FÓRMULA | `=IF(AND('Dados do app'!B16="",'Dados do app'!C16="",'Dados do app'!D16="",N('Dados do app'!G16)=0),"",IF(N('Dados do app'!H16)>0,'Dados do app'!H16,""))` |
| A54 |  | FÓRMULA | `=IF(AND('Dados do app'!B16="",'Dados do app'!C16="",'Dados do app'!D16="",N('Dados do app'!G16)=0),"",IF(N('Dados do app'!J16)>0,"Voos: "&FIXED('Dados do app'!J16,0)&" · ","")&IF(N('Dados do app'!K16)>0,FIXED('Dados do app'!K16,1)&" h de voo · ","")&IF(N('Dados do app'!L16)>0,"altura "&FIXED('Dados ` |
| A55 |  | FÓRMULA | `=IF(AND('Dados do app'!B17="",'Dados do app'!C17="",'Dados do app'!D17="",N('Dados do app'!G17)=0),"",IF('Dados do app'!B17="","–",'Dados do app'!B17))` |
| B55 |  | FÓRMULA | `=IF(AND('Dados do app'!B17="",'Dados do app'!C17="",'Dados do app'!D17="",N('Dados do app'!G17)=0),"",'Dados do app'!C17)` |
| C55 |  | FÓRMULA | `=IF(AND('Dados do app'!B17="",'Dados do app'!C17="",'Dados do app'!D17="",N('Dados do app'!G17)=0),"",'Dados do app'!D17)` |
| E55 |  | FÓRMULA | `=IF(AND('Dados do app'!B17="",'Dados do app'!C17="",'Dados do app'!D17="",N('Dados do app'!G17)=0),"",IF(N('Dados do app'!E17)>0,'Dados do app'!E17,""))` |
| F55 |  | FÓRMULA | `=IF(AND('Dados do app'!B17="",'Dados do app'!C17="",'Dados do app'!D17="",N('Dados do app'!G17)=0),"",IF(N('Dados do app'!F17)>0,'Dados do app'!F17,""))` |
| G55 |  | FÓRMULA | `=IF(AND('Dados do app'!B17="",'Dados do app'!C17="",'Dados do app'!D17="",N('Dados do app'!G17)=0),"",IF(N('Dados do app'!G17)>0,'Dados do app'!G17,""))` |
| H55 |  | FÓRMULA | `=IF(AND('Dados do app'!B17="",'Dados do app'!C17="",'Dados do app'!D17="",N('Dados do app'!G17)=0),"",IF(N('Dados do app'!H17)>0,'Dados do app'!H17,""))` |
| A56 |  | FÓRMULA | `=IF(AND('Dados do app'!B17="",'Dados do app'!C17="",'Dados do app'!D17="",N('Dados do app'!G17)=0),"",IF(N('Dados do app'!J17)>0,"Voos: "&FIXED('Dados do app'!J17,0)&" · ","")&IF(N('Dados do app'!K17)>0,FIXED('Dados do app'!K17,1)&" h de voo · ","")&IF(N('Dados do app'!L17)>0,"altura "&FIXED('Dados ` |
| A57 |  | FÓRMULA | `=IF(AND('Dados do app'!B18="",'Dados do app'!C18="",'Dados do app'!D18="",N('Dados do app'!G18)=0),"",IF('Dados do app'!B18="","–",'Dados do app'!B18))` |
| B57 |  | FÓRMULA | `=IF(AND('Dados do app'!B18="",'Dados do app'!C18="",'Dados do app'!D18="",N('Dados do app'!G18)=0),"",'Dados do app'!C18)` |
| C57 |  | FÓRMULA | `=IF(AND('Dados do app'!B18="",'Dados do app'!C18="",'Dados do app'!D18="",N('Dados do app'!G18)=0),"",'Dados do app'!D18)` |
| E57 |  | FÓRMULA | `=IF(AND('Dados do app'!B18="",'Dados do app'!C18="",'Dados do app'!D18="",N('Dados do app'!G18)=0),"",IF(N('Dados do app'!E18)>0,'Dados do app'!E18,""))` |
| F57 |  | FÓRMULA | `=IF(AND('Dados do app'!B18="",'Dados do app'!C18="",'Dados do app'!D18="",N('Dados do app'!G18)=0),"",IF(N('Dados do app'!F18)>0,'Dados do app'!F18,""))` |
| G57 |  | FÓRMULA | `=IF(AND('Dados do app'!B18="",'Dados do app'!C18="",'Dados do app'!D18="",N('Dados do app'!G18)=0),"",IF(N('Dados do app'!G18)>0,'Dados do app'!G18,""))` |
| H57 |  | FÓRMULA | `=IF(AND('Dados do app'!B18="",'Dados do app'!C18="",'Dados do app'!D18="",N('Dados do app'!G18)=0),"",IF(N('Dados do app'!H18)>0,'Dados do app'!H18,""))` |
| A58 |  | FÓRMULA | `=IF(AND('Dados do app'!B18="",'Dados do app'!C18="",'Dados do app'!D18="",N('Dados do app'!G18)=0),"",IF(N('Dados do app'!J18)>0,"Voos: "&FIXED('Dados do app'!J18,0)&" · ","")&IF(N('Dados do app'!K18)>0,FIXED('Dados do app'!K18,1)&" h de voo · ","")&IF(N('Dados do app'!L18)>0,"altura "&FIXED('Dados ` |
| A59 |  | FÓRMULA | `=IF(AND('Dados do app'!B19="",'Dados do app'!C19="",'Dados do app'!D19="",N('Dados do app'!G19)=0),"",IF('Dados do app'!B19="","–",'Dados do app'!B19))` |
| B59 |  | FÓRMULA | `=IF(AND('Dados do app'!B19="",'Dados do app'!C19="",'Dados do app'!D19="",N('Dados do app'!G19)=0),"",'Dados do app'!C19)` |
| C59 |  | FÓRMULA | `=IF(AND('Dados do app'!B19="",'Dados do app'!C19="",'Dados do app'!D19="",N('Dados do app'!G19)=0),"",'Dados do app'!D19)` |
| E59 |  | FÓRMULA | `=IF(AND('Dados do app'!B19="",'Dados do app'!C19="",'Dados do app'!D19="",N('Dados do app'!G19)=0),"",IF(N('Dados do app'!E19)>0,'Dados do app'!E19,""))` |
| F59 |  | FÓRMULA | `=IF(AND('Dados do app'!B19="",'Dados do app'!C19="",'Dados do app'!D19="",N('Dados do app'!G19)=0),"",IF(N('Dados do app'!F19)>0,'Dados do app'!F19,""))` |
| G59 |  | FÓRMULA | `=IF(AND('Dados do app'!B19="",'Dados do app'!C19="",'Dados do app'!D19="",N('Dados do app'!G19)=0),"",IF(N('Dados do app'!G19)>0,'Dados do app'!G19,""))` |
| H59 |  | FÓRMULA | `=IF(AND('Dados do app'!B19="",'Dados do app'!C19="",'Dados do app'!D19="",N('Dados do app'!G19)=0),"",IF(N('Dados do app'!H19)>0,'Dados do app'!H19,""))` |
| A60 |  | FÓRMULA | `=IF(AND('Dados do app'!B19="",'Dados do app'!C19="",'Dados do app'!D19="",N('Dados do app'!G19)=0),"",IF(N('Dados do app'!J19)>0,"Voos: "&FIXED('Dados do app'!J19,0)&" · ","")&IF(N('Dados do app'!K19)>0,FIXED('Dados do app'!K19,1)&" h de voo · ","")&IF(N('Dados do app'!L19)>0,"altura "&FIXED('Dados ` |
| A61 |  | FÓRMULA | `=IF(AND('Dados do app'!B20="",'Dados do app'!C20="",'Dados do app'!D20="",N('Dados do app'!G20)=0),"",IF('Dados do app'!B20="","–",'Dados do app'!B20))` |
| B61 |  | FÓRMULA | `=IF(AND('Dados do app'!B20="",'Dados do app'!C20="",'Dados do app'!D20="",N('Dados do app'!G20)=0),"",'Dados do app'!C20)` |
| C61 |  | FÓRMULA | `=IF(AND('Dados do app'!B20="",'Dados do app'!C20="",'Dados do app'!D20="",N('Dados do app'!G20)=0),"",'Dados do app'!D20)` |
| E61 |  | FÓRMULA | `=IF(AND('Dados do app'!B20="",'Dados do app'!C20="",'Dados do app'!D20="",N('Dados do app'!G20)=0),"",IF(N('Dados do app'!E20)>0,'Dados do app'!E20,""))` |
| F61 |  | FÓRMULA | `=IF(AND('Dados do app'!B20="",'Dados do app'!C20="",'Dados do app'!D20="",N('Dados do app'!G20)=0),"",IF(N('Dados do app'!F20)>0,'Dados do app'!F20,""))` |
| G61 |  | FÓRMULA | `=IF(AND('Dados do app'!B20="",'Dados do app'!C20="",'Dados do app'!D20="",N('Dados do app'!G20)=0),"",IF(N('Dados do app'!G20)>0,'Dados do app'!G20,""))` |
| H61 |  | FÓRMULA | `=IF(AND('Dados do app'!B20="",'Dados do app'!C20="",'Dados do app'!D20="",N('Dados do app'!G20)=0),"",IF(N('Dados do app'!H20)>0,'Dados do app'!H20,""))` |
| A62 |  | FÓRMULA | `=IF(AND('Dados do app'!B20="",'Dados do app'!C20="",'Dados do app'!D20="",N('Dados do app'!G20)=0),"",IF(N('Dados do app'!J20)>0,"Voos: "&FIXED('Dados do app'!J20,0)&" · ","")&IF(N('Dados do app'!K20)>0,FIXED('Dados do app'!K20,1)&" h de voo · ","")&IF(N('Dados do app'!L20)>0,"altura "&FIXED('Dados ` |
| A63 |  | FÓRMULA | `=IF(AND(N('Dados do app'!$G$21)=0,N('Dados do app'!$K$21)=0),"Nenhuma aplicação lançada na aba Dados do app.","TOTAL DA OPERAÇÃO")` |
| G63 |  | FÓRMULA | `='Dados do app'!$G$21` |
| H63 |  | FÓRMULA | `='Dados do app'!$H$21` |
| F66 | Valor do serviço por hectare | FÓRMULA | `='Resultado'!$B$24` |
| F67 | Valor previsto na proposta | FÓRMULA | `='Orçamento'!$F$25` |
| F68 | Valor final do serviço (área tratada × valor por ha) | FÓRMULA | `='Previsto x Realizado'!$C$75` |
| F69 | Dias de campo a mais que o previsto | FÓRMULA | `=MAX(0,'Previsto x Realizado'!$B$88)` |
| C70 | Pagamento | FÓRMULA | `='Orçamento'!$C$28` |
| A73 |  | ENTRADA | |
| B73 |  | ENTRADA | |
| C73 |  | ENTRADA | |
| D73 |  | ENTRADA | |
| E73 |  | ENTRADA | |
| F73 |  | ENTRADA | |
| G73 |  | ENTRADA | |
| H73 |  | ENTRADA | |
| A74 |  | ENTRADA | |
| B74 |  | ENTRADA | |
| C74 |  | ENTRADA | |
| D74 |  | ENTRADA | |
| E74 |  | ENTRADA | |
| F74 |  | ENTRADA | |
| G74 |  | ENTRADA | |
| H74 |  | ENTRADA | |
| A75 |  | ENTRADA | |
| B75 |  | ENTRADA | |
| C75 |  | ENTRADA | |
| D75 |  | ENTRADA | |
| E75 |  | ENTRADA | |
| F75 |  | ENTRADA | |
| G75 |  | ENTRADA | |
| H75 |  | ENTRADA | |
| A76 |  | ENTRADA | |
| B76 |  | ENTRADA | |
| C76 |  | ENTRADA | |
| D76 |  | ENTRADA | |
| E76 |  | ENTRADA | |
| F76 |  | ENTRADA | |
| G76 |  | ENTRADA | |
| H76 |  | ENTRADA | |

## Relatório interno

| célula | rótulo | tipo | conteúdo |
|---|---|---|---|
| B6 | Receita | FÓRMULA | `=IF('Previsto x Realizado'!B75="","",'Previsto x Realizado'!B75)` |
| C6 | Receita | FÓRMULA | `=IF('Previsto x Realizado'!C75="","",'Previsto x Realizado'!C75)` |
| D6 | Receita | FÓRMULA | `=IF('Previsto x Realizado'!D75="","",'Previsto x Realizado'!D75)` |
| E6 | Receita | FÓRMULA | `=IF('Previsto x Realizado'!E75="","",'Previsto x Realizado'!E75)` |
| B7 | Impostos, inadimplência, taxas e custo financeiro | FÓRMULA | `=IF('Previsto x Realizado'!B76="","",'Previsto x Realizado'!B76)` |
| C7 | Impostos, inadimplência, taxas e custo financeiro | FÓRMULA | `=IF('Previsto x Realizado'!C76="","",'Previsto x Realizado'!C76)` |
| D7 | Impostos, inadimplência, taxas e custo financeiro | FÓRMULA | `=IF('Previsto x Realizado'!D76="","",'Previsto x Realizado'!D76)` |
| E7 | Impostos, inadimplência, taxas e custo financeiro | FÓRMULA | `=IF('Previsto x Realizado'!E76="","",'Previsto x Realizado'!E76)` |
| B8 | Custo total | FÓRMULA | `=IF('Previsto x Realizado'!B77="","",'Previsto x Realizado'!B77)` |
| C8 | Custo total | FÓRMULA | `=IF('Previsto x Realizado'!C77="","",'Previsto x Realizado'!C77)` |
| D8 | Custo total | FÓRMULA | `=IF('Previsto x Realizado'!D77="","",'Previsto x Realizado'!D77)` |
| E8 | Custo total | FÓRMULA | `=IF('Previsto x Realizado'!E77="","",'Previsto x Realizado'!E77)` |
| B9 | Ganho do(s) piloto(s) | FÓRMULA | `=IF('Previsto x Realizado'!B78="","",'Previsto x Realizado'!B78)` |
| C9 | Ganho do(s) piloto(s) | FÓRMULA | `=IF('Previsto x Realizado'!C78="","",'Previsto x Realizado'!C78)` |
| D9 | Ganho do(s) piloto(s) | FÓRMULA | `=IF('Previsto x Realizado'!D78="","",'Previsto x Realizado'!D78)` |
| E9 | Ganho do(s) piloto(s) | FÓRMULA | `=IF('Previsto x Realizado'!E78="","",'Previsto x Realizado'!E78)` |
| B10 | LUCRO LÍQUIDO DO DONO | FÓRMULA | `=IF('Previsto x Realizado'!B79="","",'Previsto x Realizado'!B79)` |
| C10 | LUCRO LÍQUIDO DO DONO | FÓRMULA | `=IF('Previsto x Realizado'!C79="","",'Previsto x Realizado'!C79)` |
| D10 | LUCRO LÍQUIDO DO DONO | FÓRMULA | `=IF('Previsto x Realizado'!D79="","",'Previsto x Realizado'!D79)` |
| E10 | LUCRO LÍQUIDO DO DONO | FÓRMULA | `=IF('Previsto x Realizado'!E79="","",'Previsto x Realizado'!E79)` |
| B11 | Margem líquida do dono | FÓRMULA | `=IF('Previsto x Realizado'!B80="","",'Previsto x Realizado'!B80)` |
| C11 | Margem líquida do dono | FÓRMULA | `=IF('Previsto x Realizado'!C80="","",'Previsto x Realizado'!C80)` |
| D11 | Margem líquida do dono | FÓRMULA | `=IF('Previsto x Realizado'!D80="","",'Previsto x Realizado'!D80)` |
| E11 | Margem líquida do dono | FÓRMULA | `=IF('Previsto x Realizado'!E80="","",'Previsto x Realizado'!E80)` |
| B12 | Lucro do dono por dia de campo | FÓRMULA | `=IF('Previsto x Realizado'!B81="","",'Previsto x Realizado'!B81)` |
| C12 | Lucro do dono por dia de campo | FÓRMULA | `=IF('Previsto x Realizado'!C81="","",'Previsto x Realizado'!C81)` |
| D12 | Lucro do dono por dia de campo | FÓRMULA | `=IF('Previsto x Realizado'!D81="","",'Previsto x Realizado'!D81)` |
| E12 | Lucro do dono por dia de campo | FÓRMULA | `=IF('Previsto x Realizado'!E81="","",'Previsto x Realizado'!E81)` |
| B13 | Custo total por hectare | FÓRMULA | `=IF('Previsto x Realizado'!B82="","",'Previsto x Realizado'!B82)` |
| C13 | Custo total por hectare | FÓRMULA | `=IF('Previsto x Realizado'!C82="","",'Previsto x Realizado'!C82)` |
| D13 | Custo total por hectare | FÓRMULA | `=IF('Previsto x Realizado'!D82="","",'Previsto x Realizado'!D82)` |
| E13 | Custo total por hectare | FÓRMULA | `=IF('Previsto x Realizado'!E82="","",'Previsto x Realizado'!E82)` |
| B14 | Auxiliar(es) – total de diárias | FÓRMULA | `=IF('Previsto x Realizado'!B83="","",'Previsto x Realizado'!B83)` |
| C14 | Auxiliar(es) – total de diárias | FÓRMULA | `=IF('Previsto x Realizado'!C83="","",'Previsto x Realizado'!C83)` |
| D14 | Auxiliar(es) – total de diárias | FÓRMULA | `=IF('Previsto x Realizado'!D83="","",'Previsto x Realizado'!D83)` |
| E14 | Auxiliar(es) – total de diárias | FÓRMULA | `=IF('Previsto x Realizado'!E83="","",'Previsto x Realizado'!E83)` |
| A15 |  | FÓRMULA | `='Previsto x Realizado'!$B$84` |
| B19 | Dias de campo | FÓRMULA | `=IF('Previsto x Realizado'!B22="","",'Previsto x Realizado'!B22)` |
| C19 | Dias de campo | FÓRMULA | `=IF('Previsto x Realizado'!C22="","",'Previsto x Realizado'!C22)` |
| D19 | Dias de campo | FÓRMULA | `=IF('Previsto x Realizado'!D22="","",'Previsto x Realizado'!D22)` |
| E19 | Dias de campo | FÓRMULA | `=IF('Previsto x Realizado'!E22="","",'Previsto x Realizado'!E22)` |
| B20 | Hectares aplicados | FÓRMULA | `=IF('Previsto x Realizado'!B23="","",'Previsto x Realizado'!B23)` |
| C20 | Hectares aplicados | FÓRMULA | `=IF('Previsto x Realizado'!C23="","",'Previsto x Realizado'!C23)` |
| D20 | Hectares aplicados | FÓRMULA | `=IF('Previsto x Realizado'!D23="","",'Previsto x Realizado'!D23)` |
| E20 | Hectares aplicados | FÓRMULA | `=IF('Previsto x Realizado'!E23="","",'Previsto x Realizado'!E23)` |
| B21 | Hectares por dia | FÓRMULA | `=IF('Previsto x Realizado'!B24="","",'Previsto x Realizado'!B24)` |
| C21 | Hectares por dia | FÓRMULA | `=IF('Previsto x Realizado'!C24="","",'Previsto x Realizado'!C24)` |
| D21 | Hectares por dia | FÓRMULA | `=IF('Previsto x Realizado'!D24="","",'Previsto x Realizado'!D24)` |
| E21 | Hectares por dia | FÓRMULA | `=IF('Previsto x Realizado'!E24="","",'Previsto x Realizado'!E24)` |
| B22 | Horas de voo de pulverização | FÓRMULA | `=IF('Previsto x Realizado'!B25="","",'Previsto x Realizado'!B25)` |
| C22 | Horas de voo de pulverização | FÓRMULA | `=IF('Previsto x Realizado'!C25="","",'Previsto x Realizado'!C25)` |
| D22 | Horas de voo de pulverização | FÓRMULA | `=IF('Previsto x Realizado'!D25="","",'Previsto x Realizado'!D25)` |
| E22 | Horas de voo de pulverização | FÓRMULA | `=IF('Previsto x Realizado'!E25="","",'Previsto x Realizado'!E25)` |
| B23 | Horas de voo de mapeamento | FÓRMULA | `=IF('Previsto x Realizado'!B26="","",'Previsto x Realizado'!B26)` |
| C23 | Horas de voo de mapeamento | FÓRMULA | `=IF('Previsto x Realizado'!C26="","",'Previsto x Realizado'!C26)` |
| D23 | Horas de voo de mapeamento | FÓRMULA | `=IF('Previsto x Realizado'!D26="","",'Previsto x Realizado'!D26)` |
| E23 | Horas de voo de mapeamento | FÓRMULA | `=IF('Previsto x Realizado'!E26="","",'Previsto x Realizado'!E26)` |
| B24 | Horas da equipe em campo | FÓRMULA | `=IF('Previsto x Realizado'!B27="","",'Previsto x Realizado'!B27)` |
| C24 | Horas da equipe em campo | FÓRMULA | `=IF('Previsto x Realizado'!C27="","",'Previsto x Realizado'!C27)` |
| D24 | Horas da equipe em campo | FÓRMULA | `=IF('Previsto x Realizado'!D27="","",'Previsto x Realizado'!D27)` |
| E24 | Horas da equipe em campo | FÓRMULA | `=IF('Previsto x Realizado'!E27="","",'Previsto x Realizado'!E27)` |
| B25 | Ciclos de bateria | FÓRMULA | `=IF('Previsto x Realizado'!B28="","",'Previsto x Realizado'!B28)` |
| C25 | Ciclos de bateria | FÓRMULA | `=IF('Previsto x Realizado'!C28="","",'Previsto x Realizado'!C28)` |
| D25 | Ciclos de bateria | FÓRMULA | `=IF('Previsto x Realizado'!D28="","",'Previsto x Realizado'!D28)` |
| E25 | Ciclos de bateria | FÓRMULA | `=IF('Previsto x Realizado'!E28="","",'Previsto x Realizado'!E28)` |
| B26 | Diesel do gerador (L) | FÓRMULA | `=IF('Previsto x Realizado'!B29="","",'Previsto x Realizado'!B29)` |
| C26 | Diesel do gerador (L) | FÓRMULA | `=IF('Previsto x Realizado'!C29="","",'Previsto x Realizado'!C29)` |
| D26 | Diesel do gerador (L) | FÓRMULA | `=IF('Previsto x Realizado'!D29="","",'Previsto x Realizado'!D29)` |
| E26 | Diesel do gerador (L) | FÓRMULA | `=IF('Previsto x Realizado'!E29="","",'Previsto x Realizado'!E29)` |
| B27 | Diesel da Hilux (L) | FÓRMULA | `=IF('Previsto x Realizado'!B30="","",'Previsto x Realizado'!B30)` |
| C27 | Diesel da Hilux (L) | FÓRMULA | `=IF('Previsto x Realizado'!C30="","",'Previsto x Realizado'!C30)` |
| D27 | Diesel da Hilux (L) | FÓRMULA | `=IF('Previsto x Realizado'!D30="","",'Previsto x Realizado'!D30)` |
| E27 | Diesel da Hilux (L) | FÓRMULA | `=IF('Previsto x Realizado'!E30="","",'Previsto x Realizado'!E30)` |
| B28 | Km rodados | FÓRMULA | `=IF('Previsto x Realizado'!B31="","",'Previsto x Realizado'!B31)` |
| C28 | Km rodados | FÓRMULA | `=IF('Previsto x Realizado'!C31="","",'Previsto x Realizado'!C31)` |
| D28 | Km rodados | FÓRMULA | `=IF('Previsto x Realizado'!D31="","",'Previsto x Realizado'!D31)` |
| E28 | Km rodados | FÓRMULA | `=IF('Previsto x Realizado'!E31="","",'Previsto x Realizado'!E31)` |
| A32 |  | FÓRMULA | `='Previsto x Realizado'!$A$35` |
| B32 |  | FÓRMULA | `='Previsto x Realizado'!B35` |
| C32 |  | FÓRMULA | `='Previsto x Realizado'!C35` |
| D32 |  | FÓRMULA | `='Previsto x Realizado'!D35` |
| E32 |  | FÓRMULA | `=IF('Previsto x Realizado'!E35="","",'Previsto x Realizado'!E35)` |
| A33 |  | FÓRMULA | `='Previsto x Realizado'!$A$36` |
| B33 |  | FÓRMULA | `='Previsto x Realizado'!B36` |
| C33 |  | FÓRMULA | `='Previsto x Realizado'!C36` |
| D33 |  | FÓRMULA | `='Previsto x Realizado'!D36` |
| E33 |  | FÓRMULA | `=IF('Previsto x Realizado'!E36="","",'Previsto x Realizado'!E36)` |
| A34 |  | FÓRMULA | `='Previsto x Realizado'!$A$37` |
| B34 |  | FÓRMULA | `='Previsto x Realizado'!B37` |
| C34 |  | FÓRMULA | `='Previsto x Realizado'!C37` |
| D34 |  | FÓRMULA | `='Previsto x Realizado'!D37` |
| E34 |  | FÓRMULA | `=IF('Previsto x Realizado'!E37="","",'Previsto x Realizado'!E37)` |
| A35 |  | FÓRMULA | `='Previsto x Realizado'!$A$38` |
| B35 |  | FÓRMULA | `='Previsto x Realizado'!B38` |
| C35 |  | FÓRMULA | `='Previsto x Realizado'!C38` |
| D35 |  | FÓRMULA | `='Previsto x Realizado'!D38` |
| E35 |  | FÓRMULA | `=IF('Previsto x Realizado'!E38="","",'Previsto x Realizado'!E38)` |
| A36 |  | FÓRMULA | `='Previsto x Realizado'!$A$39` |
| B36 |  | FÓRMULA | `='Previsto x Realizado'!B39` |
| C36 |  | FÓRMULA | `='Previsto x Realizado'!C39` |
| D36 |  | FÓRMULA | `='Previsto x Realizado'!D39` |
| E36 |  | FÓRMULA | `=IF('Previsto x Realizado'!E39="","",'Previsto x Realizado'!E39)` |
| A37 |  | FÓRMULA | `='Previsto x Realizado'!$A$40` |
| B37 |  | FÓRMULA | `='Previsto x Realizado'!B40` |
| C37 |  | FÓRMULA | `='Previsto x Realizado'!C40` |
| D37 |  | FÓRMULA | `='Previsto x Realizado'!D40` |
| E37 |  | FÓRMULA | `=IF('Previsto x Realizado'!E40="","",'Previsto x Realizado'!E40)` |
| A38 |  | FÓRMULA | `='Previsto x Realizado'!$A$41` |
| B38 |  | FÓRMULA | `='Previsto x Realizado'!B41` |
| C38 |  | FÓRMULA | `='Previsto x Realizado'!C41` |
| D38 |  | FÓRMULA | `='Previsto x Realizado'!D41` |
| E38 |  | FÓRMULA | `=IF('Previsto x Realizado'!E41="","",'Previsto x Realizado'!E41)` |
| A39 |  | FÓRMULA | `='Previsto x Realizado'!$A$42` |
| B39 |  | FÓRMULA | `='Previsto x Realizado'!B42` |
| C39 |  | FÓRMULA | `='Previsto x Realizado'!C42` |
| D39 |  | FÓRMULA | `='Previsto x Realizado'!D42` |
| E39 |  | FÓRMULA | `=IF('Previsto x Realizado'!E42="","",'Previsto x Realizado'!E42)` |
| A40 |  | FÓRMULA | `='Previsto x Realizado'!$A$43` |
| B40 |  | FÓRMULA | `='Previsto x Realizado'!B43` |
| C40 |  | FÓRMULA | `='Previsto x Realizado'!C43` |
| D40 |  | FÓRMULA | `='Previsto x Realizado'!D43` |
| E40 |  | FÓRMULA | `=IF('Previsto x Realizado'!E43="","",'Previsto x Realizado'!E43)` |
| A41 |  | FÓRMULA | `='Previsto x Realizado'!$A$44` |
| B41 |  | FÓRMULA | `='Previsto x Realizado'!B44` |
| C41 |  | FÓRMULA | `='Previsto x Realizado'!C44` |
| D41 |  | FÓRMULA | `='Previsto x Realizado'!D44` |
| E41 |  | FÓRMULA | `=IF('Previsto x Realizado'!E44="","",'Previsto x Realizado'!E44)` |
| A42 |  | FÓRMULA | `='Previsto x Realizado'!$A$45` |
| B42 |  | FÓRMULA | `='Previsto x Realizado'!B45` |
| C42 |  | FÓRMULA | `='Previsto x Realizado'!C45` |
| D42 |  | FÓRMULA | `='Previsto x Realizado'!D45` |
| E42 |  | FÓRMULA | `=IF('Previsto x Realizado'!E45="","",'Previsto x Realizado'!E45)` |
| A43 |  | FÓRMULA | `='Previsto x Realizado'!$A$46` |
| B43 |  | FÓRMULA | `='Previsto x Realizado'!B46` |
| C43 |  | FÓRMULA | `='Previsto x Realizado'!C46` |
| D43 |  | FÓRMULA | `='Previsto x Realizado'!D46` |
| E43 |  | FÓRMULA | `=IF('Previsto x Realizado'!E46="","",'Previsto x Realizado'!E46)` |
| A44 |  | FÓRMULA | `='Previsto x Realizado'!$A$47` |
| B44 |  | FÓRMULA | `='Previsto x Realizado'!B47` |
| C44 |  | FÓRMULA | `='Previsto x Realizado'!C47` |
| D44 |  | FÓRMULA | `='Previsto x Realizado'!D47` |
| E44 |  | FÓRMULA | `=IF('Previsto x Realizado'!E47="","",'Previsto x Realizado'!E47)` |
| A45 |  | FÓRMULA | `='Previsto x Realizado'!$A$48` |
| B45 |  | FÓRMULA | `='Previsto x Realizado'!B48` |
| C45 |  | FÓRMULA | `='Previsto x Realizado'!C48` |
| D45 |  | FÓRMULA | `='Previsto x Realizado'!D48` |
| E45 |  | FÓRMULA | `=IF('Previsto x Realizado'!E48="","",'Previsto x Realizado'!E48)` |
| A46 |  | FÓRMULA | `='Previsto x Realizado'!$A$49` |
| B46 |  | FÓRMULA | `='Previsto x Realizado'!B49` |
| C46 |  | FÓRMULA | `='Previsto x Realizado'!C49` |
| D46 |  | FÓRMULA | `='Previsto x Realizado'!D49` |
| E46 |  | FÓRMULA | `=IF('Previsto x Realizado'!E49="","",'Previsto x Realizado'!E49)` |
| A47 |  | FÓRMULA | `='Previsto x Realizado'!$A$50` |
| B47 |  | FÓRMULA | `='Previsto x Realizado'!B50` |
| C47 |  | FÓRMULA | `='Previsto x Realizado'!C50` |
| D47 |  | FÓRMULA | `='Previsto x Realizado'!D50` |
| E47 |  | FÓRMULA | `=IF('Previsto x Realizado'!E50="","",'Previsto x Realizado'!E50)` |
| A48 |  | FÓRMULA | `='Previsto x Realizado'!$A$51` |
| B48 |  | FÓRMULA | `='Previsto x Realizado'!B51` |
| C48 |  | FÓRMULA | `='Previsto x Realizado'!C51` |
| D48 |  | FÓRMULA | `='Previsto x Realizado'!D51` |
| E48 |  | FÓRMULA | `=IF('Previsto x Realizado'!E51="","",'Previsto x Realizado'!E51)` |
| A49 |  | FÓRMULA | `='Previsto x Realizado'!$A$52` |
| B49 |  | FÓRMULA | `='Previsto x Realizado'!B52` |
| C49 |  | FÓRMULA | `='Previsto x Realizado'!C52` |
| D49 |  | FÓRMULA | `='Previsto x Realizado'!D52` |
| E49 |  | FÓRMULA | `=IF('Previsto x Realizado'!E52="","",'Previsto x Realizado'!E52)` |
| A50 |  | FÓRMULA | `='Previsto x Realizado'!$A$53` |
| B50 |  | FÓRMULA | `='Previsto x Realizado'!B53` |
| C50 |  | FÓRMULA | `='Previsto x Realizado'!C53` |
| D50 |  | FÓRMULA | `='Previsto x Realizado'!D53` |
| E50 |  | FÓRMULA | `=IF('Previsto x Realizado'!E53="","",'Previsto x Realizado'!E53)` |
| A51 |  | FÓRMULA | `='Previsto x Realizado'!$A$54` |
| B51 |  | FÓRMULA | `='Previsto x Realizado'!B54` |
| C51 |  | FÓRMULA | `='Previsto x Realizado'!C54` |
| D51 |  | FÓRMULA | `='Previsto x Realizado'!D54` |
| E51 |  | FÓRMULA | `=IF('Previsto x Realizado'!E54="","",'Previsto x Realizado'!E54)` |
| A52 |  | FÓRMULA | `='Previsto x Realizado'!$A$55` |
| B52 |  | FÓRMULA | `='Previsto x Realizado'!B55` |
| C52 |  | FÓRMULA | `='Previsto x Realizado'!C55` |
| D52 |  | FÓRMULA | `='Previsto x Realizado'!D55` |
| E52 |  | FÓRMULA | `=IF('Previsto x Realizado'!E55="","",'Previsto x Realizado'!E55)` |
| A53 |  | FÓRMULA | `='Previsto x Realizado'!$A$56` |
| B53 |  | FÓRMULA | `='Previsto x Realizado'!B56` |
| C53 |  | FÓRMULA | `='Previsto x Realizado'!C56` |
| D53 |  | FÓRMULA | `='Previsto x Realizado'!D56` |
| E53 |  | FÓRMULA | `=IF('Previsto x Realizado'!E56="","",'Previsto x Realizado'!E56)` |
| A54 |  | FÓRMULA | `='Previsto x Realizado'!$A$57` |
| B54 |  | FÓRMULA | `='Previsto x Realizado'!B57` |
| C54 |  | FÓRMULA | `='Previsto x Realizado'!C57` |
| D54 |  | FÓRMULA | `='Previsto x Realizado'!D57` |
| E54 |  | FÓRMULA | `=IF('Previsto x Realizado'!E57="","",'Previsto x Realizado'!E57)` |
| D57 | Total de imprevistos lançados | FÓRMULA | `='Previsto x Realizado'!$C$67` |
| D58 | Contingência prevista (colchão) | FÓRMULA | `='Previsto x Realizado'!$B$68` |
| D59 | Custo real total (sem a porcentagem do piloto) | FÓRMULA | `='Previsto x Realizado'!$B$71` |
| D60 | Folga (+) ou estouro (−) da contingência | FÓRMULA | `='Previsto x Realizado'!$B$70` |
| D61 | Dias de campo a mais que o previsto | FÓRMULA | `='Previsto x Realizado'!$B$88` |
| D62 | Custo de UM dia a mais na fazenda | FÓRMULA | `='Previsto x Realizado'!$B$87` |
| D63 | Custo estimado dos dias a mais | FÓRMULA | `='Previsto x Realizado'!$B$89` |

## Como medir

| célula | rótulo | tipo | conteúdo |
|---|---|---|---|