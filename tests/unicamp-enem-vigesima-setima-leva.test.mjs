import test from 'node:test';
import assert from 'node:assert/strict';
import {once} from 'node:events';
import {criarWeb} from '../servidor/web.mjs';
test('Unicamp e Enem: nova leva com Questões, imagens, resolução e discursivas sem nota',async t=>{
 const server=await criarWeb();t.after(()=>server.close());server.listen(0,'127.0.0.1');await once(server,'listening');
 const base='http://127.0.0.1:'+server.address().port+'/v1/questoes';
 const get=async(p)=>{const r=await fetch(base+'?'+new URLSearchParams(p));assert.equal(r.status,200);return await r.json();};
 const imgs=new Set();
 for(const [id,tipo,prova,ano,fase,dia,caderno,numero,letra,figs,raster,formato,idioma] of [["4c86ad17cb5dee4671","Discursivas","Unicamp",2024,2,1,"COMUM",7,null,[],null,"texto",null],["6c264801647b1beceb","Discursivas","Unicamp",2024,2,1,"COMUM",8,null,[],null,"texto",null],["91e439c6cfb72da936","Discursivas","Unicamp",2025,2,1,"COMUM",8,null,[],null,"texto",null],["c9b1254d859de8db11","Discursivas","Unicamp",2026,2,1,"COMUM",7,null,[],null,"texto",null],["780acfca0c025c891d","Discursivas","Unicamp",2026,2,2,"CHA",14,null,["04b399bc413599f9d773cecc"],null,"texto_com_figura",null],["29c3a0233d85191824","Discursivas","Unicamp",2026,2,2,"CHA",15,null,["4bd599d3091d9dc2c28ae2b8"],null,"texto_com_figura",null],["2161867da1c2786047","Discursivas","Unicamp",2026,2,2,"CHA",16,null,["bf25210470182a1d5dcc4e46"],null,"texto_com_figura",null],["ed88c40d6e000b17e7","Discursivas","Unicamp",2026,2,2,"CHA",17,null,["08ae3cdda88c6455075aa784"],null,"texto_com_figura",null],["710070c80a6ec0e60f","Discursivas","Unicamp",2026,2,2,"CHA",18,null,["2886e28046bb992cd4025ef7"],null,"texto_com_figura",null],["65f5f0ad1fd7ff1ef4","Discursivas","Unicamp",2027,2,2,"CHA",9,null,[],null,"texto",null],["52fe10f0e82e10420a","Discursivas","Unicamp",2027,2,2,"CHA",10,null,[],null,"texto",null],["04a87820d8edf8ee78","Discursivas","Unicamp",2027,2,2,"CHA",13,null,[],null,"texto",null],["ee55556802c62b082b","Discursivas","Unicamp",2027,2,2,"CHA",11,null,["aadc440a1d09bba4d72adcf0"],null,"texto_com_figura",null],["6cfd5727e51b7dd2c5","Discursivas","Unicamp",2027,2,2,"CHA",12,null,["6161e50bbf7e6b724b399803"],null,"texto_com_figura",null]]){
  const f={tipo,prova,ano,dia,caderno,q:numero,origem:'Prova',...(fase?{fase}:{}),...(idioma?{idioma}:{})};
  const {total,questao:q}=await get(f);assert.equal(total,1,JSON.stringify(f));assert.equal(q.meta.id,id);assert.ok(q.meta.fonte&&q.meta.tema&&q.meta.materia);
  assert.doesNotMatch(JSON.stringify(q),/"(alternativa|resolucao|validade|explicacao)":/);
  if(tipo==='Objetivas'){
   assert.ok(q.texto&&q.inicio&&q.dica1&&q.dica2&&q.temResolucao);
   if(raster){assert.equal(q.opcoesNaImagem,raster);assert.equal(q.opcoes,undefined);assert.ok(q.figuras[0].inteira);}
   else assert.equal(q.opcoes.length,prova==='Unicamp'?4:5);
   const resp=await(await fetch(base+'/'+id+'/resolucao')).json();assert.equal(resp.alternativa,letra);assert.equal(resp.validade,'DEFINITIVIDADE_NAO_CONFIRMADA');assert.ok(resp.explicacao&&resp.erro);
   assert.equal((await get({...f,origem:'',tipo:'Catálogo'})).total,0);
  } else {
   assert.equal(q.opcoes,undefined);assert.equal(q.temResolucao,false);assert.equal((await fetch(base+'/'+id+'/resolucao')).status,404);
   if(formato)assert.ok(q.texto);else assert.ok(q.figuras?.some(i=>i.inteira));
   assert.deepEqual(q.partes.map(p=>p.rotulo),['a','b']);
   for(const [i,p] of q.partes.entries()){
    assert.ok(p.inicio&&p.dica1&&p.dica2&&p.temResolucao);
    const resp=await(await fetch(base+'/'+id+'/resolucao/'+i)).json();assert.deepEqual(Object.keys(resp).sort(),['erro','explicacao']);assert.ok(resp.explicacao&&resp.erro);
   }
  }
  assert.deepEqual((q.figuras||[]).map(i=>i.id),figs);
  for(const im of q.figuras||[]){assert.ok(im.alt);const r=await fetch(base+'/imagem/'+im.id);assert.equal(r.status,200);assert.equal(r.headers.get('content-type'),'image/webp');assert.equal(Buffer.from(await r.arrayBuffer()).toString('ascii',8,12),'WEBP');imgs.add(im.id);}
 }
 assert.equal(imgs.size,7);
});
