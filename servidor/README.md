# Conexão local do Prepara

Camada de servidor para catálogo e tentativa objetiva de treino. **Não está publicada, não inicializa por conta própria, e não muda a prévia.** Em Node 24, execute `node --test tests/api-prepara.test.mjs`: cria somente um arquivo temporário e escuta só em loopback durante os testes.

## Contrato de integração

- `criarApi({registros, fonte, versaoLote, tentativas, autenticar, chavePrivada, origem})` devolve um servidor HTTP não iniciado. `registros` é a versão autorizada e imutável do lote privado, inclusive as anulações. `fonte` implementa a interface de `motor/integracao.md`. Não empacotar uma fonte, a solução ou a base no frontend. Trocar o rótulo sempre que trocar o lote; se um conteúdo for revogado, a instância antiga deve parar de servir antes da atualização. Manter vetos por ID mesmo quando outra variante continua no inventário.
- `abrirTentativas(caminhoAbsoluto)` abre SQLite local. Usar um diretório POSIX privativo do processo e fora de diretórios publicados, backups compartilhados e logs de requisições. O arquivo inicial é 0600 e não é aceito se for compartilhado. A chave deve ser aleatória (ao menos 32 bytes), privada, injetada, igual entre reinícios e nunca versionada. Rotação sem migração invalida a leitura de tentativas antigas.
- O servidor que integra deve fornecer `autenticar(token)`, que verifica credencial e devolve um UUID v4 opaco e estável daquela conta ou `null`. Não use e-mail, nome, ID escolar, sessão de exemplo ou uma identidade enviada pelo cliente. Os POSTs esperam `Authorization: Bearer …`; não usar token em URLs ou armazenamento acessível ao JavaScript de terceiros. Se o cliente informar `Origin`, precisa ser a própria origem configurada. Sem CORS. Limite de corpo: 2 KB, JSON. Limite local: 100 novas tentativas/dia por conta; reutilizar uma operação não conta de novo.
- O servidor trata cada tentativa apenas como **treino sem dica desta API**. Não interpretar `chute` ou `dica` como diagnóstico de domínio. O cliente marca uma alternativa e informa chute; o dono, o relógio, a edição do conteúdo, o ambiente e a correção não vêm do cliente.

## Interface HTTP proposta

| Requisição | Entrada | Retorno |
|---|---|---|
| `GET /v1/catalog` | Busca opcional `q` (só metadados), filtros repetíveis e `limite`/`cursor` | `{lote,total,proximo,itens,facetas}`. Ocorrências não contêm gabarito, solução, revisão interna ou identificador de aluno. A URL, quando disponível, é a do caderno autorizado, não introduz transcrição ou HTML. |
| `POST /v1/tentativas` | `{operacao,id,versao,ocorrencia}`. Uma operação UUID v4 deve ser preservada no reenvio da própria abertura. | `{recibo,item,estado:'aberta',correcao:null}`. Só objetiva oficial e ativa. Repetir a abertura da mesma operação retorna o mesmo recibo, conforme estiver no banco. |
| `POST /v1/tentativas/responder` | `{recibo,alternativa,chute}` (A–E, booleano) | Mesma resposta, agora em `respondida` com `correcao:{estado,acertou,explicacao}`. Reenviar recibo, alternativa e chute iguais após timeout recupera a mesma correção. A segunda resposta diferente não sobrescreve a primeira. |
| `POST /v1/tentativas/consultar` | `{recibo}` | Recupera o estado e a correção, se houver, apenas do dono da tentativa. Nenhuma alternativa é devolvida. |

Todos os retornos têm `Cache-Control: no-store`. Cursor vale só para a mesma consulta e lote. Recebido `401`, restabelecer sessão; `404`, não buscar outra conta; `409 questao_atualizada`, refazer a busca antes de abrir nova tentativa; `409 resposta_ja_registrada`, recuperar o recibo; `410`, abrir uma nova tentativa; `429`, voltar depois; `503`, oferecer reenvio com a mesma operação/recibo. Uma tentativa aberta expira após duas horas; uma resposta anterior fica acessível somente ao dono e na mesma versão do lote. Os resultados pedagógicos são devolvidos após a confirmação da gravação.

