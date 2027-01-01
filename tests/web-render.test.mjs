import test from 'node:test';
import assert from 'node:assert/strict';
import {once} from 'node:events';
import {request} from 'node:http';
import {readFile, mkdtemp, cp, writeFile, symlink, rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {randomBytes,randomUUID} from 'node:crypto';
import {criarWeb} from '../servidor/web.mjs';
import {abrirTentativasEfemeras} from '../servidor/tentativas.mjs';
import {dados,fonte} from './fonte-ficticia.mjs';

async function iniciar(t,opcoes) {
  const server=(await criarWeb(opcoes)).listen(0,'127.0.0.1');
  await once(server,'listening');
  t.after(()=>new Promise((ok,fail)=>server.close(err=>err?fail(err):ok())));
  const base='http://127.0.0.1:'+server.address().port;
  const raw = path=>new Promise((ok,fail)=>{
    const r=request(base,{path},res=>{res.resume();res.on('end',()=>ok(res.statusCode));});
    r.on('error',fail);r.end();
  });
  return {get:(path,opts)=>fetch(base+path,opts),raw};
}

test('Web Service entrega a interface e recursos inalterados, com tipos MIME e HEAD',async t=>{
  const {get}=await iniciar(t);
  for (const [url,file,tipo] of [
    ['/','index.html','text/html'],['/app.js','app.js','text/javascript'],
    ['/style.css','style.css','text/css'],['/assets/miolo.svg','assets/miolo.svg','image/svg+xml'],
    ['/assets/inter.woff2','assets/inter.woff2','font/woff2'],
    ['/acervo-enem.json','acervo-enem.json','application/json'],
    ['/acervo-provao.json','acervo-provao.json','application/json']
  ]) {
    const r=await get(url+'?v=1');
    assert.equal(r.status,200);
    assert.ok(r.headers.get('content-type').startsWith(tipo));
    assert.equal(r.headers.get('x-content-type-options'),'nosniff');
    assert.deepEqual(Buffer.from(await r.arrayBuffer()),await readFile(new URL('../prepara/'+file,import.meta.url)));
    const head=await get(url,{method:'HEAD'});
    assert.equal(head.status,200);
    assert.equal(await head.text(),'');
  }
  assert.deepEqual(await (await get('/health')).json(),{status:'ok',modo:'previa'});
  assert.equal((await get('/',{method:'POST'})).status,405);
});

test('Web Service não publica diretórios, base privada, arquivos de configuração nem laboratório',async t=>{
  const {get,raw}=await iniciar(t);
  for (const p of ['/bases/','/servidor/api.mjs','/motor/integracao.mjs','/tests/fonte-ficticia.mjs',
    '/.env','/.git/config','/package.json','/README.md','/assets/','/v1/local/rodadas',
    '/v1/nao-existe','/arquivo.sqlite','/prepara/index.html'])
    assert.equal((await get(p)).status,404,p);
  for (const p of ['/../README.md','/%2e%2e/README.md','/assets/../app.js','//app.js','/a%2fb'])
    assert.equal(await raw(p),400,p);
  const r=await get('/v1/catalog');
  assert.equal(r.status,503);
  assert.equal(r.headers.get('cache-control'),'no-store');
  assert.deepEqual(await r.json(),{erro:'api_nao_configurada'});
  for (const ruta of ['/v1/perfil','/v1/hoje']) assert.equal((await get(ruta)).status,503);
});

test('Web Service conecta a API existente no mesmo listener apenas com dependências injetadas',async t=>{
  const storage=abrirTentativasEfemeras();
  const credencial=randomBytes(32).toString('base64url');
  const conta=randomUUID();
  const origem='https://prepara.example';
  t.after(()=>storage.fechar());
  const {get}=await iniciar(t,{apiOptions:{registros:dados,fonte,versaoLote:'local-teste',
    tentativas:storage,perfis:storage.perfis,autenticar:async token=>token===credencial?conta:null,
    chavePrivada:randomBytes(32),origem}});
  assert.deepEqual(await (await get('/health')).json(),{status:'ok',modo:'integrado'});
  assert.equal((await get('/')).status,200);
  const r=await get('/v1/catalog');
  assert.equal(r.status,200);
  const catalogo=await r.json();
  assert.equal(catalogo.lote,'local-teste');
  assert.doesNotMatch(JSON.stringify(catalogo),/"gabarito"|"solucao"/i);
  const auth={Origin:origem,Authorization:'Bearer '+credencial};
  assert.equal((await get('/v1/perfil')).status,401);
  assert.deepEqual(await (await get('/v1/perfil',{headers:auth})).json(),{versao:0,perfil:null});
  const hoje=await (await get('/v1/hoje',{headers:auth})).json();
  assert.equal(hoje.proximaAcao,'onboarding');
  assert.equal(hoje.atividade.respondidas,0);
  const [item]=dados;
  const payload={operacao:randomUUID(),id:item.id,versao:item.versao,ocorrencia:item.ocorrencia};
  const post=headers=>get('/v1/tentativas',{method:'POST',headers:{'Content-Type':'application/json',...headers},body:JSON.stringify(payload)});
  assert.equal((await post({})).status,401);
  assert.equal((await post({Origin:'https://outra.example',Authorization:'Bearer '+credencial})).status,403);
  assert.equal((await post({Origin:origem,Authorization:'Bearer '+credencial})).status,200);
  assert.equal((await get('/v1/local/rodadas')).status,404);
});

test('arquivos extras não entram no allowlist e links simbólicos são rejeitados',async t=>{
  const pasta=await mkdtemp(join(tmpdir(),'prepara-web-'));
  t.after(()=>rm(pasta,{recursive:true,force:true}));
  await cp(new URL('../prepara/',import.meta.url),pasta,{recursive:true});
  await writeFile(join(pasta,'privado.json'),'privado');
  const {get}=await iniciar(t,{publicRoot:pasta});
  assert.equal((await get('/privado.json')).status,404);
  await rm(join(pasta,'app.js'));
  await symlink(join(pasta,'privado.json'),join(pasta,'app.js'));
  await assert.rejects(criarWeb({publicRoot:pasta}),/Arquivo público inválido/);
});
