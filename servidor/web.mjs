import {createServer} from 'node:http';
import {readFile, realpath, lstat} from 'node:fs/promises';
import {resolve, join, isAbsolute} from 'node:path';
import {fileURLToPath, pathToFileURL} from 'node:url';
import {carregarQuestoes} from './questoes.mjs';
import {criarPlataforma} from './plataforma.mjs';
import {criarApiHandler} from './api.mjs';

const raizPublica = fileURLToPath(new URL('../prepara/', import.meta.url));
// Lista explícita: novos arquivos não se tornam públicos por acidente.
const tipos = {
  '.html':'text/html; charset=utf-8', '.js':'text/javascript; charset=utf-8',
  '.css':'text/css; charset=utf-8', '.json':'application/json; charset=utf-8',
  '.svg':'image/svg+xml', '.woff2':'font/woff2', '.txt':'text/plain; charset=utf-8'
};
const telas = ['inicio','planos','lista','confirmacao','onboarding','hoje','aulas','questoes',
  'redacao','progresso','comunidade','perfil'];
const arquivos = [
  ...telas.flatMap(nome=>['stitch/'+nome+'.html','stitch/'+nome+'-m.html']),
  ...Array.from({length:15},(_,i)=>'stitch/arte-'+String(i).padStart(2,'0')+'.svg'),
  ...['estudo.html','estudo.js','estudo.css','tela.js','navegacao.js','banco.css','inscricao.js','conta.js','estilos.css','movimento.css','fontes.css','material-LICENSE.txt',
    'instrument-serif-LICENSE.txt','source-code-pro-LICENSE.txt'].map(nome=>'stitch/'+nome),
  'index.html','app.js','demo.js','state.js','ui.js','workspace.js','practice.js','report.js',
  'plano-semanal.js','plano-ui.js','acervo.js','acervo-indice.js','acervo-provao-indice.js',
  'banco.js',
  'style.css','motion.css','acervo.css','acervo-enem.json','acervo-provao.json',
  ...['landing','demonstracao','produto','gente'].map(n=>'landing/'+n+'.css'),
  ...['landing','abertura','agentes','carteira','conversas','dados','demonstracao','diagnostico','fim','formulario','founder','icones',
    'lista','mico','modelos','movimento','nota','plano','recursos','sala','tri','turma','vivo'].map(n=>'landing/'+n+'.js'),
  'assets/icons.svg','assets/miolo.svg','assets/studio.svg','assets/inter.woff2',
  'assets/plus-jakarta-sans.woff2','assets/OFL-inter.txt','assets/OFL-plus-jakarta-sans.txt',
  'assets/lucide-LICENSE.txt',
  'assets/icone.svg','assets/instrument-sans.woff2','assets/OFL-instrument-sans.txt',
  'assets/stix-italico.woff2','assets/stix-reto.woff2','assets/OFL-stix-two-text.txt'
];
const rotasApi = new Set(['/v1/catalog','/v1/tentativas','/v1/tentativas/responder','/v1/tentativas/consultar','/v1/perfil','/v1/hoje']);
const cabecalhos = {
  'X-Content-Type-Options':'nosniff',
  'X-Frame-Options':'DENY',
  'Referrer-Policy':'no-referrer'
};

function json(req,res,status,valor,extras={}) {
  const corpo = JSON.stringify(valor);
  req.resume();
  res.writeHead(status,{...cabecalhos,'Content-Type':'application/json; charset=utf-8',
    'Cache-Control':'no-store','Content-Length':Buffer.byteLength(corpo),...extras});
  res.end(req.method==='HEAD' ? undefined : corpo);
}

