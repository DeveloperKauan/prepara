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
3. Em Implantar, Nova implantação, escolha App da Web. Em "Executar como", você. Em "Quem pode acessar", qualquer pessoa. Autorize.
4. Copie o endereço que termina em `/exec` para `endereco`, em `prepara/landing/lista.js`.

- A planilha dá o lugar por ordem de chegada, e a página mostra esse número para a pessoa. Os 500 primeiros são Founder. A oferta some sozinha em 15/01/2027.
- A coluna "Conversar" abre o WhatsApp ou o e-mail da pessoa. "Dores que marcou" diz o que ela reconheceu na página.
- Quem manda o mesmo e-mail de novo continua no mesmo lugar, e só completa o que faltava.
- `origem` vem de `?de=` ou `utm_source` no link divulgado. Quem chama amigos compartilha um link com `?de=convite`.
- `medicao`, em `lista.js`, é opcional: um endereço que recebe os passos do funil, sem dado que identifique a pessoa.
- Depoimentos entram na lista `depoimentos` e professores na lista `equipe`, sempre com autorização. Enquanto uma lista estiver vazia, o bloco dela não aparece.
- As frases que trocam na abertura ficam em `ganchos`, em `prepara/landing/abertura.js`: a primeira linha, a segunda e a pose do Mico. Cada linha tem até 20 letras, contando os espaços e o “você”.
- As datas das provas ficam em `prepara/landing/dados.js`, cada uma com a página oficial. Troque quando sair a data da próxima edição.
- A capa e o app têm folhas de estilo separadas em `index.html` (`data-de="capa"` e `data-de="app"`), e `ui.js` liga só as da tela aberta. Arquivo novo da capa também entra na lista de `servidor/web.mjs`.

## Testes

```sh
npm test
```

Use Node.js 24. A versão atual é uma prévia de interface com dados demonstrativos; IA, banco real de questões e serviços de produção ainda não estão integrados. Consulte [PREPARA.md](PREPARA.md) para a arquitetura e próximos passos.

## Versão anterior

A To-Do List original está preservada na branch [`reserva-todo-list`](https://github.com/DeveloperKauan/to-do-list-ai/tree/reserva-todo-list). Se houver um deploy antigo ligado à `main`, troque sua branch de produção para `reserva-todo-list` (publicação na raiz, sem build) para continuar servindo a lista de tarefas.
