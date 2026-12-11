# Modelos de drone: fontes e o que o fabricante não publica

Código: `src/domain/presets/`. Consulta feita em **11/12/2026**, lendo a página oficial de especificações de cada modelo
(nenhum número veio de revenda, fórum ou memória). As páginas não trazem data nem versão; a data é a da consulta.
Tudo é **a confirmar com o fabricante**: o site pode mudar e varia por região. Para atualizar um modelo, releia a página,
corrija `src/domain/presets/dji.ts` e a data; o teste confere que cada número tem a frase da página que o mostra.

## O que o modelo preenche no cadastro

| Campo | Vem do modelo? |
| --- | --- |
| Nome | Sim |
| Tanque (L) | **Sim**, marcado "a confirmar com o fabricante" até a pessoa confirmar |
| Largura da faixa (m) | **Não preenche.** O fabricante dá uma faixa que "depende da lavoura"; ela aparece como dica ao lado do campo |
| Velocidade, autonomia, ciclos da bateria, energia da bateria | **Não.** Nenhum site publica; ficam como exemplo em âmbar |
| Preço | **Nunca** (varia por revenda) |

## Fontes

| Modelo | Página | Tanque | Faixa publicada | Bateria publicada |
| --- | --- | --- | --- | --- |
| DJI Agras T70P | https://ag.dji.com/t70p/specs | 70 L | 4 a 11 m | DB2160 41.000 mAh / DB1580 30.000 mAh / DB2212 41.000 mAh (52 V) |
| DJI Agras T50 | https://ag.dji.com/t50/specs | 40 L | 4 a 11 m (a 3 m de altura) | DB1560 30.000 mAh, 52,22 V |
| DJI Agras T40 | https://www.dji.com/t40/specs (edição do Brasil) | 40 L | até 11 m (a 2,5 m de altura, 7 m/s) | BAX601 30.000 mAh, 52,22 V |
| DJI Agras T25 | https://ag.dji.com/t25/specs | 20 L | 4 a 7 m (a 3 m de altura) | DB800, **a página se contradiz** (15.000 × 30.000 mAh): capacidade deixada em branco |
| DJI Mavic 3 Enterprise | https://enterprise.dji.com/mavic-3-enterprise/specs | — | — | 5.000 mAh, 77 Wh (EU C1: 4.230 mAh, 65,15 Wh); voo até 45 min (teto de teste) |
| DJI Mavic 3 Multispectral | https://enterprise.dji.com/mavic-3-m/specs | — | — | 5.000 mAh, 77 Wh; voo até 43 min (teto de teste) |

## Pontos de atenção da revisão

- A busca na internet trazia números que **não batiam** com as páginas (por exemplo, peso de decolagem do T70P). Valeu o que está escrito na página oficial.
- O tempo de voo do Mavic é teto de teste (sem vento, velocidade constante); no mapeamento real a pessoa informa o que consegue por bateria.
- O T70P lista três baterias; a DB2160 é a citada para o T70P na tabela de carregamento, mas a página não diz isso de forma direta.
- O T25 é o T25, não o T25P. O T100 e o T25P existem na DJI e podem entrar depois, com a mesma conferência.
