# Mapa de telas (T0.4)

Status: **proposta F0, aguardando aprovação**. Visual: `docs/DESIGN.md`. Toda tela tem estados carregando, vazio e erro.
Navegação no celular: barra inferior **Início · Serviços · Campo · Clientes · Mais**. Desktop: lateral fixa.

| # | Tela | Rota | Fase | Estilo (DESIGN §3) | Offline |
|---|---|---|---|---|---|
| 1 | Casca do app (topo com preço/ha e estado de salvamento, navegação) | `(app)/layout` | F1 | A | casca em cache |
| 2 | Galeria de componentes (só dev) | `/dev/ui` | F1 | A | – |
| 3 | 404 / 500 / carregando | – | F1 | A | – |
| 4 | Entrar (e-mail+senha, link mágico, Google) | `/entrar` | F2 | A | – |
| 5 | Criar conta (com aceite de termos) | `/criar-conta` | F2 | A | – |
| 6 | Recuperar / redefinir senha | `/recuperar-senha`, `/nova-senha` | F2 | A | – |
| 7 | Onboarding em 3 passos (empresa, região, o que faz) | `/boas-vindas` | F2 | A | – |
| 8 | Aceitar convite | `/convite/[token]` | F2 | A | – |
| 9 | Minha conta (dados, senha, sessões, exportar, excluir) | `/mais/conta` | F2 | A | – |
| 10 | Equipe e convites | `/mais/equipe` | F2 | A | – |
| 11 | Parâmetros da empresa (6 seções) | `/mais/parametros` | F4 | A | – |
| 12 | Equipamentos (abas: Drones, Baterias, Gerador, Veículo, Mapeamento, EPIs, Apoio) | `/mais/equipamentos` | F4 | A | – |
| 13 | Clientes (lista e busca) | `/clientes` | F4 | A | – |
| 14 | Cliente e propriedades (detalhe, histórico) | `/clientes/[id]` | F4 | A | – |
| 15 | Checklist de configuração | bloco no Início | F4 | A | – |
| 16 | Serviços (lista, filtros, busca) | `/servicos` | F5 | A | – |
| 17 | Novo/editar serviço: ANTES → DURANTE → APÓS → Resumo, com barra de resumo fixa | `/servicos/[id]/editar/[etapa]` | F5 | A | – |
| 18 | Compras e extras do serviço | `/servicos/[id]/compras` | F5 | A | parcial (realizado) |
| 19 | Imprevistos | `/servicos/[id]/imprevistos` | F5/F7 | A | sim |
| 20 | Preço a praticar e resultado | `/servicos/[id]/resultado` | F5 | A | – |
| 21 | Cenários (personalizado + 3 grades) | `/servicos/[id]/cenarios` | F5 | A | – |
| 22 | "Por que este valor?" (painel lateral/folha) | componente | F5 | A | – |
| 23 | Propostas do serviço (versões, status, enviar) | `/servicos/[id]/propostas` | F6 | A | – |
| 24 | Editor da proposta (itens visíveis, validade, condições) | `/servicos/[id]/propostas/[q]` | F6 | C | – |
| 25 | Proposta pública com aceite / pedir ajuste | `/p/[token]` | F6 | C | – |
| 25a | Modelo da proposta da empresa (logotipo, cor, contato, termos) | `/mais/proposta` | F6 | A | – |
| 26 | Hoje no campo (diário em 3 toques, + Aplicação, + Imprevisto, resumo do dia) | `/campo` | F7 | A (≥ 56 px) | **sim** |
| 27 | Aplicações (cartões no celular, tabela no desktop, conferência de ha) | `/servicos/[id]/aplicacoes` | F7 | A | **sim** |
| 28 | Importar CSV do drone (upload, prévia, mapeamento, desfazer) | `/servicos/[id]/importar` | F7 | A | – |
| 29 | Fotos e anexos | `/servicos/[id]/anexos` | F7 | A | sim (fila) |
| 30 | Fechamento (previsto × realizado) | `/servicos/[id]/fechamento` | F8 | A | – |
| 31 | Relatório final (agrônomo + dono) | `/servicos/[id]/relatorio-final` | F8 | C | – |
| 32 | Relatório interno | `/servicos/[id]/relatorio-interno` | F8 | C | – |
| 33 | Relatório final público com assinatura simples | `/r/[token]` | F8 | C | – |
| 34 | Início / painel (KPIs, em andamento, alertas) | `/inicio` | F9 | A | – |
| 35 | Comparativos | `/inicio/comparativos` | F9 | A | – |
| 36 | Exportações e backup | `/mais/exportar` | F9 | A | – |
| 37 | Manutenção e vida útil (opcional) | `/mais/manutencao` | F9 | A | – |
| 38 | Planos (escolher/trocar) | `/mais/planos` | F10 | A | – |
| 39 | Cobrança (faturas, portal, cancelar com motivo) | `/mais/cobranca` | F10 | A | – |
| 40 | Página de venda (calculadora ao vivo sobre talhão SVG) | `/` | F13 | B | – |
| 41 | Preços públicos | `/precos` | F13 | B | – |
| 42 | Termos, Privacidade, Contato/Suporte | `/termos`, `/privacidade`, `/contato` | F12/F13 | B (texto) | – |

PDFs (estilo C, A4): proposta (F6), relatório final (F8), relatório interno (F8).
