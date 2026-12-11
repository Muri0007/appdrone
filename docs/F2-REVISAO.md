# F2 – Revisão de design depois de montar (capturas e autocrítica)

Data: 11/12/2026. Capturas feitas com o build de produção, com `node scripts/capturas-f2.mjs <url> docs/capturas/F2`
(refaz tudo em cerca de 3 minutos). Cada tela está em 360, 768 e 1280 px; o erro mais comum de cada formulário está em 360 px.

## Índice das capturas (`docs/capturas/F2/`)
| Tela | Arquivos |
|---|---|
| Entrar | `entrar-*`, erro: `entrar-erro-360` (e-mail ou senha não conferem) |
| Entrar com código | `codigo-pedir-*`, `codigo-digitar-*`, erro: `codigo-erro-360` (código errado) |
| Criar conta | `criar-conta-*`, erro: `criar-conta-erro-360` (senha fraca + termos desmarcados) |
| Confira seu e-mail | `verifique-seu-email-*` |
| Recuperar senha | `recuperar-senha-*`, erro: `recuperar-senha-erro-360` (e-mail incompleto) |
| Confirmar link / link vencido | `confirmar-link-*`, `link-vencido-*` |
| Senha nova | `nova-senha-*`, erro: `nova-senha-erro-360` (senha curta) |
| Onboarding | `onboarding-1-empresa-*`, `onboarding-2-estado-*`, `onboarding-3-servicos-*`, erro: `onboarding-1-erro-360` (nome vazio) |
| Início (depois do onboarding) | `inicio-*` |
| Mais | `mais-*` |
| Equipe e convites | `equipe-*`, `convite-criar-*`, `convite-criado-*`, `equipe-com-convite-*`, erro: `convite-criar-erro-360` (e-mail incompleto) |
| Aceitar convite | `convite-aceitar-*`, `convite-invalido-*` |
| Minha conta | `conta-*`, `conta-excluir-768/1280`, erro: `conta-excluir-erro-360` (e-mail de confirmação errado) |
| Termos (texto provisório) | `termos-*` |

## Autocrítica e o que foi corrigido
| Achado nas capturas | Por que é problema | Correção |
|---|---|---|
| Vão grande antes do botão principal em Entrar, Criar conta e Código | A caixa invisível do anti-robô (altura 0) contava como item da pilha e somava um espaço; botão "solto" da última pergunta | A caixa fica fora do fluxo e só volta quando a Cloudflare pede interação |
| Vão acima do primeiro campo nos formulários | O aviso de erro vazio também contava como item | Aviso vazio sai do layout (`empty:hidden`); a mensagem continua com `role="alert"` |
| Criar conta com senha "123456" e termos desmarcados mostrava só o erro dos termos | A regra de senha só rodava quando o resto estava certo; a pessoa corrigia em duas rodadas | Regra de tamanho e de senha comum no próprio campo; os dois erros aparecem juntos (teste novo) |
| Requisitos da senha seguiam como bolinha neutra depois do erro | O plano pedia alerta na linha que falta | Depois de uma tentativa recusada, o que falta ganha o ícone de alerta (`alert`) |
| "Mandar outro código em 55 s" e "Mandar de novo (55 s)" em verde apagado | Botão desabilitado com 55% de opacidade, difícil de ler ao sol | Enquanto conta, é texto comum em `ink`; o botão aparece quando libera |
| Minha conta: aparelhos todos "Edge no Windows", só com a data | Não dava para saber qual era qual | Último uso com data **e hora** |
| Minha conta: "Seus dados" e "Seus dados na AgroCusto" | Dois títulos quase iguais | O primeiro virou "Nome e e-mail" |
| Não existia "Sair" dentro do app | Só no onboarding e no convite | "Sair da conta" no fim de Mais e "Sair deste aparelho" em Minha conta |

Conferido e mantido:
- **Contraste:** `pnpm contrast` passa nos 33 pares.
- **Toque:** botões e linhas com no mínimo 44 px, e as opções do onboarding com 56 px.
- **Texto:** nenhum texto cortado em 360 px. O e-mail longo quebra linha em vez de vazar.
- **Ações principais:** uma por tela.
- **Foco:** visível nos campos com erro (anel branco e verde).

## O que não entrou nas capturas
- **"Confirme que é você"** (pedir a senha de novo em Minha conta): só aparece quando o último login passou de 10 minutos. O fluxo está coberto por testes, mas não foi fotografado. Dá para ver à mão: entre, espere 10 minutos e toque em "Trocar e-mail".
- **Botão do Google:** fica oculto até existir a credencial.
- **Desafio do anti-robô:** com as chaves de teste ele nunca aparece.
- **Link do convite nas capturas:** aparece como `localhost:3000` porque o app das capturas rodou na porta 3100. Em uso normal, é o endereço do próprio site.
