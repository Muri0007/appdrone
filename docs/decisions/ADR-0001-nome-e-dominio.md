# ADR-0001 – Nome do produto e domínio
Status: Aceita (provisória) · 10/12/2026

## Contexto
O `CLAUDE.md` usa "DroneCusto" como nome provisório. A F0 pede 2 alternativas e checagem de disponibilidade (só sugerir).

## Alternativas
| | A: **AgroCusto** | B: **TalhãoCerto** |
|---|---|---|
| Prós | Diz o que faz (custo agro); curto; sem acento | Memorável; liga ao talhão (imagem da página de venda) |
| Contras | Genérico, maior chance de já existir marca parecida | Acento no "ã" complica domínio (`talhaocerto`) |
| Domínio sugerido | agrocusto.com.br | talhaocerto.com.br |

## Decisão
**AgroCusto** como nome provisório. Até a confirmação, o código usa o identificador neutro `app` / variável `NEXT_PUBLIC_APP_NAME`,
para trocar o nome sem refatorar.

## Pendências (dono)
- [ ] Consultar disponibilidade em https://registro.br e busca de marca no INPI (classes 9 e 42). **Não verificado por mim.**
- [ ] Confirmar ou trocar o nome antes da F13 (página de venda).
