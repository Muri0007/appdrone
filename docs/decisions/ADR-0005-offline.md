# ADR-0005 – Estratégia offline do modo campo
Status: Aceita · 10/12/2026

## Alternativas
- **A. Dexie (IndexedDB) + fila de sincronização própria + Serwist.** Prós: leve (~30 kB), controle total, só o modo campo fica offline. Contras: código de sincronização nosso.
- **B. Motor de sync pronto (PowerSync / RxDB com replicação Supabase).** Prós: sincronização automática de mais tabelas. Contras: dependência pesada/paga, mais complexidade de RLS, aprisionamento.

## Decisão
**A.** Escopo offline: diário de campo, dados do app, imprevistos, compras realizadas e fotos de um serviço "baixado para o campo".

## Política de conflitos
1. Lançamentos (diário, dados do app, imprevistos, fotos) são **só acréscimo**, com `id` UUID gerado no aparelho → sem conflito; reenvio é idempotente.
2. Edição de um lançamento existente: **última gravação vence** (`updated_at` do cliente + `version` no servidor); se a versão do servidor mudou,
   o usuário vê aviso "alterado em outro aparelho" com as duas versões.
3. Exclusão: marcação lógica (`deleted_at`) sincronizada.
4. Entradas de orçamento (etapas) **não** são editáveis offline no MVP.
5. Status visível por item: pendente / salvo / erro.
