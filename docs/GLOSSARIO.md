# Glossário: termo da planilha → nome no código

O código, o banco e os commits ficam em inglês (ADR-0003), e a interface em português.
Este glossário cresce a cada tarefa do motor. O mapa completo célula → função está em `docs/MOTOR.md`.

## Abas e módulos do motor (`src/engine`)
| Planilha | Código |
|---|---|
| Parâmetros | `CompanySettings` |
| Equipamentos | `Equipment`, módulo `equipment` |
| 1-ANTES | `JobInput.before`, módulo `stages` |
| Compras | `JobInput.purchases` (`JobPurchase`) |
| 2-DURANTE | `JobInput.during`, módulos `productivity` e `stages` |
| 3-APÓS | `JobInput.after`, módulo `stages` |
| Resultado | módulo `pricing` |
| Cenários | módulo `scenarios` |
| Diário de campo | `FieldLog` (`field_log`) |
| Dados do app | `FieldApplication` (`field_application`) |
| Imprevistos | `JobExtra` (`job_extra`) |
| Previsto x Realizado | `Closing`, módulo `closing` |

## Termos do negócio
| Planilha | Código |
|---|---|
| serviço | `job` |
| orçamento / proposta | `quote` |
| fechamento | `closing` |
| previsto / realizado | `planned` / `actual` |
| auxiliar | `helper` |
| piloto | `pilot` |
| diária | `daily_rate` |
| dia de campo / dia de viagem | `field_day` / `travel_day` |
| sortie (um voo, um tanque) | `sortie` |
| ciclo de bateria | `battery_cycle` |
| tanque | `tank` |
| largura de faixa | `swath_width` |
| eficiência de campo | `field_efficiency` |
| tempo em solo | `ground_time` |
| autonomia | `endurance` |
| carregador | `charger` |
| gerador | `generator` |
| veículo | `vehicle` |
| drone de mapeamento | `mapping_drone` |
| EPI | `ppe` (equipamento de proteção individual) |
| equipamentos de apoio | `support_equipment` |
| depreciação | `depreciation` |
| custo de capital (oportunidade) | `capital_cost` |
| revenda ao fim da vida útil | `resale_pct` |
| vida útil | `life_hours`, `life_years`, `life_km` |
| custos fixos mensais | `monthly_fixed_costs` |
| contingência | `contingency` |
| inadimplência | `bad_debt` |
| custo financeiro do prazo | `financing_cost` |
| divisor do preço | `price_divisor` |
| margem desejada / margem real | `target_margin` / `actual_margin` |
| base do piloto: receita bruta / sem impostos / lucro | `gross_revenue` / `net_revenue` / `profit` |
| categoria de custo | `cost_category` |
| compra | `job_purchase` |
| imprevisto | `job_extra` |
| perda por vento, clima e paradas | `weather_loss` |
| horas por hectare (`hha`) | `hours_per_ha` |
| situação OK / ALERTA | `status: "ok" \| "alert"` |
| tipo de custo (por hectare, por hora de campo, por dia, por viagem, por km, fixo, viagens extras) | `CostDriver` (`perHa`, `perFieldHour`, `perFieldDay`, `perTrip`, `perKm`, `fixed`, `extraTrips`) |
| categoria de custo ("para onde vai o dinheiro") | `CostCategory` |
| divisor do preço | `priceDivisor` |
| preço adotado / praticado | `adoptedPricePerHa` |
| motor de cenários | `costByDriver` + `computeScenarios` |
| situação do preço (prejuízo, abaixo da margem, OK) | `ProfitStatus` (`loss`, `below_target`, `ok`) |
| calcular o serviço | `computeJob` |
| "Por que este valor?" (receita de cada custo) | `explainCosts` → `CostExplanation` (parcelas `ExplainPart`, fatores `ExplainFactor`) |
