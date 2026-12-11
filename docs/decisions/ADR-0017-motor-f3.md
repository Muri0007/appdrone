# ADR-0017 – Como o motor de cálculo é montado e testado (F3)
Status: Aceita · 11/12/2026. O dono aprovou o plano da F3 com "seguir com as recomendações".

## Contexto
O ADR-0004 definiu que o motor é feito de funções TypeScript e que o interpretador da planilha serve só de oráculo. Faltava
decidir o formato das entradas, até onde o motor vai, como os casos de ouro são feitos e a explicação dos valores.
As alternativas estão em `docs/F3-PLANO.md` §1.

## Decisões
1. **Funções tipadas por etapa** (confirma o ADR-0004).
   Módulos: `equipment`, `productivity`, `stages`, `pricing`, `scenarios` e `closing`. A entrada única é
   `computeJob(input, settings, equipment)`.
2. **Listas de tamanho livre.** A planilha tem 20 dias de diário, 32 compras, 60 imprevistos e 15 aplicações; o motor aceita
   qualquer quantidade. Os limites que a planilha impõe continuam:
   - drones: de 1 a 3;
   - pilotos: 1 ou 2;
   - auxiliares: de 0 a 2.
3. **Todo número do produto sai do motor**, inclusive as contas novas dos documentos. A montagem de texto dos documentos
   fica para F6/F8.
4. **Casos de ouro guardados no git** em `src/engine/__fixtures__`.
   - `pnpm gen:golden` gera os arquivos e `pnpm gen:golden --check` (no CI) confere se continuam iguais.
   - O teste compara toda célula de fórmula com uma saída do motor.
   - Células que só montam texto de documento ficam numa lista explícita, com o motivo.
5. **Seleção dos casos:**
   - o caso padrão da planilha;
   - combinação por pares das opções;
   - valores sorteados com semente fixa;
   - casos de previsto × realizado.
6. **`explain()` devolve dados estruturados:** a fórmula, os termos, os valores e as unidades. O texto em português fica em
   `messages/pt-BR.json`. É calculado só quando pedido.
7. **`fast-check`** para os testes de propriedade, só como dependência de desenvolvimento (aprovada pelo dono).
8. **O motor não depende de nada.** Os tipos são dele, e os schemas Zod ficam em `src/domain`, onde o TypeScript confere que
   eles produzem exatamente esses tipos. Unidade, limites, padrão e exemplo de cada campo também ficam em `src/domain`; o texto
   de ajuda vai para o catálogo de mensagens.
9. **Nomes em inglês** (ADR-0003), com `docs/GLOSSARIO.md`. A assinatura em português do CLAUDE.md §5 é só um exemplo.

## Regra de comparação
Um número bate quando `|motor − planilha| ≤ 1e-9 × max(1, |planilha|)`. Textos têm de ser idênticos.
Qualquer exceção (1e-6 em soma grande) fica listada e explicada em `docs/MOTOR.md`.

## Consequências
- Mudar uma regra de cálculo exige um novo ADR, casos de ouro novos e a subida de `ENGINE_VERSION`.
- Erro encontrado **na planilha**: o motor reproduz a planilha até o dono decidir, e a correção vira ADR.
