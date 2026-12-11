# F4 – Cadastros (parâmetros, equipamentos, clientes)

> Cole este arquivo no Claude Code. Antes: `/clear`, e diga "leia CLAUDE.md, docs/DOMINIO.md, docs/DESIGN.md e as fases anteriores concluídas". Comece em **modo de planejamento**, apresente alternativas e **aguarde minha escolha** antes de implementar. Se surgir problema, pare e pergunte.

## Objetivo
Telas e tabelas para o usuário cadastrar uma vez o que se repete em todo serviço, com valores de exemplo editáveis e ajuda em cada campo.

## Tarefas
- **T4.1** Migrations + RLS: `org_settings` (Parâmetros), `drones`, `batteries` (kit por drone), `generators`, `vehicles`, `mapping_drones`, `ppe_items` (EPIs: comprar neste serviço? / quantidade por pessoa / vida útil), `support_gear`, `clients`, `properties` (propriedade/talhão: nome, município/UF, área, coordenadas opcionais). Soft delete e `updated_at`.
- **T4.2** Tela **Parâmetros da empresa** (6 seções da planilha: combustível e energia; pagamento de pessoas; hospedagem; capital e uso anual; custos fixos mensais; impostos/riscos/margem). Mostrar ao vivo os derivados (total de custos fixos, custo fixo por hora, divisor do preço) vindos do motor.
- **T4.3** Tela **Equipamentos** com abas: Drones (até 3), Baterias, Gerador, Veículo, Drone de mapeamento, EPIs, Apoio. Mostrar o **custo por hora calculado** em destaque (depreciação, capital, seguro e reserva, bateria por ciclo).
- **T4.4** **Presets de equipamento** (ex.: DJI Agras T70P, T50, T40, T25, Mavic 3 Enterprise/Multispectral): valores técnicos vindos de fonte oficial **consultada e citada**, marcados "a confirmar com o fabricante", sempre editáveis. Não inventar números. (Apresente alternativas: tabela estática no repo × cadastro editável pelo administrador do produto.)
- **T4.5** Cadastro de **clientes e propriedades** (CRUD, busca, histórico de serviços do cliente – a lista fica vazia até a F5).
- **T4.6** **Checklist de configuração** no painel ("Faltam 3 passos para orçar com precisão"): destaca campos ainda com valor de exemplo.
- **T4.7** Importação opcional dos números a partir da planilha antiga (CSV simples com modelo para baixar) – apresente se vale a pena agora ou depois.
- **T4.8** Validações com mensagens úteis (ex.: "vida útil em horas deve ser maior que 0"); impedir configurações que gerem divisão por zero.
- **T4.9** Testes: Zod, formulários, E2E "cadastrar drone → ver custo/hora igual ao golden".

## Critérios de aceite
- Custo por hora do drone e custo da bateria por ciclo, com os dados de exemplo, **iguais à planilha**.
- Alterar um parâmetro atualiza todos os derivados na tela em < 100 ms, sem recarregar.
- Nenhum valor de exemplo aparece como se fosse real em documento emitido (ver F6).

## Revisão de design (plugin de frontend) – obrigatória nesta fase
Siga o item 7.2 do `CLAUDE.md`: plano com o plugin `frontend-design`, revisão contra `docs/DESIGN.md`, **meu "ok" antes de montar**, capturas 360/768/1280 e autocrítica depois.
- **Escopo visual:** Cadastros de parâmetros, equipamentos, clientes e propriedades.
- **Diretrizes de tela (de `docs/DESIGN.md` §7):**
  - Listas com **linhas e divisores**, não cartões iguais; cada item mostra o custo por hora calculado.
  - Campo que o usuário preenche em amarelo; valor de exemplo e "a confirmar" em âmbar, com ajuda curta sob o campo.
  - Estado vazio com convite à ação (ex.: "Cadastre seu primeiro drone").
- **Evidência que quero ver:** Capturas da lista, do formulário e do estado vazio de equipamentos em 360 e 1280 px.

## Pronto quando
- [ ] Revisão de design feita: plano aprovado por mim, capturas mostradas e críticas resolvidas.
- [ ] Cadastrei minha empresa, meu T70P, bateria, gerador, Hilux e EPIs e os custos por hora batem com a planilha.
