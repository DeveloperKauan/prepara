import test from 'node:test';
import assert from 'node:assert/strict';
import {once} from 'node:events';
import {criarWeb} from '../servidor/web.mjs';
test('Unicamp e Enem: nova leva com Questões, imagens, resolução e discursivas sem nota',async t=>{
 const server=await criarWeb();t.after(()=>server.close());server.listen(0,'127.0.0.1');await once(server,'listening');
 const base='http://127.0.0.1:'+server.address().port+'/v1/questoes';
 const get=async(p)=>{const r=await fetch(base+'?'+new URLSearchParams(p));assert.equal(r.status,200);return await r.json();};
 const imgs=new Set();
 for(const [id,tipo,prova,ano,fase,dia,caderno,numero,letra,figs,raster,formato,idioma] of [["cb4841994ce816242a","Discursivas","Unicamp",2017,2,1,"COMUM",1,null,[],null,"texto",null],["b3bcfe04a6f0ef8899","Discursivas","Unicamp",2017,2,1,"COMUM",3,null,[],null,"texto",null],["9ca9ec93214f4602c7","Discursivas","Unicamp",2017,2,1,"COMUM",4,null,[],null,"texto",null],["de5eadf7885ef4922d","Discursivas","Unicamp",2017,2,1,"COMUM",6,null,[],null,"texto",null],["f77e7830976f2d2551","Discursivas","Unicamp",2018,2,1,"COMUM",1,null,[],null,"texto",null],["aae6ec64aa83bdc34f","Discursivas","Unicamp",2018,2,1,"COMUM",2,null,[],null,"texto",null],["5b797116830ca0ac64","Discursivas","Unicamp",2018,2,1,"COMUM",6,null,[],null,"texto",null],["b1553120e81f9ad532","Discursivas","Unicamp",2019,2,1,"COMUM",1,null,[],null,"texto",null],["6f534f6303f5840107","Discursivas","Unicamp",2019,2,1,"COMUM",3,null,[],null,"texto",null],["efe3af33a2db133c98","Discursivas","Unicamp",2019,2,1,"COMUM",5,null,[],null,"texto",null],["605cc24ae6e5b8d268","Discursivas","Unicamp",2019,2,1,"COMUM",6,null,[],null,"texto",null],["434375bee947de3945","Discursivas","Unicamp",2027,2,1,"COMUM",1,null,[],null,"texto",null],["f4e0c1193a3b022166","Discursivas","Unicamp",2027,2,1,"COMUM",4,null,[],null,"texto",null],["816b2c78fa5249417d","Discursivas","Unicamp",2027,2,1,"COMUM",6,null,[],null,"texto",null],["8ae4ed67373b94315c","Discursivas","Unicamp",2027,2,1,"COMUM",2,null,["315d03748ccf04cb3ef86134"],null,null,null],["965c82bcddaedb4d9a","Discursivas","Unicamp",2027,2,1,"COMUM",5,null,["a2859fb738ae292590a58b35"],null,null,null],["551102ea05515a0d24","Discursivas","Unicamp",2026,2,2,"CHA",9,null,[],null,"texto",null],["bfe8e26c87a20cae79","Discursivas","Unicamp",2026,2,2,"CHA",11,null,[],null,"texto",null],["d61bd053544c135bd7","Discursivas","Unicamp",2026,2,2,"CHA",13,null,[],null,"texto",null],["e0c60d305dd9b673cc","Discursivas","Unicamp",2026,2,2,"CHA",10,null,["cbbb6cdcb07395f698da282d"],null,"texto_com_figura",null],["9909c7ccb947103bd3","Discursivas","Unicamp",2025,2,2,"CHA",16,null,[],null,"texto",null],["f14b92101a7d5a6b56","Discursivas","Unicamp",2025,2,2,"CHA",10,null,[],null,"texto",null],["b878d1fd8075d5cbd6","Discursivas","Unicamp",2025,2,2,"CHA",12,null,[],null,"texto",null],["a73414194ce56c8c1a","Discursivas","Unicamp",2025,2,2,"CHA",13,null,[],null,"texto",null],["5c544cfcb3ddd90b06","Discursivas","Unicamp",2025,2,2,"CHA",14,null,[],null,"texto",null],["2b6d4527733a1f2b5c","Discursivas","Unicamp",2025,2,2,"CHA",15,null,["24cf22a067367ff060a9acf4"],null,"texto_com_figura",null],["79503a675bd74f7e87","Discursivas","Unicamp",2025,2,2,"CHA",17,null,["7a6e96f5181d21f32b77c974"],null,"texto_com_figura",null],["362062c8215bde24d3","Discursivas","Unicamp",2025,2,2,"CHA",18,null,["47209fbbc95286f1b69faec7"],null,"texto_com_figura",null],["bf795763a0b3bd6868","Discursivas","Unicamp",2025,2,2,"CHA",20,null,["13daa394f677b4934381d664"],null,"texto_com_figura",null],["393bb6bd46dcb8f1e2","Discursivas","Unicamp",2025,2,2,"CHA",11,null,["0ca9943b35b1b736b7164429","42960ad565e00f7d3d1bab4e"],null,"texto_com_figura",null],["0b951461aa1a147939","Discursivas","Unicamp",2026,2,1,"COMUM",1,null,[],null,"texto",null],["c8776c61a4daa3162d","Discursivas","Unicamp",2026,2,1,"COMUM",3,null,[],null,"texto",null],["e6a5b309025ae1f2d9","Discursivas","Unicamp",2026,2,1,"COMUM",5,null,[],null,"texto",null],["b9d3962df4e04ab94a","Discursivas","Unicamp",2026,2,1,"COMUM",6,null,[],null,"texto",null],["80cf871480b58b44fd","Discursivas","Unicamp",2026,2,1,"COMUM",2,null,["d41ce0be5c5c2d2dba7b1947"],null,"texto_com_figura",null]]){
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
 assert.equal(imgs.size,10);
});
