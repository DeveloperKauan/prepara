import test from 'node:test';
import assert from 'node:assert/strict';
import {once} from 'node:events';
import {criarWeb} from '../servidor/web.mjs';
test('Unicamp e Enem: nova leva com Questões, imagens, resolução e discursivas sem nota',async t=>{
 const server=await criarWeb();t.after(()=>server.close());server.listen(0,'127.0.0.1');await once(server,'listening');
 const base='http://127.0.0.1:'+server.address().port+'/v1/questoes';
 const get=async(p)=>{const r=await fetch(base+'?'+new URLSearchParams(p));assert.equal(r.status,200);return await r.json();};
 const imgs=new Set();
 for(const [id,tipo,prova,ano,fase,dia,caderno,numero,letra,figs,raster,formato,idioma] of [["173c124bcf6b7770b1","Objetivas","Unicamp",2023,1,1,"QZ",59,"A",[],null,null,null],["53f33da9a88ab83dd4","Objetivas","Unicamp",2023,1,1,"QZ",61,"C",[],null,null,null],["89fee80483e851c083","Objetivas","Unicamp",2023,1,1,"QZ",63,"A",[],null,null,null],["c9095cdc253645dc59","Objetivas","Unicamp",2023,1,1,"QZ",64,"D",[],null,null,null],["afd8511e4b84abe5a3","Objetivas","Unicamp",2026,1,1,"Q/X",15,"A",[],null,null,null],["b37af19ee9b4bb288f","Objetivas","Unicamp",2026,1,1,"Q/X",32,"A",[],null,null,null],["bbd005b8e743ca0972","Objetivas","Unicamp",2023,1,1,"QZ",57,"C",["92c7789f9d88df50dd0208c3"],null,null,null],["d5c6d569715edf5200","Objetivas","Unicamp",2023,1,1,"QZ",60,"D",["f766305d4b7e090f39564f73"],null,null,null],["05d55d230c4030b192","Objetivas","Unicamp",2026,1,1,"Q/X",16,"C",["4acea8b75f32d8578ca73c1a"],null,null,null],["7b749af108bf861fb5","Objetivas","Unicamp",2026,1,1,"Q/X",17,"D",["1b02965d7b8c24f35f811b73"],null,null,null],["a2a21dca8264590018","Objetivas","Unicamp",2026,1,1,"Q/X",20,"A",["ad791679f8a786c1d5a772e3"],null,null,null],["22781f73b29e8c29b6","Objetivas","Unicamp",2026,1,1,"Q/X",21,"B",["a460e600ca0904230775f2a5"],null,null,null]]){
  const f={tipo,prova,ano,dia,caderno,q:numero,origem:'Prova',...(fase?{fase}:{}),...(idioma?{idioma}:{})};
  const {total,questao:q}=await get(f);assert.equal(total,1,JSON.stringify(f));assert.equal(q.meta.id,id);assert.ok(q.meta.fonte&&q.meta.tema&&q.meta.materia);
  assert.doesNotMatch(JSON.stringify(q),/"(alternativa|resolucao|validade|explicacao)":/);
  if(tipo==='Objetivas'){
   assert.ok(q.texto&&q.inicio&&q.dica1&&q.dica2&&q.temResolucao);
   if(raster){assert.equal(q.opcoesNaImagem,raster);assert.equal(q.opcoes,undefined);assert.ok(q.figuras[0].inteira);}
   else assert.equal(q.opcoes.length,prova==='Unicamp'?4:5);
   const resp=await(await fetch(base+'/'+id+'/resolucao')).json();assert.equal(resp.alternativa,letra);assert.equal(resp.validade,'DEFINITIVIDADE_NAO_CONFIRMADA');assert.ok(resp.explicacao&&resp.erro);
   assert.equal((await get({...f,origem:'',tipo:'Catálogo'})).total,0);
  } else if(tipo==='Apoio de estudo') {
   assert.equal(q.opcoes.length,4);assert.ok(q.texto&&q.inicio&&q.dica1&&q.dica2&&q.temResolucao);const resp=await(await fetch(base+'/'+id+'/resolucao')).json();assert.deepEqual(Object.keys(resp).sort(),['erro','explicacao']);assert.ok(resp.explicacao&&resp.erro);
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
 assert.equal(imgs.size,6);
});
