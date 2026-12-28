import test from 'node:test';
import assert from 'node:assert/strict';
import {once} from 'node:events';
import {criarWeb} from '../servidor/web.mjs';
test('Unicamp e Enem: nova leva com Questões, imagens, resolução e discursivas sem nota',async t=>{
 const server=await criarWeb();t.after(()=>server.close());server.listen(0,'127.0.0.1');await once(server,'listening');
 const base='http://127.0.0.1:'+server.address().port+'/v1/questoes';
 const get=async(p)=>{const r=await fetch(base+'?'+new URLSearchParams(p));assert.equal(r.status,200);return await r.json();};
 const imgs=new Set();
 for(const [id,tipo,prova,ano,fase,dia,caderno,numero,letra,figs,raster,formato] of [["e822205e0f658280c6","Objetivas","Enem",2019,null,1,"C1-Azul",62,"E",[],null,null],["e8283c427a8528aa42","Objetivas","Enem",2019,null,1,"C1-Azul",70,"E",[],null,null],["8277fedc8697e9f370","Objetivas","Enem",2019,null,1,"C1-Azul",86,"B",[],null,null],["e509232a28c4fd477e","Objetivas","Enem",2018,null,1,"C1-Azul",62,"B",[],null,null],["46c3385fb1e8e3a273","Objetivas","Enem",2018,null,1,"C1-Azul",64,"E",[],null,null],["30b78b0125150a4afc","Objetivas","Enem",2018,null,1,"C1-Azul",70,"B",[],null,null],["46d9da19e68210a948","Objetivas","Enem",2018,null,1,"C1-Azul",72,"B",[],null,null],["b5ad005e4d8aa7188f","Objetivas","Enem",2018,null,1,"C1-Azul",75,"B",[],null,null],["09ce05964fa9eeef0b","Objetivas","Enem",2018,null,1,"C1-Azul",76,"E",[],null,null],["0023d2cd95a4331a0f","Objetivas","Enem",2018,null,1,"C1-Azul",85,"A",[],null,null],["21e8516c8be6816059","Objetivas","Enem",2018,null,1,"C1-Azul",86,"A",[],null,null],["7b0b2f3765192dc483","Objetivas","Enem",2018,null,1,"C1-Azul",89,"D",[],null,null],["9713a64d0ca7e5298a","Objetivas","Enem",2018,null,1,"C1-Azul",58,"D",[],null,null],["8cdf11d8adf035217b","Objetivas","Enem",2018,null,1,"C1-Azul",59,"E",[],null,null],["f92f3c25519d448c33","Objetivas","Enem",2018,null,1,"C1-Azul",60,"E",[],null,null],["9b4d8c998e58a13e26","Objetivas","Enem",2017,null,1,"C1-Azul",70,"B",[],null,null],["1a85555f2431eb58cd","Objetivas","Enem",2018,null,1,"C1-Azul",87,"B",["0d7272c3af282812c5fbc517"],null,null],["59579071c0c927db81","Objetivas","Enem",2018,null,1,"C1-Azul",50,"D",["a8d25e445ce3bda8ad84a86a","e8317d0bf410143060a527ad"],null,null],["265446829c8cfab2a4","Objetivas","Enem",2018,null,1,"C1-Azul",74,"D",["567bfeb19ec79a11f17f1b76"],null,null],["419d783e86a2fd0d1c","Objetivas","Unicamp",2026,1,1,"Q/X",37,"C",["68bf7c0897288d76a644c7a2"],null,null],["8f9ca60274a5c0671c","Objetivas","Unicamp",2026,1,1,"Q/X",38,"C",["6281fc66f68886998c9434c0"],null,null],["94129b8212bae11c8f","Objetivas","Unicamp",2026,1,1,"Q/X",39,"B",["1c00ce611b87240e2f4c7851"],null,null],["6ce71a4fe650109bdf","Objetivas","Unicamp",2026,1,1,"Q/X",40,"D",["fb38d5575b739f2ba2ffa91a"],null,null],["57a6ebfd765186e75c","Objetivas","Unicamp",2026,1,1,"Q/X",41,"C",["4419c7debd6c103a0585c7b5"],null,null],["2d4a911c9b3bb3dad4","Discursivas","Unicamp",2026,2,2,"CET",8,null,[],null,"texto"]]){
  const f={tipo,prova,ano,dia,caderno,q:numero,origem:'Prova',...(fase?{fase}:{})};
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
 assert.equal(imgs.size,9);
});
