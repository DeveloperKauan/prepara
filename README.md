# Prepara

Cursinho digital independente para vestibulares, com diagnóstico por habilidade, aulas, questões comentadas, progresso e tutor de estudos.

## Área de estudos com contas

Use o processo Node 24 com um disco persistente privado, gravável e fora da pasta pública. A implantação prevista é uma única instância com SQLite local. Hospedagem estática ou disco descartável não atende à persistência de contas.

| Variável | Valor |
| --- | --- |
| `PREPARA_DB` | Caminho absoluto do SQLite, por exemplo `/var/data/prepara.sqlite`. A pasta precisa existir. |
| `PREPARA_ORIGEM` | Origem HTTPS exata do site, sem barra final ou caminho. HTTP somente em localhost ou 127.0.0.1. |
| `PREPARA_TUTOR_URL` | Opcional. Endpoint HTTPS do serviço do Mico descrito abaixo. |
| `PREPARA_TUTOR_CHAVE` | Opcional. Chave Bearer do serviço, restrita ao servidor. |

Com as duas primeiras variáveis, execute `npm start`. Confira `/health` com modo `estudo` e abra “Minha conta” na página inicial. A área responsiva usa `/stitch/estudo.html`. Sem `PREPARA_DB`, o site e o banco público de questões continuam disponíveis, mas a área de contas não funciona. O modo SQLite e o adaptador de contas anterior `PREPARA_API_ADAPTER` são mutuamente exclusivos.

Para testar o modo com contas em ambiente local Unix:

```sh
mkdir -p "$HOME/.prepara"
chmod 700 "$HOME/.prepara"
PREPARA_DB="$HOME/.prepara/prepara.sqlite" PREPARA_ORIGEM=http://localhost:4173 PORT=4173 npm start
```

O arquivo é criado com permissão 0600. A conta usa apelido, senha e código de recuperação exibido uma única vez. A recuperação troca o código e invalida as sessões. Não existe recuperação por e-mail. O banco armazena dados pessoais, redações e conversas de grupo. Configure backups consistentes com SQLite em WAL e valide a restauração antes de receber alunos. A limitação de requisições em memória é por processo. Em proxy compartilhado, o limite de acessos pode atingir usuários distintos.

O histórico da área de estudos guarda respostas objetivas e somatórias verificadas no servidor. Discursivas continuam com estudo pela resolução. O XP é para prática, sem validade de nota oficial. Os grupos são privados por convite. Membros veem apelidos, mensagens e ranking. O criador pode moderar mensagens.

### Mico e redações

Sem integração externa, o Mico consulta dicas e aulas locais e a revisão de redações usa regras estruturais. Não há nota oficial ou correção humana. Para usar IA, o endpoint configurado deve aceitar POST JSON com `pergunta`, `materia` e, conforme a tela, `questao`, `dica` ou `redacao`. Deve devolver JSON com `resposta` textual. É um contrato de integração próprio. O envio externo depende da seleção explícita na caixa de diálogo. Nunca inclua a chave no HTML ou no Git.

## Executar localmente

```sh
npm ci
npm start
```

Abra http://localhost:4173/. Use Node.js 24 (versão fixada em `.node-version`). Não há dependências externas nem compilação.

## Publicar no Render (Web Service)

Conecte este repositório na branch `main` e configure:

| Campo | Valor |
| --- | --- |
| Language / Runtime | Node |
| Root Directory | vazio (raiz) |
| Build Command | `npm ci --ignore-scripts` |
| Start Command | `node servidor/web.mjs` |
| Health Check Path | `/health` |
| Instance Type | Free |

A versão de Node é selecionada por `.node-version` (24.24.0); não sobrescreva com NODE_VERSION de outra versão. O servidor usa PORT automaticamente e escuta em 0.0.0.0. Não é preciso cadastrar variáveis de ambiente para a prévia.

O mesmo processo entrega a interface e reserva as rotas /v1 para a API. Por padrão a API devolve 503 porque ainda não há dependências privadas de produção configuradas. O health check indica `modo: previa`. A interface continua usando o acervo público e o estado demonstrativo local; não há login, IA ou sincronização ativados por este deploy. O plano Free pode suspender por inatividade e não oferece disco persistente. Não grave dados reais de alunos no filesystem efêmero.

