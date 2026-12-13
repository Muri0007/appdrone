# Registro de decisões (ADRs)

Formato: contexto → alternativas → decisão → consequências. Status: Proposta | Aceita | Substituída.
Todas as ADRs da F0 foram **aceitas pelo dono em 10/12/2026** ("seguir com as recomendações"), exceto onde marcado "a definir".

| ADR | Decisão | Status |
|---|---|---|
| [0001](ADR-0001-nome-e-dominio.md) | Nome provisório AgroCusto | Aceita (provisória) |
| [0002](ADR-0002-estrutura-repositorio.md) | App único Next.js com `src/engine` isolado | Aceita |
| [0003](ADR-0003-idioma-do-codigo.md) | Código, banco e commits em inglês; UI em pt-BR | Aceita |
| [0004](ADR-0004-estrategia-do-motor.md) | Motor em funções TS tipadas; interpretador só como oráculo | Aceita |
| [0005](ADR-0005-offline.md) | Dexie + fila de sincronização; política de conflitos | Aceita |
| [0006](ADR-0006-hospedagem.md) | Vercel + Supabase sa-east-1; local/staging/prod | Aceita |
| [0007](ADR-0007-email.md) | Resend com SPF/DKIM/DMARC | Aceita |
| [0008](ADR-0008-modelo-de-dados.md) | Colunas para o filtrável + JSONB versionado para etapas | Aceita |
| [0009](ADR-0009-planos-rascunho.md) | Rascunho de planos e limites (até 3 drones por serviço) | Rascunho (fecha na F10) |
| [0010](ADR-0010-preco-adotado-arredondado.md) | Preço/ha adotado arredondado para cima, como na planilha | Aceita |
| [0011](ADR-0011-area-obrigatoria.md) | Área do serviço obrigatória (> 0) | Aceita |
| [0012](ADR-0012-uso-de-cores-por-contraste.md) | Uso das cores de função conforme contraste; tokens inalterados | Aceita |
| [0013](ADR-0013-tokens-tailwind-v4.md) | Tokens em CSS (Tailwind v4), cores padrão removidas | Aceita |
| [0014](ADR-0014-csp-nonce.md) | CSP com nonce; pré-renderização desligada | Aceita |
| [0015](ADR-0015-repositorio-publico.md) | Repositório público no GitHub (proteção de branch grátis) | Aceita |
| [0016](ADR-0016-autenticacao-multiempresa.md) | Autenticação no servidor (cookie httpOnly), Turnstile, limite no Postgres, empresa ativa em cookie | Aceita |
| [0017](ADR-0017-motor-f3.md) | Motor da F3: listas livres, todo número no motor, casos de ouro no git, `explain` estruturado, `fast-check` | Aceita |
| [0018](ADR-0018-correcoes-cenarios.md) | Cenários: margem com prejuízo na base Lucro e lucro real do cenário personalizado; taxa 0 sem base | Aceita |
| [0019](ADR-0019-estilo-talhao-vivo.md) | Estilo "Talhão vivo": cores `field`, `sprout`, `press`, relevo no botão e animação | Aceita |
