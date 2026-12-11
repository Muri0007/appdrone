# ADR-0014 – CSP com nonce; pré-renderização desligada
Status: Aceita · 10/12/2026 (escolha do dono: opção A)

## Contexto
O Next.js 16.5 vem com Cache Components / pré-renderização parcial ligada. A documentação do próprio Next diz que isso é
**incompatível** com CSP por nonce (o "esqueleto" estático não recebe o nonce).

## Alternativas
- **A. Desligar a pré-renderização e usar nonce** – CSP forte; todas as páginas montadas por requisição.
- B. Manter pré-renderização + hashes (SRI) – recurso experimental do Next.
- C. Manter pré-renderização + `'unsafe-inline'` em scripts – fraca contra XSS.

## Decisão
**A.** `cacheComponents` e `partialPrefetching` removidos do `next.config.ts`; o layout raiz chama `connection()`; `src/proxy.ts` gera nonce
por requisição; política em `src/lib/csp.ts` (testada). Estilos com `'unsafe-inline'` (Radix usa atributo `style`).

## Consequências
- Telas do app já dependem de dados por usuário: perda de desempenho pequena.
- A página de venda (F13) precisa de nota ≥ 90 no Lighthouse: lá reavaliamos (ADR nova) se ela fica estática com hashes.
