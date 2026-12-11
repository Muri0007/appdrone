# F6 – Proposta ao cliente (orçamento em PDF + link)

> Cole este arquivo no Claude Code. Antes: `/clear`, e diga "leia CLAUDE.md, docs/DOMINIO.md, docs/DESIGN.md e as fases anteriores concluídas". Comece em **modo de planejamento**, apresente alternativas e **aguarde minha escolha** antes de implementar. Se surgir problema, pare e pergunte.

## Objetivo
Gerar proposta profissional sem custos internos, com a marca da empresa, PDF e link público com aceite.

## Tarefas
- **T6.1** Tabelas: `quotes` (versão, snapshot imutável do resultado, validade, condições de pagamento, observações, status: rascunho/enviada/aceita/recusada/expirada), `public_links` (token longo aleatório, expiração, revogação).
- **T6.2** Modelo da proposta (herdar a aba Orçamento): empresa, CNPJ/CPF, contato, dados do cliente e do serviço, descrição dos itens (aplicação por ha, mapeamento, deslocamento etc. conforme o usuário escolher mostrar), valor total, validade, pagamento, termos. **Nunca** mostrar custos internos, margem ou ganho do piloto.
- **T6.3** Personalização: logo, cor, rodapé, termos padrão por empresa.
- **T6.4** PDF A4 com `@react-pdf/renderer` (me apresente alternativas se houver limitação); numeração sequencial por empresa; versões (v1, v2…).
- **T6.5** **Link público** `/p/[token]` (leitura, mobile-first): ver proposta, botão **Aceitar** (nome, CPF/CNPJ opcional, data/hora, IP e user agent registrados) e **Pedir ajuste**. Notificar o dono. Sem login para o cliente.
- **T6.6** Envio: copiar link, compartilhar por WhatsApp (link `wa.me`), e-mail (template Resend) – **envio real só depois de eu liberar**.
- **T6.7** Bloqueio de emissão enquanto houver **valor de exemplo** não confirmado nas configurações obrigatórias (aviso com atalho para corrigir).
- **T6.8** Testes: snapshot do PDF (texto), E2E do aceite pelo link, token expirado/revogado, tentativa de ver proposta de outra empresa.

## Critérios de aceite
- Alterar parâmetros depois de emitir **não muda** proposta já emitida (snapshot).
- Proposta legível em celular de 360 px e impressa em A4 sem corte.

## Revisão de design (plugin de frontend) – obrigatória nesta fase
Siga o item 7.2 do `CLAUDE.md`: plano com o plugin `frontend-design`, revisão contra `docs/DESIGN.md`, **meu "ok" antes de montar**, capturas 360/768/1280 e autocrítica depois.
- **Escopo visual:** Proposta pública, PDF e modelo da proposta, no estilo **nota de serviço** (direção C do `DESIGN.md`).
- **Diretrizes de tela (de `docs/DESIGN.md` §7):**
  - Cabeçalho com logo e dados da empresa; tabela de itens com **números tabulares**; total em destaque; validade e condições; carimbo de status (aceita em verde, expirada em vermelho).
  - Cantos de 2 px, linhas finas, sem sombra; **nenhum custo interno** visível.
  - Página pública `/p/[token]` legível em 360 px e PDF A4 sem corte; botão "Aceitar" como única ação principal.
- **Evidência que quero ver:** Capturas da proposta no celular e do PDF em A4, mais um PDF de exemplo.

## Pronto quando
- [ ] Revisão de design feita: plano aprovado por mim, capturas mostradas e críticas resolvidas.
- [ ] Mandei uma proposta real para mim mesmo, aceitei pelo celular e o status mudou para "aceita".
