# Prepara

Cursinho digital independente para vestibulares, com diagnóstico por habilidade, aulas, questões comentadas, progresso e tutor demonstrativo.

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

A capa fica em `prepara/landing/` e tem um caminho só: deixar o e-mail e entrar na lista. Depois de entrar, quem quiser conta a prova que vai fazer, o que mais derruba, o nome e o WhatsApp, para a conversa um a um já começar sabendo disso.

**Antes de divulgar**, ligue a planilha que guarda os contatos. Sem ela, o formulário avisa que o e-mail não foi guardado.

1. Crie uma planilha no Google Planilhas e abra Extensões, Apps Script.
2. Apague o que vier escrito, cole o conteúdo de `servidor/lista-de-espera.gs` e salve.
3. Em Implantar, Nova implantação, escolha App da Web. Em "Executar como", você. Em "Quem pode acessar", qualquer pessoa. O Google pede autorização para mexer na planilha e mandar e-mail em seu nome: é isso que grava o contato e manda a confirmação.
4. Copie o endereço que termina em `/exec` para `endereco`, em `prepara/landing/lista.js`. Aberto no navegador, ele responde "A lista de espera do Prepara está ligada".
5. Entre na lista com um e-mail seu, veja se a linha apareceu na planilha e se a confirmação chegou.

- Cada pessoa nova recebe na hora um e-mail que confirma a pré-inscrição e pede para ela responder contando que prova vai fazer. A resposta cai na conta que implantou o script. O texto fica em `carta`, no fim de `servidor/lista-de-espera.gs`.
- Um Gmail comum manda até [100 e-mails por dia pelo Apps Script](https://developers.google.com/apps-script/guides/services/quotas), e uma conta do Google Workspace, 1.500. O que passar disso aparece como "pendente" na coluna "Confirmação" e sai junto com as próximas inscrições, ou pelo menu Prepara, Mandar confirmações pendentes. A página avisa a pessoa que a confirmação chega mais tarde.
- Mudou o script? Cole de novo e, em Implantar, Gerenciar implantações, edite a que existe e escolha Nova versão. Assim o endereço continua o mesmo.
- A planilha dá o lugar por ordem de chegada, e a página mostra esse número para a pessoa. Os 500 primeiros são Founder. A oferta some sozinha em 15/01/2027.
- A coluna "Conversar" abre o WhatsApp ou o e-mail da pessoa. "Dores que marcou" diz o que ela reconheceu na página.
- Quem manda o mesmo e-mail de novo continua no mesmo lugar, e só completa o que faltava.
- `origem` vem de `?de=` ou `utm_source` no link divulgado. Quem chama amigos compartilha um link com `?de=convite`.
- `medicao`, em `lista.js`, é opcional: um endereço que recebe os passos do funil, sem dado que identifique a pessoa.
- Depoimentos entram na lista `depoimentos` e professores na lista `equipe`, sempre com autorização. Enquanto uma lista estiver vazia, o bloco dela não aparece.
- As frases que trocam na abertura ficam em `ganchos`, em `prepara/landing/abertura.js`: a primeira linha, a segunda e a pose do Mico. Cada linha tem até 20 letras, contando os espaços e o “você”.
- Na sala de estudo da capa, só o cronômetro de quem visita é real, e a página diz isso. Quem aparece nela fica em `COLEGAS`, em `prepara/landing/sala.js`.
- Cada benefício de Founder é uma cena de `CENAS`, em `prepara/landing/founder.js`: o texto da lista, o que aparece no palco e o que o Mico faz, com o tempo de cada coisa.
- O vídeo de 1 minuto da abertura está em `prepara/assets/`: `filme.mp4` para computador e tablet, e `filme-leve.mp4` para celular. É o mesmo vídeo deitado, um pouco mais largo que 16 por 9 para ir até a borda da tela, e nenhum dos dois é baixado antes de a pessoa tocar. No celular em pé o formulário de verdade fica embaixo do vídeo, e nas outras telas ele aparece no fim. Trocou o vídeo? Ajuste também, no começo de `prepara/landing/filme.js`, a duração, a cor da beirada de cada cena e os trechos em que os botões saem da frente. Ele sai da página junto com a oferta de Founder.
- O movimento da capa sai de `movimento.js` (molas e o que espera entrar na tela) e de `vivo.js` (o Mico). Quem pede menos movimento no aparelho recebe a mesma página, pronta e parada.
- A capa usa duas fontes e cinco tamanhos, definidos no começo de `prepara/landing/landing.css`. Um teste barra qualquer letra fora deles.
- A capa e o app têm folhas de estilo separadas em `index.html` (`data-de="capa"` e `data-de="app"`), e `ui.js` liga só as da tela aberta. Arquivo novo da capa também entra na lista de `servidor/web.mjs`.

## Testes

```sh
npm test
```

Use Node.js 24. A versão atual é uma prévia de interface com dados demonstrativos; IA, banco real de questões e serviços de produção ainda não estão integrados. Consulte [PREPARA.md](PREPARA.md) para a arquitetura e próximos passos.

## Versão anterior

A To-Do List original está preservada na branch [`reserva-todo-list`](https://github.com/DeveloperKauan/to-do-list-ai/tree/reserva-todo-list). Se houver um deploy antigo ligado à `main`, troque sua branch de produção para `reserva-todo-list` (publicação na raiz, sem build) para continuar servindo a lista de tarefas.