export async function criarWeb({apiOptions=null,plataforma=null,publicRoot=raizPublica}={}) {
  const raiz = await realpath(publicRoot);
  const publicos = new Map();
  for (const nome of arquivos) {
    const caminho = join(raiz,nome);
    if (!(await lstat(caminho)).isFile() || await realpath(caminho)!==caminho)
      throw new Error('Arquivo público inválido');
    const corpo = await readFile(caminho);
    const tipo = tipos[nome.slice(nome.lastIndexOf('.'))];
    publicos.set('/'+nome,{tipo,corpo});
  }
  const indice=plataforma?new Map():null;
  const questoes = await carregarQuestoes(indice);
  if(plataforma && apiOptions)throw Error('Selecione apenas um provedor de contas');
  const app=plataforma?criarPlataforma(plataforma,raiz,indice,json):null;
  publicos.set('/',publicos.get('/index.html'));
  // Nunca habilitar endpoints de laboratório neste servidor.
  const api = apiOptions===null ? null : criarApiHandler({...apiOptions,laboratorio:null});

  const servidor=createServer({maxHeaderSize:8192,requestTimeout:10000,headersTimeout:10000},(req,res)=>{
    const url = req.url ?? '';
    if (url.length>2048) return json(req,res,414,{erro:'consulta_grande'});
    // Não normalizar nem decodificar caminhos; somente caminhos públicos literais.
    const caminho = url.split('?')[0];
    if (!caminho.startsWith('/') || caminho.startsWith('//') || /[%\\\\]/.test(caminho)
        || caminho.split('/').some(p=>p==='.'||p==='..'))
      return json(req,res,400,{erro:'pedido_invalido'});
    const leitura = req.method==='GET'||req.method==='HEAD';
    if (caminho==='/health') {
      if (!leitura) return json(req,res,405,{erro:'metodo_invalido'},{Allow:'GET, HEAD'});
      return json(req,res,200,{status:'ok',modo:app?'estudo':api?'integrado':'previa'});
    }
    if (caminho==='/v1/questoes'||caminho.startsWith('/v1/questoes/')) return questoes(req,res,url,json);
    if(app && (caminho.startsWith('/v1/app/')||caminho==='/v1/perfil'||caminho==='/v1/hoje'))
      return app.atender(req,res);
    if (rotasApi.has(caminho)) {
      if (!api) return json(req,res,503,{erro:'api_nao_configurada'});
      for (const [nome,valor] of Object.entries(cabecalhos)) res.setHeader(nome,valor);
      return api(req,res);
    }
    const tela=app && caminho.match(/^\/stitch\/(hoje|perfil|onboarding|aulas|redacao|comunidade|progresso|questoes)(?:-m)?\.html$/);
    if(tela && leitura){
      res.writeHead(302,{...cabecalhos,'Cache-Control':'no-store',Location:'/stitch/estudo.html#'+tela[1]});
      return res.end();
    }
    const arquivo = publicos.get(caminho);
    if (!arquivo) return json(req,res,404,{erro:'rota_indisponivel'});
    if (!leitura) return json(req,res,405,{erro:'metodo_invalido'},{Allow:'GET, HEAD'});
    req.resume();
    res.writeHead(200,{...cabecalhos,'Content-Type':arquivo.tipo,
      'Content-Length':arquivo.corpo.length,'Cache-Control':'no-cache'});
    res.end(req.method==='HEAD' ? undefined : arquivo.corpo);
  });
  if(app)servidor.once('close',app.fechar);
  return servidor;
}

async function iniciar() {
  if (Number(process.versions.node.split('.')[0])!==24)
    throw new Error('Node.js 24 requerido');
  const porta = Number(process.env.PORT ?? 4173);
  if (!Number.isInteger(porta)||porta<1||porta>65535)
    throw new Error('PORT inválida');
  let apiOptions = null;
  // Adaptador privado opcional. Nenhuma credencial ou fixture é carregada por padrão.
  if (process.env.PREPARA_API_ADAPTER) {
    const caminho = process.env.PREPARA_API_ADAPTER;
    if (!isAbsolute(caminho)) throw new Error('Adaptador deve ter caminho absoluto');
    const real = await realpath(caminho);
    const raiz = await realpath(raizPublica);
    if (real===raiz || real.startsWith(raiz+'/')) throw new Error('Adaptador deve ficar fora da pasta pública');
    const {criarOpcoesApi} = await import(pathToFileURL(real).href);
    apiOptions = await criarOpcoesApi();
    if (!apiOptions || typeof apiOptions!=='object') throw new Error('Adaptador inválido');
  }
  const {PREPARA_DB:arquivo,PREPARA_ORIGEM:origem,PREPARA_TUTOR_URL:endereco,PREPARA_TUTOR_CHAVE:chave}=process.env;
  if(endereco && new URL(endereco).protocol!=='https:')throw Error('Tutor requer HTTPS');
  const tutor=endereco?async contexto=>{
    const r=await fetch(endereco,{method:'POST',redirect:'error',signal:AbortSignal.timeout(20000),
      headers:{'Content-Type':'application/json',...(chave?{Authorization:'Bearer '+chave}:{})},
      body:JSON.stringify(contexto)});
    if(!r.ok)throw Error('Tutor indisponível');
    return (await r.json()).resposta;
  }:null;
  const servidor = await criarWeb({apiOptions,plataforma:arquivo?{arquivo,origem,tutor}:null});
  servidor.once('error',()=>{console.error('Falha ao iniciar servidor');process.exitCode=1;});
  servidor.listen(porta,'0.0.0.0',()=>console.log('Prepara HTTP pronto na porta '+porta));
  let fechando=false;
  function encerrar() {
    if (fechando) return;
    fechando=true;
    const limite=setTimeout(()=>{servidor.closeAllConnections();process.exitCode=1;},10000);
    limite.unref();
    servidor.close(()=>clearTimeout(limite));
    servidor.closeIdleConnections();
  }
  process.once('SIGTERM',encerrar);
  process.once('SIGINT',encerrar);
}

if (process.argv[1] && resolve(process.argv[1])===fileURLToPath(import.meta.url))
  iniciar().catch(()=>{console.error('Configuração ou inicialização inválida');process.exitCode=1;});
