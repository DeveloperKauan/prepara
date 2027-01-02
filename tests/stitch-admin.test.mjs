import test from 'node:test';
import assert from 'node:assert/strict';
import {once} from 'node:events';
import {mkdtemp,rm,readdir,readFile} from 'node:fs/promises';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {criarWeb} from '../servidor/web.mjs';
const senha='senha-exclusiva-de-teste-123';
const auth={Authorization:'Basic '+Buffer.from('admin:'+senha).toString('base64')};
const start=async(t,options)=>{
  const servidor=(await criarWeb(options)).listen(0,'127.0.0.1');
  await once(servidor,'listening');
  t.after(()=>new Promise(ok=>servidor.close(ok)));
  return (path,opts={})=>fetch('http://127.0.0.1:'+servidor.address().port+path,{redirect:'manual',...opts});
};
test('site normal sem navegação de prévias e admin fechado por padrão',async t=>{
  const get=await start(t,{});
  for(const p of ['/admin','/admin/login.html','/admin/metricas'])assert.equal((await get(p,{headers:auth})).status,503);
  assert.equal((await get('/servidor/stitch-admin/metricas.html')).status,404);
  assert.equal((await get('/stitch/metricas.html')).status,404);
  assert.equal((await get('/metricas.html')).status,404);
  assert.equal((await get('/hoje.html')).headers.get('location'),'/estudo.html#hoje');
  assert.equal((await get('/stitch/hoje.html')).headers.get('location'),'/estudo.html#hoje');
  assert.equal((await get('/stitch/inicio.html?de=teste')).headers.get('location'),'/?de=teste');
  assert.equal((await get('/stitch/metodologia.html')).headers.get('location'),'/metodologia.html');
  const landing=await (await get('/inicio.html')).text();
  assert.doesNotMatch(landing,/admin-preview\.js|href="[^"]*metricas\.html/);
  assert.match(landing,/inicio\.js/);assert.doesNotMatch(landing,/questoes\.html|estudo\.html/);
  assert.doesNotMatch(await (await get('/navegacao.js')).text(),/createElement\('select'\)|Demonstração/);
  assert.equal((await get('/metodologia.html')).status,200);
});
test('31 prévias Stitch privadas, recursos, métricas e bloqueio de escritas',async t=>{
  const get=await start(t,{adminPassword:senha});
  const r=await get('/admin');assert.equal(r.status,401);assert.match(r.headers.get('www-authenticate'),/^Basic/);
  const index=await get('/admin',{headers:auth});assert.equal(index.status,302);assert.equal(index.headers.get('location'),'/admin/metricas.html');
  const files=(await readdir(new URL('../servidor/stitch-admin/',import.meta.url))).filter(x=>x.endsWith('.html'));
  assert.equal(files.length,31);
  for(const file of files){
    const url='/admin/'+file;
    if(file==='metricas.html')assert.equal((await get(url)).status,401,file);
    const resp=await get(url,{headers:auth});
    assert.equal(resp.status,200,file);
    assert.match(resp.headers.get('content-security-policy'),/form-action 'none'/);
    assert.equal(resp.headers.get('cache-control'),'no-store');
    assert.match(await resp.text(),/admin-preview\.js/);
  }
  for(const path of ['/admin/estilos.css','/admin/admin-preview.js','/admin/assets/instrument-sans.woff2'])assert.equal((await get(path,{headers:auth})).status,200);
  assert.equal((await get('/admin/stitch/metricas.html',{headers:auth})).headers.get('location'),'/admin/metricas.html');
  assert.equal((await get('/admin/stitch/inexistente.html',{headers:auth})).status,404);
  assert.equal((await get('/admin/metricas',{method:'POST',headers:auth})).status,405);
  assert.deepEqual(await (await get('/admin/metricas',{headers:auth})).json(),{disponivel:false});
  assert.equal((await get('/admin/inexistente.html',{headers:auth})).status,404);
});
test('contagens administrativas reais após cadastro, sem dados pessoais', async t=>{
  const dir=await mkdtemp(join(tmpdir(),'prepara-admin-'));t.after(()=>rm(dir,{recursive:true,force:true}));
  const origem='https://prepara.example';
  const get=await start(t,{adminPassword:senha,plataforma:{arquivo:join(dir,'base.sqlite'),origem}});
  const r=await get('/v1/app/cadastrar',{method:'POST',headers:{Origin:origem,'Content-Type':'application/json'},body:JSON.stringify({usuario:'aluno_teste',senha:'senha-forte-de-teste'})});
  assert.equal(r.status,200);
  const dados=await (await get('/admin/metricas',{headers:auth})).json();
  assert.deepEqual(dados,{disponivel:true,alunos:1,respostas:0,redacoes:0,grupos:0,aulas:0,sessoesAtivas:1});
  assert.equal((await get('/admin/metricas')).status,401);
  assert.equal((await get('/questoes-m.html')).headers.get('location'),'/estudo.html#questoes');
});

test('pré-lançamento permite contas e preserva admin sem liberar estudos',async t=>{
  const dir=await mkdtemp(join(tmpdir(),'lista-'));
  t.after(()=>rm(dir,{recursive:true,force:true}));
  const origem='https://prepara.example';
  const get=await start(t,{somenteLista:true,adminPassword:senha,plataforma:{arquivo:join(dir,'base.sqlite'),origem}});
  for(const url of ['/','/index.html?legado','/inicio-m.html']){
    assert.match(await (await get(url)).text(),/data-contas="lista"/);
  }
  for(const url of ['/arte-01.svg','/arte-10.svg','/arte-12.svg']){
    const imagem=await get(url);
    assert.equal(imagem.status,200,url);
    assert.match(imagem.headers.get('content-type'),/image\/svg/);
  }
  assert.equal((await get('/arte-93ae062634d9.svg')).status,404);
  assert.equal((await get('/login.html')).headers.get('location'),'/#entrar');
  assert.equal((await get('/stitch/login.html')).headers.get('location'),'/#entrar');
  assert.equal((await get('/stitch/inicio.html')).headers.get('location'),'/');
  assert.equal((await get('/stitch/arte-01.svg')).headers.get('location'),'/arte-01.svg');
  const r=await get('/v1/app/cadastrar',{method:'POST',headers:{Origin:origem,'Content-Type':'application/json'},body:JSON.stringify({usuario:'aluno_lista',senha:'senha-forte-de-teste'})});
  assert.equal(r.status,200);
  const headers={Cookie:r.headers.get('set-cookie').split(';')[0]};
  assert.equal((await (await get('/v1/app/sessao',{headers})).json()).usuario,'aluno_lista');
  for(const url of ['/estudo.html','/stitch/estudo.html','/questoes.html','/v1/app/aulas','/v1/questoes','/v1/hoje','/acervo-enem.json','/app.js','/.env.local'])
    assert.equal((await get(url,{headers})).status,404,url);
  assert.equal((await get('/admin',{headers})).status,401);
  assert.equal((await get('/admin/metricas',{headers:auth})).status,200);
});
