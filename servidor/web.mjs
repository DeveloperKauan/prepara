import {createHash,timingSafeEqual} from 'node:crypto';
import {createServer} from 'node:http';
import {readFile, realpath, lstat} from 'node:fs/promises';
import {resolve, join, isAbsolute} from 'node:path';
import {fileURLToPath, pathToFileURL} from 'node:url';
import {carregarQuestoes} from './questoes.mjs';
import {criarPlataforma} from './plataforma.mjs';
import {criarApiHandler} from './api.mjs';

const raizPublica = fileURLToPath(new URL('../prepara/', import.meta.url));
// Lista explícita: novos arquivos não se tornam públicos por acidente.
const raizAdmin = fileURLToPath(new URL('./stitch-admin/', import.meta.url));
const tipos = {
  '.html':'text/html; charset=utf-8', '.js':'text/javascript; charset=utf-8',
  '.css':'text/css; charset=utf-8', '.json':'application/json; charset=utf-8',
  '.svg':'image/svg+xml', '.woff2':'font/woff2', '.txt':'text/plain; charset=utf-8'
};
const telas = ['inicio','planos','lista','confirmacao','onboarding','hoje','aulas','questoes',
  'redacao','progresso','comunidade','perfil'];
const arquivos = [
  ...telas.flatMap(nome=>[nome+'.html',nome+'-m.html']),
  'metodologia.html','login.html','login-m.html','chatbot.html','chatbot-m.html','cancelamento.html',
  ...['93ae062634d9','97b380b10baf','de82a8adbcd5'].map(x=>'arte-'+x+'.svg'),
  ...Array.from({length:15},(_,i)=>'arte-'+String(i).padStart(2,'0')+'.svg'),
  ...['inicio.js','inicio.css','estudo.html','estudo.js','estudo.css','tela.js','navegacao.js','banco.css','inscricao.js','conta.js','estilos.css','movimento.css','fontes.css','material-LICENSE.txt',
    'instrument-serif-LICENSE.txt','source-code-pro-LICENSE.txt'],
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

export async function criarWeb({apiOptions=null,plataforma=null,publicRoot=raizPublica,adminPassword=null,somenteLista=false}={}) {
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
  const admin = new Map();
  if(adminPassword!==null && (typeof adminPassword!=='string'||adminPassword.length<16))
    throw Error('PREPARA_ADMIN_PASSWORD deve ter pelo menos 16 caracteres');
  const hash=v=>createHash('sha256').update(v).digest();
  const esperado=adminPassword===null?null:hash('Basic '+Buffer.from('admin:'+adminPassword).toString('base64'));
  const falhas=new Map();
  if(esperado){
    const pasta=await realpath(raizAdmin);
    const nomes=[...telas.flatMap(n=>[n+'.html',n+'-m.html']),
      'metodologia.html','cancelamento.html','metricas.html','login.html','login-m.html','chatbot.html','chatbot-m.html','admin-preview.js'];
    for(const nome of nomes){
      const arq=join(pasta,nome);
      if(!(await lstat(arq)).isFile()||await realpath(arq)!==arq)throw Error('Prévia inválida');
      admin.set('/admin/'+nome,{tipo:tipos[nome.slice(nome.lastIndexOf('.'))],corpo:await readFile(arq)});
    }
    for(const [rota,arq] of publicos)
      if(rota.startsWith('/assets/')||/^\/[^/]+\.(?:svg|css|woff2)$/.test(rota))admin.set('/admin'+rota,arq);
  }
  const indice=plataforma?new Map():null;
  const questoes = somenteLista ? null : await carregarQuestoes(indice);
  if(plataforma && apiOptions)throw Error('Selecione apenas um provedor de contas');
  const app=plataforma?criarPlataforma(plataforma,raiz,indice,json):null;
  // O mesmo documento responsivo atende links antigos e novos. Só ofereça contas com SQLite.
  const modoContas = somenteLista ? 'lista' : 'estudo';
  const capa = publicos.get('/inicio.html');
  if (app) {
    capa.corpo = Buffer.from(capa.corpo.toString().replace('data-contas="off"', `data-contas="${modoContas}"`));
    const idx = publicos.get('/index.html');
    publicos.set('/index.html', {...idx, corpo: Buffer.from(idx.corpo.toString().replace('data-contas="off"', `data-contas="${modoContas}"`))});
  }
  publicos.set('/inicio-m.html',capa);
  if (somenteLista) publicos.set('/index.html',capa);
  publicos.set('/',publicos.get('/index.html'));
  // Nunca habilitar endpoints de laboratório neste servidor.
  const api = apiOptions===null ? null : criarApiHandler({...apiOptions,laboratorio:null});

  const servidor=createServer({maxHeaderSize:8192,requestTimeout:10000,headersTimeout:10000},(req,res)=>{
    const url = req.url ?? '';
    if (url.length>2048) return json(req,res,414,{erro:'consulta_grande'});
    // Não normalizar nem decodificar caminhos; somente caminhos públicos literais.
    const caminho = url.split('?')[0];
    const consulta = url.includes('?') ? url.slice(url.indexOf('?')) : '';
    if (!caminho.startsWith('/') || caminho.startsWith('//') || /[%\\\\]/.test(caminho)
        || caminho.split('/').some(p=>p==='.'||p==='..'))
      return json(req,res,400,{erro:'pedido_invalido'});
    const leitura = req.method==='GET'||req.method==='HEAD';
    if(caminho==='/admin'||caminho.startsWith('/admin/')){
      const extras={'Cache-Control':'no-store','X-Robots-Tag':'noindex, nofollow',
        'Content-Security-Policy':"default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self' data:; connect-src 'self'; form-action 'none'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'"};
      if(!esperado)return json(req,res,503,{erro:'admin_nao_configurado'},extras);
      const autorizado=timingSafeEqual(hash(req.headers.authorization||''),esperado);
      if(!autorizado){
        const ip=req.socket.remoteAddress, agora=Date.now();
        if(falhas.size>1000)for(const [k,v] of falhas)if(v.ate<=agora)falhas.delete(k);
        if(!falhas.has(ip)&&falhas.size>=1000)return json(req,res,429,{erro:'tente_mais_tarde'},extras);
        let f=falhas.get(ip);
        if(!f||f.ate<=agora){f={n:0,ate:agora+60000};falhas.set(ip,f);}
        if(++f.n>20)return json(req,res,429,{erro:'tente_mais_tarde'},{...extras,'Retry-After':'60'});
        return json(req,res,401,{erro:'autenticacao_necessaria'},{...extras,'WWW-Authenticate':'Basic realm="Prepara Admin", charset="UTF-8"'});
      }
      if(!leitura)return json(req,res,405,{erro:'metodo_invalido'},{...extras,Allow:'GET, HEAD'});
      if(caminho==='/admin'||caminho==='/admin/'){
        res.writeHead(302,{...cabecalhos,...extras,Location:'/admin/metricas.html'});
        return res.end();
      }
      if(caminho.startsWith('/admin/stitch/')){
        const destino='/admin/'+caminho.slice('/admin/stitch/'.length);
        if(admin.has(destino)){
          res.writeHead(302,{...cabecalhos,...extras,Location:destino});
          return res.end();
        }
        return json(req,res,404,{erro:'rota_indisponivel'},extras);
      }
      if(caminho==='/admin/metricas')return json(req,res,200,app?{disponivel:true,...app.metricas()}:{disponivel:false},extras);
      const arquivo=admin.get(caminho);
      if(!arquivo)return json(req,res,404,{erro:'rota_indisponivel'},extras);
      req.resume();
      res.writeHead(200,{...cabecalhos,...extras,'Content-Type':arquivo.tipo,'Content-Length':arquivo.corpo.length});
      return res.end(req.method==='HEAD'?undefined:arquivo.corpo);
    }
    if (caminho==='/health') {
      if (!leitura) return json(req,res,405,{erro:'metodo_invalido'},{Allow:'GET, HEAD'});
      return json(req,res,200,{status:'ok',modo:somenteLista?'lista':app?'estudo':api?'integrado':'previa'});
    }
    if (somenteLista) {
      if (app && /^\/v1\/app\/(sessao|entrar|cadastrar|recuperar|sair)$/.test(caminho))
        return app.atender(req,res);
      if (leitura && /^\/(?:stitch\/)?login(-m)?\.html$/.test(caminho)) {
        res.writeHead(302,{...cabecalhos,'Cache-Control':'no-store',Location:app?'/#entrar':'/'});
        return res.end();
      }
      if (leitura && /^\/stitch\/inicio(-m)?\.html$/.test(caminho)) {
        res.writeHead(302,{...cabecalhos,'Cache-Control':'no-store',Location:'/'+consulta});
        return res.end();
      }
      if (leitura && (/^\/stitch\/arte-\d{2}\.svg$/.test(caminho) || /^\/stitch\/inicio\.(js|css)$/.test(caminho))) {
        res.writeHead(302,{...cabecalhos,'Cache-Control':'no-store',Location:caminho.slice(7)+consulta});
        return res.end();
      }
      // Sem atalhos para o app, mesmo com sessão ou um link direto para o banco de questões.
      const permitido = caminho==='/' || caminho==='/index.html' || caminho.startsWith('/landing/')
        || caminho.startsWith('/assets/') || /^\/arte-\d{2}\.svg$/.test(caminho) || /^\/inicio(-m)?\.(html|js|css)$/.test(caminho);
      if (!permitido) return json(req,res,404,{erro:'rota_indisponivel'});
    }
    if (caminho==='/v1/questoes'||caminho.startsWith('/v1/questoes/')) return questoes(req,res,url,json);
    if(app && (caminho.startsWith('/v1/app/')||caminho==='/v1/perfil'||caminho==='/v1/hoje'))
      return app.atender(req,res);
    if (rotasApi.has(caminho)) {
      if (!api) return json(req,res,503,{erro:'api_nao_configurada'});
      for (const [nome,valor] of Object.entries(cabecalhos)) res.setHeader(nome,valor);
      return api(req,res);
    }
    if (leitura && /^\/stitch\/inicio(-m)?\.html$/.test(caminho)) {
      res.writeHead(302,{...cabecalhos,'Cache-Control':'no-store',Location:'/'+consulta});
      return res.end();
    }
    const tela=caminho.match(/^\/(?:stitch\/)?(hoje|perfil|onboarding|aulas|redacao|comunidade|progresso|questoes)(?:-m)?\.html$/);
    if(tela && leitura && (app||tela[1]!=='questoes')){
      res.writeHead(302,{...cabecalhos,'Cache-Control':'no-store',Location:'/estudo.html#'+tela[1]});
      return res.end();
    }
    if (leitura && caminho.startsWith('/stitch/') && publicos.has(caminho.slice(7))) {
      res.writeHead(302,{...cabecalhos,'Cache-Control':'no-store',Location:caminho.slice(7)+consulta});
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
  const somenteLista = process.env.PREPARA_LIBERAR_APP !== '1';
  const servidor = await criarWeb({somenteLista,apiOptions,adminPassword:process.env.PREPARA_ADMIN_PASSWORD??null,plataforma:arquivo?{arquivo,origem,tutor}:null});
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
