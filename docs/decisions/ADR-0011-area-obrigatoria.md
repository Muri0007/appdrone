# ADR-0011 – Área do serviço obrigatória (> 0)
Status: Aceita · 10/12/2026

## Contexto
Com área 0, `2-DURANTE!B45` dá 0 dias e `Cenários!B10` usa `MAX(1, …)` = 1 dia: os dois motores divergem e o invariante
"cenários = custo direto" quebra.

## Decisão
O motor reproduz a planilha nos dois pontos, mas a **área > 0 é campo obrigatório** (Zod no cliente e no servidor).
Com área vazia/0, a tela mostra "Informe a área a aplicar" e não exibe preço. Teste de propriedade cobre área > 0;
um teste explícito documenta o comportamento com área 0.
