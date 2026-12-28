import {createServer} from 'node:http';
import {readFile, realpath, lstat} from 'node:fs/promises';
import {resolve, join, isAbsolute} from 'node:path';
import {fileURLToPath, pathToFileURL} from 'node:url';
import {carregarQuestoes} from './questoes.mjs';
import {criarApiHandler} from './api.mjs';

const raizPublica = fileURLToPath(new URL('../prepara/', import.meta.url));
// Lista explícita: novos arquivos não se tornam públicos por acidente.
const tipos = {
  '.html':'text/html; charset=utf-8', '.js':'text/javascript; charset=utf-8',
  '.css':'text/css; charset=utf-8', '.json':'application/json; charset=utf-8',
  '.svg':'image/svg+xml', '.woff2':'font/woff2', '.txt':'text/plain; charset=utf-8',
  '.mp4':'video/mp4'
};
const arquivos = [
  'index.html','app.js','demo.js','state.js','ui.js','workspace.js','practice.js','report.js',
  'plano-semanal.js','plano-ui.js','acervo.js','acervo-indice.js','acervo-provao-indice.js',
  'banco.js',
  'style.css','motion.css','acervo.css','acervo-enem.json','acervo-provao.json',
  ...['landing','telas','gente','founder','filme'].map(n=>'landing/'+n+'.css'),
  ...['landing','abertura','barra','cenario','conversas','dados','filme','fim','formulario','founder','lista','mico','movimento','sala','telas','vivo'].map(n=>'landing/'+n+'.js'),
  'assets/icons.svg','assets/miolo.svg','assets/studio.svg','assets/inter.woff2',
  'assets/plus-jakarta-sans.woff2','assets/OFL-inter.txt','assets/OFL-plus-jakarta-sans.txt',
  'assets/lucide-LICENSE.txt',
  'assets/icone.svg','assets/mico-barra.svg','assets/rubik.woff2','assets/OFL-rubik.txt',
  'assets/filme-em-pe.mp4','assets/filme-deitado.mp4','assets/filme-largo.mp4'
];
const rotasApi = new Set(['/v1/catalog','/v1/tentativas','/v1/tentativas/responder','/v1/tentativas/consultar']);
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

// O iPhone só toca vídeo de servidor que entrega o arquivo em pedaços.
// Devolve [início, fim], null se o pedido é do arquivo inteiro e false se o pedaço não existe.
function pedaco(pedido,tamanho) {
  const [,de,ate] = /^bytes=(\d*)-(\d*)$/.exec(pedido ?? '') ?? [];
  if (!de && !ate) return null;
  const inicio = de ? Number(de) : Math.max(0,tamanho-Number(ate));
  const fim = de && ate ? Math.min(Number(ate),tamanho-1) : tamanho-1;
  return inicio<=fim && [inicio,fim];
}

export async function criarWeb({apiOptions=null,publicRoot=raizPublica}={}) {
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
  const questoes = await carregarQuestoes();
  publicos.set('/',publicos.get('/index.html'));
  // Nunca habilitar endpoints de laboratório neste servidor.
  const api = apiOptions===null ? null : criarApiHandler({...apiOptions,laboratorio:null});

  return createServer({maxHeaderSize:8192,requestTimeout:10000,headersTimeout:10000},(req,res)=>{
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
      return json(req,res,200,{status:'ok',modo:api?'integrado':'previa'});
    }
    if (caminho==='/v1/questoes'||caminho.startsWith('/v1/questoes/')) return questoes(req,res,url,json);
    if (rotasApi.has(caminho)) {
      if (!api) return json(req,res,503,{erro:'api_nao_configurada'});
      for (const [nome,valor] of Object.entries(cabecalhos)) res.setHeader(nome,valor);
      return api(req,res);
    }
    const arquivo = publicos.get(caminho);
    if (!arquivo) return json(req,res,404,{erro:'rota_indisponivel'});
    if (!leitura) return json(req,res,405,{erro:'metodo_invalido'},{Allow:'GET, HEAD'});
    req.resume();
    const {tipo,corpo} = arquivo;
    const parte = req.method==='GET' ? pedaco(req.headers.range,corpo.length) : null;
    if (parte===false) {
      res.writeHead(416,{...cabecalhos,'Content-Range':'bytes */'+corpo.length});
      return res.end();
    }
    const [inicio,fim] = parte ?? [0,corpo.length-1];
    res.writeHead(parte ? 206 : 200,{...cabecalhos,'Content-Type':tipo,'Accept-Ranges':'bytes',
      'Content-Length':fim-inicio+1,...(parte && {'Content-Range':`bytes ${inicio}-${fim}/${corpo.length}`}),
      'Cache-Control':tipo==='video/mp4' ? 'max-age=86400' : 'no-cache'});
    res.end(req.method==='HEAD' ? undefined : corpo.subarray(inicio,fim+1));
  });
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
  const servidor = await criarWeb({apiOptions});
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
