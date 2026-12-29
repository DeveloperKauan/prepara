import test from 'node:test';
import assert from 'node:assert/strict';
import {once} from 'node:events';
import {criarWeb} from '../servidor/web.mjs';
test('Unesp 2024 Ciências da Natureza e 2023 Linguagens: lote 44 com Questões, imagens, resolução e discursivas sem nota',async t=>{
 const server=await criarWeb();t.after(()=>server.close());server.listen(0,'127.0.0.1');await once(server,'listening');
 const base='http://127.0.0.1:'+server.address().port+'/v1/questoes';
 const get=async(p)=>{const r=await fetch(base+'?'+new URLSearchParams(p));assert.equal(r.status,200);return await r.json();};
 const imgs=new Set();
 for(const [id,tipo,prova,ano,fase,dia,caderno,numero,letra,figs,raster,formato,idioma,rotulos] of [["940f2e23c618258337","Objetivas","Unesp",2024,1,1,"Conhecimentos Gerais 001 — imprensa V1",64,"D",["e03aa1eaef54adf78d97750d"],null,null,null,[]],["eb69a95003437ff414","Objetivas","Unesp",2024,1,1,"Conhecimentos Gerais 001 — imprensa V1",65,"C",["01cbc71a62a127fed7d16ce8"],null,null,null,[]],["a8f64509f38d9e0369","Objetivas","Unesp",2024,1,1,"Conhecimentos Gerais 001 — imprensa V1",66,"D",["d76c97dbcc817063dee45014"],null,null,null,[]],["0a08707e3a47269578","Objetivas","Unesp",2024,1,1,"Conhecimentos Gerais 001 — imprensa V1",67,"B",["9f6a2598b496c2ae364fe019"],null,null,null,[]],["aa4fb460e5deb4cf5e","Objetivas","Unesp",2024,1,1,"Conhecimentos Gerais 001 — imprensa V1",68,"E",["419355c3dbe43456ee7419d6","851675595132dff3502630bc"],null,null,null,[]],["4d9dd92468bcd65d28","Objetivas","Unesp",2024,1,1,"Conhecimentos Gerais 001 — imprensa V1",70,"E",["82d898758fb23da008370c64"],null,null,null,[]],["a4fab3adec7ba81d36","Objetivas","Unesp",2024,1,1,"Conhecimentos Gerais 001 — imprensa V1",72,"C",["33e37eb918351dbf8151be01"],null,null,null,[]],["eef7b6a53c25708e17","Objetivas","Unesp",2024,1,1,"Conhecimentos Gerais 001 — imprensa V1",73,"A",["35473d917401aa8581d69543"],null,null,null,[]],["f9a13fec5bb45e978d","Objetivas","Unesp",2024,1,1,"Conhecimentos Gerais 001 — imprensa V1",75,"B",["c7a9989115b99730a672fa78"],null,null,null,[]],["224388b0fc6cd4bf89","Objetivas","Unesp",2024,1,1,"Conhecimentos Gerais 001 — imprensa V1",61,"B",[],null,null,null,[]],["f4168847c3f3a39167","Objetivas","Unesp",2024,1,1,"Conhecimentos Gerais 001 — imprensa V1",62,"A",[],null,null,null,[]],["8cdac108c9733e2cdf","Objetivas","Unesp",2024,1,1,"Conhecimentos Gerais 001 — imprensa V1",63,"E",[],null,null,null,[]],["4c0d19e7286bf626f2","Objetivas","Unesp",2024,1,1,"Conhecimentos Gerais 001 — imprensa V1",69,"A",[],null,null,null,[]],["d460ab489bb702c442","Objetivas","Unesp",2024,1,1,"Conhecimentos Gerais 001 — imprensa V1",74,"E",[],null,null,null,[]],["592ef27966f746b88e","Objetivas","Unesp",2023,1,1,"Conhecimentos Gerais 001 — imprensa V1",1,"A",["4e1e3d37a7e69f67daf1a5d0"],null,null,null,[]]]){
  const f={tipo,prova,ano,caderno,q:numero,origem:'Prova',...(dia?{dia}:{}),...(fase?{fase}:{}),...(idioma?{idioma}:{})};
  const {total,questao:q}=await get(f);assert.equal(total,1,JSON.stringify(f));assert.equal(q.meta.id,id);assert.ok(q.meta.fonte&&q.meta.tema&&q.meta.materia);
  assert.doesNotMatch(JSON.stringify(q),/"(alternativa|resolucao|validade|explicacao)":/);
  if(tipo==='Objetivas'){
   assert.ok(q.texto&&q.inicio&&q.dica1&&q.dica2&&q.temResolucao);
   if(raster){assert.equal(q.opcoesNaImagem,raster);assert.equal(q.opcoes,undefined);assert.ok(q.figuras[0].inteira);}
   else assert.equal(q.opcoes.length,['Unicamp','UERJ'].includes(prova)?4:5);
   const resp=await(await fetch(base+'/'+id+'/resolucao')).json();assert.equal(resp.alternativa,letra);assert.equal(resp.validade,'DEFINITIVIDADE_NAO_CONFIRMADA');assert.ok(resp.explicacao&&resp.erro);
   assert.equal((await get({...f,origem:'',tipo:'Catálogo'})).total,0);
  } else {
   assert.equal(q.opcoes,undefined);assert.equal(q.temResolucao,false);assert.equal((await fetch(base+'/'+id+'/resolucao')).status,404);
   if(formato)assert.ok(q.texto);else assert.ok(q.figuras?.some(i=>i.inteira));
   assert.deepEqual(q.partes.map(p=>p.rotulo),rotulos);
   for(const [i,p] of q.partes.entries()){
    assert.ok(p.inicio&&p.dica1&&p.dica2&&p.temResolucao);
    const resp=await(await fetch(base+'/'+id+'/resolucao/'+i)).json();assert.deepEqual(Object.keys(resp).sort(),['erro','explicacao']);assert.ok(resp.explicacao&&resp.erro);
   }
  }
  assert.deepEqual((q.figuras||[]).map(i=>i.id),figs);
  for(const im of q.figuras||[]){assert.ok(im.alt);const r=await fetch(base+'/imagem/'+im.id);assert.equal(r.status,200);assert.equal(r.headers.get('content-type'),'image/webp');assert.equal(Buffer.from(await r.arrayBuffer()).toString('ascii',8,12),'WEBP');imgs.add(im.id);}
 }
 assert.equal(imgs.size,11);
});