Veja [a integração segura da API](servidor/README.md#deploy-web-service) antes de habilitar qualquer armazenamento ou autenticação.

## Publicar no Netlify

Importe este repositório em um novo projeto e selecione a branch `main`. O `netlify.toml` publica `prepara/` na raiz do domínio, sem build. Para configuração manual: deixe o diretório base e o comando de build vazios e use `prepara` como diretório de publicação.

## Lista de espera

A capa fica em `prepara/landing/` e tem um caminho só: deixar o e-mail e entrar na lista. Depois de entrar, o Mico entrega a carteira numerada e pergunta onde a pessoa quer chegar, a prova que vai fazer, o que mais derruba, o nome e o WhatsApp, uma pergunta por tela. Tudo pode ser pulado, e serve para a conversa um a um já começar sabendo disso.

**Antes de divulgar**, ligue a planilha que guarda os contatos. Sem ela, o formulário avisa que o e-mail não foi guardado.

1. Crie uma planilha no Google Planilhas e abra Extensões, Apps Script.
2. Apague o que vier escrito, cole o conteúdo de `servidor/lista-de-espera.gs` e salve.
3. Em Implantar, Nova implantação, escolha App da Web. Em "Executar como", você. Em "Quem pode acessar", qualquer pessoa. O Google pede autorização para mexer na planilha e mandar e-mail em seu nome: é isso que grava o contato e manda a confirmação.
4. Copie o endereço que termina em `/exec` para `endereco`, em `prepara/landing/lista.js`. Aberto no navegador, ele responde "A lista de espera do Prepara está ligada".
5. Entre na lista com um e-mail seu, veja se a linha apareceu na planilha e se a confirmação chegou.

- Cada pessoa nova recebe na hora um e-mail que confirma a pré-inscrição e pede para ela responder contando que prova vai fazer. A resposta cai na conta que implantou o script. O texto fica em `carta`, no fim de `servidor/lista-de-espera.gs`.
- Um Gmail comum manda até [100 e-mails por dia pelo Apps Script](https://developers.google.com/apps-script/guides/services/quotas), e uma conta do Google Workspace, 1.500. O que passar disso aparece como "pendente" na coluna "Confirmação" e sai junto com as próximas inscrições, ou pelo menu Prepara, Mandar confirmações pendentes. A página avisa a pessoa que a confirmação chega mais tarde.
- Mudou o script? Cole de novo e, em Implantar, Gerenciar implantações, edite a que existe e escolha Nova versão. Assim o endereço continua o mesmo.
- A planilha dá o lugar por ordem de chegada, e a página mostra esse número para a pessoa. Os 100 primeiros são Founder: o número está em `LUGARES`, em `lista.js`, e em `FOUNDERS`, no script da planilha. A oferta some sozinha em 15/01/2027.
- A coluna "Conversar" abre o WhatsApp ou o e-mail da pessoa. "Prova", "O que derruba" e "Onde quer chegar" são o que ela contou depois de entrar.
- Quem manda o mesmo e-mail de novo continua no mesmo lugar, e só completa o que faltava.
- `origem` vem de `?de=` ou `utm_source` no link divulgado. Quem chama amigos compartilha um link com `?de=convite`.
- `medicao`, em `lista.js`, é opcional: um endereço que recebe os passos do funil, sem dado que identifique a pessoa.
- Depoimentos entram na lista `depoimentos` e professores na lista `equipe`, sempre com autorização. O começo de `lista.js` mostra o que cada um leva. Enquanto uma lista estiver vazia, o bloco dela não aparece.

## A capa

Cada seção é um arquivo de `prepara/landing/`, e `landing.js` diz a ordem delas.

- `abertura.js`: a primeira dobra. As frases que trocam no título ficam em `frases`, cada uma em três linhas de até 20 letras.
- `demonstracao.js`: a demonstração automática, com a questão 70 da primeira fase da Fuvest 2025 (prova V1, gabarito oficial A). `PASSOS` diz o que está na tela em cada momento. Ela para quando sai da tela, e as partes embaixo levam direto para cada passo.
- `nota.js` e `tri.js`: o simulador faz a conta da TRI de verdade, com as 45 questões de Matemática do Enem 2024. Os parâmetros a, b e c são os que o Inep publica nos microdados (caderno 1407). É o modelo de três parâmetros com EAP em 40 pontos, de -4 a 4, e nota = 500,03 + 129,65 × habilidade. Com tudo certo a conta chega na nota máxima oficial do ano. No outro extremo ela não bate com a mínima oficial, então a página fala só da máxima.
- `diagnostico.js`: duas pessoas com 25 acertos e a mesma nota, pela mesma conta, e as aulas diferentes de que cada uma precisa.
- `plano.js`: a semana que muda conforme a terça acabou. Um teste confere que nenhum dia passa de uma hora e que nenhum assunto se perde na mudança.
- `modelos.js`, `agentes.js` e `recursos.js`: as telas do app. O que é exemplo diz que é exemplo. Edital, cartilha, prova e grade de curso são os documentos oficiais, com o trecho copiado como está neles e o link para a página certa. **Saiu edital ou cartilha nova? Atualize o trecho, o link e a resposta.**
- `sala.js`: a sala muda com o sonho que a pessoa escolhe. Só o cronômetro dela é real, e a página diz isso.
- `founder.js` e `carteira.js`: a contagem, a carteira com os 7 temas e os benefícios. A seção e tudo o que fala de Founder somem sozinhos em 15/01/2027, a data de `dados.js`.
- `mico.js` desenha o Mico: só a cabeça e, em algumas cenas, um objeto e uma ou duas mãos redondas e soltas. `turma.js` tem Cogui, Quivo e Nuno com o desenho oficial, sem mudar nenhum traço. A cor deles está nas variáveis `--ag-*`, no começo de `landing.css`: para voltar ao vermelho, é só trocar esses valores.
- `vivo.js` faz a turma olhar para onde a pessoa toca, e `movimento.js` tem o relógio, as molas e o que espera entrar na tela. Quem pede menos movimento no aparelho recebe a mesma página, pronta e parada.
- `landing.css` começa pelas medidas da página: margem, espaço entre blocos, entre quadros e dentro deles. São duas letras, Instrument Sans para tudo e um recorte da STIX Two só para as contas, e um teste barra qualquer outra.
- A capa e o app têm folhas de estilo separadas em `index.html` (`data-de="capa"` e `data-de="app"`), e `ui.js` liga só as da tela aberta. Arquivo novo da capa também entra na lista de `servidor/web.mjs`.

## Testes

```sh
npm test
```

Use Node.js 24. A suíte inclui integração HTTP com duas contas e SQLite temporário. Consulte [PREPARA.md](PREPARA.md) para a arquitetura e próximos passos.

## Versão anterior

A To-Do List original está preservada na branch [`reserva-todo-list`](https://github.com/DeveloperKauan/to-do-list-ai/tree/reserva-todo-list). Se houver um deploy antigo ligado à `main`, troque sua branch de produção para `reserva-todo-list` (publicação na raiz, sem build) para continuar servindo a lista de tarefas.

## Integração das telas do Stitch

A rota inicial usa as telas de `prepara/stitch`. O banco de questões público usa o servidor Node deste projeto, incluindo imagens e correções sob demanda. Hospedar somente a pasta estática não serve `/v1/questoes`. O treino público não registra tentativas nas contas. As outras áreas com dados ilustrativos continuam identificadas como demonstração.

No modo anterior, Perfil e Hoje usam `/v1/perfil` e `/v1/hoje`. Sem sessão, as preferências básicas ficam no navegador. Para contas, o adaptador privado `PREPARA_API_ADAPTER` precisa fornecer `perfis` e pode incluir `autenticarSessao(cookie)`. Essa função deve validar a sessão no provedor e devolver o mesmo UUID opaco de `autenticar`, ou null. O adaptador é responsável pela emissão, expiração e revogação do cookie de sessão HttpOnly, Secure e SameSite. O servidor só aceita escrita com cookie na origem configurada. A API Bearer continua disponível.

As inscrições usam a configuração existente de `prepara/landing/lista.js`. Com endereço nulo, os formulários ficam fechados. Uma inscrição só é confirmada com posição inteira positiva e campo booleano `confirmou` retornados pelo serviço. O recibo na aba não contém o e-mail.

## Painel administrativo e telas Stitch

O site público usa a navegação normal. As 31 telas do Stitch (incluindo as versões desktop/mobile) ficam fora da pasta pública, em `servidor/stitch-admin`. Acesse `/admin` na mesma origem HTTPS do processo Node. Configure **`PREPARA_ADMIN_PASSWORD`** no ambiente do servidor, com uma senha forte de pelo menos 16 caracteres; utilize o usuário `admin` no prompt de autenticação. Sem essa variável, a área administrativa fica desabilitada. Não coloque a senha no Git nem no frontend.

O seletor administrativo permite navegar pelos protótipos do Stitch. Todos são ilustrativos; não realizam pagamentos, não criam contas e não alteram o banco de produção. O quadro “Indicadores reais” consulta somente contagens do SQLite, quando configurado. O acesso exige o serviço Node (não funciona no deploy estático do Netlify). Use HTTPS em produção. O navegador pode manter a autenticação Basic até fechar a sessão do navegador.

Os planos exibem valores previstos, sem checkout real. A conta usa usuário/senha e código de recuperação; autenticação Google e pagamentos ainda não estão integrados. O chatbot público utiliza o tutor real já disponível, com consentimento explícito para IA externa.