A persistência é transacional. Guarda somente identificador opaco da tentativa, vínculo de ocorrência, horário, dono derivado por HMAC, compromisso autenticado da alternativa/chute e devolutiva/evento. Nunca guarda token, alternativa bruta, e-mail, nome ou redação. **Ainda são dados privados de desempenho.** Exigir política de retenção e exclusão antes de gravar tentativas reais. `limparAntes(epochMs)` é uma função da operação local, não uma rota de usuário. Não logar headers, corpos ou consultas digitadas em proxies.

Veja também a [homologação efêmera](HOMOLOGACAO.md), que exercita retomada, prazo e percurso adaptativo em loopback.
## Antes de ativar a interface

Fornecer o adaptador de identidade real, um acervo com direitos e gabaritos verificados e uma política documentada de retenção, exclusão e backups, especialmente para menores. Validar TLS, limites, revogação em todas as instâncias e tratamento de 401/409/410/429/503 com JavaScript e acessibilidade. O SQLite aqui não é compartilhado entre máquinas. Não carregar questões das fixtures na interface. Redação, dicas, cronômetro, avaliação, encerramento de simulados, histórico de exposições e diagnóstico ao vivo não são endpoints deste lote.

## Deploy Web Service

`node servidor/web.mjs` é o processo público (Node 24). Somente os arquivos
explicitamente permitidos de `prepara/` são servidos; não há listagem de
diretórios, fallback para a raiz do repositório nem rotas de laboratório.
Os testes continuam usando `criarApi` localmente; `criarApiHandler` permite
o mesmo contrato HTTP no processo público.

Sem configuração adicional o processo funciona em modo prévia e retorna 503
nas rotas de API previstas. `GET /health` responde 200 com o modo atual.
Para ativação futura, a variável opcional `PREPARA_API_ADAPTER` deve apontar
para um módulo privado com caminho absoluto fora de `prepara/` e exportar
`async function criarOpcoesApi()`. A função deve fornecer as opções
documentadas de `criarApi` (identidade verificada, origem HTTPS exata,
armazenamento durável, chave privada, versão e fonte autorizada).
O servidor não carrega fixtures automaticamente; configuração inválida
impede a inicialização. As rotas de laboratório permanecem bloqueadas.
Não coloque credenciais, adaptadores com segredos ou dados de alunos no GitHub.

Antes de habilitar a API, cumpra os requisitos anteriores e conecte o cliente
assíncrono do frontend. O health check não certifica que o banco está
persistente, nem que o frontend já usa a API. O Free do Render não possui
disco persistente; só use armazenamento externo durável e autorizado quando
ele estiver disponível. Nenhuma configuração privada é necessária para
publicar a prévia.

## Integração do front-end do Stitch — Perfil, Onboarding e Hoje

O projeto Stitch **Prepara Landing Page** (ID `12241326273788539046`) é a referência
visual; as telas não devem fornecer as notas, contadores ou identidade do aluno.
O primeiro corte do backend mantém o HTML/CSS/JS do produto intacto e acrescenta
as rotas abaixo. A API usa a autenticação Bearer, a origem e o dono opaco por HMAC
já documentados. Não há CORS nem ativação automática da persistência.

| Método | Recurso | Resultado |
|---|---|---|
| GET | `/v1/perfil` | `{versao,perfil}`; inicialmente `{versao:0,perfil:null}`. |
| PUT | `/v1/perfil` | Valida e salva a fotografia completa `{versao,perfil}`. Campos omitidos são limpos; não é merge. Retorna a nova fotografia. |
| GET | `/v1/hoje` | Preferências relevantes do aluno, minutos planejados, contagem de tentativas corrigidas no dia e próxima ação. |

