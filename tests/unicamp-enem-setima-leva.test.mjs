import test from 'node:test';
import assert from 'node:assert/strict';
import {once} from 'node:events';
import {criarWeb} from '../servidor/web.mjs';
test('Unicamp e Enem: nova leva com Questões, imagens, resolução e discursivas sem nota',async t=>{
 const server=await criarWeb();t.after(()=>server.close());server.listen(0,'127.0.0.1');await once(server,'listening');
 const base='http://127.0.0.1:'+server.address().port+'/v1/questoes';
 const get=async(p)=>{const r=await fetch(base+'?'+new URLSearchParams(p));assert.equal(r.status,200);return await r.json();};
 const imgs=new Set();
 for(const [id,tipo,prova,ano,fase,dia,caderno,numero,letra,figs,raster,formato] of [["60fdc290fd8d617ed5","Objetivas","Enem",2024,null,1,"C1-Azul",47,"E",[],null,null],["5f445cf8dce4e13966","Objetivas","Enem",2024,null,1,"C1-Azul",50,"B",[],null,null],["dc887e8a22aad46a21","Objetivas","Enem",2024,null,1,"C1-Azul",51,"E",[],null,null],["71e56f20676c9b5f2a","Objetivas","Enem",2024,null,1,"C1-Azul",52,"B",[],null,null],["168047f24c2db6ba16","Objetivas","Enem",2024,null,1,"C1-Azul",56,"A",[],null,null],["da2124d60bfd697574","Objetivas","Enem",2024,null,1,"C1-Azul",57,"D",[],null,null],["b1e055aa0f9cbbedf9","Objetivas","Enem",2024,null,1,"C1-Azul",60,"B",[],null,null],["20dc4776dab469e510","Objetivas","Enem",2024,null,1,"C1-Azul",63,"B",[],null,null],["ad26613c9da18df557","Objetivas","Enem",2024,null,1,"C1-Azul",64,"C",[],null,null],["1a67f0ae1ebff89427","Objetivas","Enem",2024,null,1,"C1-Azul",65,"D",[],null,null],["ebcf225f44dca7bceb","Objetivas","Enem",2024,null,1,"C1-Azul",66,"C",[],null,null],["7cc32a554ce0f75029","Objetivas","Enem",2024,null,1,"C1-Azul",69,"C",[],null,null],["8ebac818c7e66175df","Objetivas","Enem",2024,null,1,"C1-Azul",70,"E",[],null,null],["7e0b0ac808e03e6911","Objetivas","Enem",2024,null,1,"C1-Azul",71,"D",[],null,null],["8d196af9988fce41ae","Objetivas","Enem",2024,null,1,"C1-Azul",72,"A",[],null,null],["9a5dba5a89a5a6b551","Objetivas","Enem",2024,null,1,"C1-Azul",73,"D",[],null,null],["b358870cdbcddb8078","Objetivas","Enem",2024,null,1,"C1-Azul",74,"B",[],null,null],["f95990cbe2668ea227","Objetivas","Enem",2024,null,1,"C1-Azul",76,"E",[],null,null],["d1ae4397e93655ad38","Objetivas","Enem",2024,null,1,"C1-Azul",79,"E",[],null,null],["e1f1b2eda9d673edf0","Objetivas","Enem",2024,null,1,"C1-Azul",80,"A",[],null,null],["d7c11fd0536ac1df04","Objetivas","Enem",2024,null,1,"C1-Azul",81,"D",[],null,null],["48e5da6e1ce6c16c96","Objetivas","Enem",2024,null,1,"C1-Azul",84,"D",[],null,null],["51b34dd6e8772daf89","Objetivas","Enem",2024,null,1,"C1-Azul",85,"A",[],null,null],["d50b45205397f9bc94","Objetivas","Enem",2025,null,1,"C1-Azul",67,"D",[],null,null],["a891452d4c847d4277","Objetivas","Enem",2025,null,1,"C1-Azul",81,"E",[],null,null],["07f558631f599843c3","Objetivas","Enem",2024,null,1,"C1-Azul",77,"A",["b0a244faebcc77365b7a4a6e"],null,null],["d6c86bf0ea37d89608","Objetivas","Unicamp",2026,1,1,"Q/X",68,"C",[],null,null],["3c5f7d8150886b3959","Objetivas","Unicamp",2026,1,1,"Q/X",71,"A",[],null,null],["58c242fa5c0e76798c","Objetivas","Unicamp",2026,1,1,"Q/X",66,"D",["c558089ad2f7c0bd562243dc","9e9f33e78099bf4f08d6b05e"],null,null],["68fa267dc382598d8d","Objetivas","Unicamp",2026,1,1,"Q/X",67,"B",["e6ce19b6a29cb640d2cedda4"],null,null],["e8b0dbb345e574ef82","Objetivas","Unicamp",2026,1,1,"Q/X",69,"B",["7bdbae5bddf2cf1b1935498d"],null,null],["a1ff160fa2b6f8bccc","Discursivas","Unicamp",2018,2,2,"COMUM",18,null,[],null,"texto"],["3f2af62d1da74d885d","Discursivas","Unicamp",2019,2,2,"COMUM",10,null,[],null,"texto"],["b2d859dbdcedcef8ec","Discursivas","Unicamp",2018,2,2,"COMUM",17,null,["2df4b6e4185d43ff62901023"],null,"texto_com_figura"]]){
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
 assert.equal(imgs.size,6);
});