Exemplo de PUT (valores canônicos; campos opcionais podem ser omitidos):

```json
{
  "versao": 0,
  "perfil": {
    "nome": "Estudante",
    "curso": "Estatística",
    "universidade": "USP",
    "trilha": "exatas",
    "serie": "em3",
    "provas": ["enem", "fuvest"],
    "idioma": "ingles",
    "turno": "manha",
    "minutosSemana": 840,
    "tomMico": "direto",
    "prioridade": "equilibrado",
    "dificuldades": ["geometria"],
    "interesses": ["tecnologia-ia"],
    "alertas": {"editais": true},
    "onboardingConcluido": true
  }
}
```

- Trilhas: `saude`, `exatas`, `tech`, `humanas`, `biologicas`. Provas: `enem`, `fuvest`, `unicamp`, `unesp`, `provao-paulista`, `ita`, `outra`.
- Série: `em1`, `em2`, `em3`, `cursinho`, `outro`. Idioma: `ingles`, `espanhol`. Turno: `manha`, `tarde`, `noite`.
- Tom do Mico: `socratico`, `direto`, `acolhedor`, `banca`. Prioridade: `alavanca`, `peso_curso`, `equilibrado`. O onboarding marca conclusão só por ação do aluno, ainda que ele tenha pulado campos.
- Dificuldades: `eletrodinamica`, `geometria`, `quimica-organica`, `genetica`, `historia-brasil`. Interesses: `saude-publica`, `tecnologia-ia`, `meio-ambiente`, `cinema-literatura`, `filosofia-contemporanea`.
- Se o estudante preencher a disponibilidade diária, envie `disponibilidade:{"seg":60,"ter":30,"qua":60,"qui":0,"sex":45,"sab":90,"dom":0}`. Cada valor é em minutos (0–1.440); a soma é calculada no servidor. Quando só houver meta semanal, `minutosHoje` retorna `null`; não dividir a meta automaticamente.
- Alertas: `editais`, `simulados`, `revisoes`, todos falsos por padrão. São **preferências**, não um serviço de notificação ativo. As rotas não recebem e-mail, telefone, avatar/foto, dados de pagamento ou anexos.

O front deve carregar a fotografia antes de salvar, e manter a revisão no
reenvio após timeout. Um reenvio igual da última operação é inofensivo;
`409 perfil_atualizado` indica que deve reler e permitir ao aluno comparar/editar.
Para apagar as preferências, envie `{ "versao": <revisão atual>, "perfil": null }`.
Isso remove o conteúdo do perfil e conserva apenas a revisão junto ao identificador
opaco para bloquear gravações antigas; **não exclui a conta nem o histórico**.
Respostas privadas são `no-store`; renderize strings recebidas como texto.

`/v1/hoje` usa `America/Sao_Paulo` como fuso inicial. Contagens em
`atividade:{respondidas,acertos,erros}` são **tentativas registradas hoje**,
não questões distintas, e novas tentativas do mesmo exercício contam novamente.
O servidor conta apenas o lote ativo; `minutosHoje` é a intenção do plano,
não tempo medido. `proximaAcao` é `onboarding`, `iniciar_treino` ou
`continuar_treino`. Não existe TRI personalizada, XP, ranking, ofensiva,
cronograma automatizado ou agente generativo nesta entrega.

Para um adaptador autorizado, injete `perfis: tentativas.perfis` nas opções
de `criarApiHandler`, usando a instância privada de `abrirTentativas`. O banco
acrescenta uma tabela de perfis e índice de respostas automaticamente. Sem o
adaptador, ambas as rotas retornam 503; nenhum dado real é coletado por padrão.
Antes do piloto, configure uma identidade real, política de retenção e exclusão,
backups protegidos e banco durável. Integre o front exportado do Stitch em etapa
separada; este corte não modifica seus arquivos visuais.

Teste: `node --test tests/perfil-stitch.test.mjs tests/api-prepara.test.mjs tests/web-render.test.mjs`.
