import test from 'node:test';
import assert from 'node:assert/strict';
import {once} from 'node:events';
import {criarWeb} from '../servidor/web.mjs';
test('Unesp Matemática 2020 e UERJ Física ED 2019: lote 63 com Questões, imagens, resolução e discursivas sem nota',async t=>{
 const server=await criarWeb();t.after(()=>server.close());server.listen(0,'127.0.0.1');await once(server,'listening');
 const base='http://127.0.0.1:'+server.address().port+'/v1/questoes';
 const get=async(p)=>{const r=await fetch(base+'?'+new URLSearchParams(p));assert.equal(r.status,200);return await r.json();};
 const imgs=new Set();
 for(const [id,tipo,prova,ano,fase,dia,caderno,numero,letra,figs,raster,formato,idioma,rotulos] of [["f44f58df1683cf24c0","Objetivas","Unesp",2020,1,1,"Conhecimentos Gerais 001 — imprensa V1",84,"E",["c75c1b0c3c31e84492d7fc49"],null,null,null,[]],["0c7b47af34c3b8b513","Objetivas","Unesp",2020,1,1,"Conhecimentos Gerais 001 — imprensa V1",85,"C",["b2096ed3a932e4fb970f3ee5"],null,null,null,[]],["63de120b637f9ab4e2","Objetivas","Unesp",2020,1,1,"Conhecimentos Gerais 001 — imprensa V1",86,"D",["ba2c2484224f30915e5c2fdb","206cf28b7c2840b6b2830add"],null,null,null,[]],["30c2bf8c5dbe92b47c","Objetivas","Unesp",2020,1,1,"Conhecimentos Gerais 001 — imprensa V1",83,"A",[],null,null,null,[]],["9f1245c1a9100c71dd","Objetivas","Unesp",2020,1,1,"Conhecimentos Gerais 001 — imprensa V1",87,"A",[],null,null,null,[]],["feb1c33a756d03f1f8","Objetivas","Unesp",2020,1,1,"Conhecimentos Gerais 001 — imprensa V1",89,"B",[],null,null,null,[]],["f747a0f9fbe0832291","Objetivas","Unesp",2020,1,1,"Conhecimentos Gerais 001 — imprensa V1",90,"A",[],null,null,null,[]],["7090cfbd16ebc79f9f","Discursivas","UERJ",2019,2,null,"Exame Discursivo — Física",1,null,["8c3cc1fca367110f08d81935"],null,"texto_com_figura",null,["Resposta"]],["de406ced14fc54d1d4","Discursivas","UERJ",2019,2,null,"Exame Discursivo — Física",9,null,["b5b80032100fef5b0166901a"],null,"texto_com_figura",null,["Resposta"]],["11e69ea75b3d517ab2","Discursivas","UERJ",2019,2,null,"Exame Discursivo — Física",10,null,["167db0ef0a9f985eaa6e237b"],null,"texto_com_figura",null,["Resposta"]],["36c1dd5c5ce16b800d","Discursivas","UERJ",2019,2,null,"Exame Discursivo — Física",2,null,[],null,"texto",null,["Resposta"]],["4fc89b3f3883b4aa32","Discursivas","UERJ",2019,2,null,"Exame Discursivo — Física",4,null,[],null,"texto",null,["Resposta"]],["b4c5f10ef234c7dbb1","Discursivas","UERJ",2019,2,null,"Exame Discursivo — Física",5,null,[],null,"texto",null,["Resposta"]],["dc21a5718b484046cf","Discursivas","UERJ",2019,2,null,"Exame Discursivo — Física",6,null,[],null,"texto",null,["Resposta"]],["68d28d32ddebfb18a9","Discursivas","UERJ",2019,2,null,"Exame Discursivo — Física",7,null,[],null,"texto",null,["Resposta"]],["1ba305173bda582313","Discursivas","UERJ",2019,2,null,"Exame Discursivo — Física",8,null,[],null,"texto",null,["Resposta"]]]){
  const f={tipo,prova,ano,caderno,q:numero,origem:'Prova',...(dia?{dia}:{}),...(fase?{fase}:{}),...(idioma?{idioma}:{})};
  const {total,questao:q}=await get(f);assert.equal(total,1,JSON.stringify(f));assert.equal(q.meta.id,id);assert.ok(q.meta.fonte&&q.meta.tema&&q.meta.materia);
  assert.doesNotMatch(JSON.stringify(q),/"(alternativa|resolucao|validade|explicacao)":/);
  if(tipo==='Objetivas'){
   assert.ok(q.texto&&q.inicio&&q.dica1&&q.dica2&&q.temResolucao);
   if(raster){assert.equal(q.opcoesNaImagem,raster);assert.equal(q.opcoes,undefined);assert.ok(q.figuras[0].inteira);}
   else assert.equal(q.opcoes.length,['Unicamp','UERJ'].includes(prova)?4:5);
   const resp=await(await fetch(base+'/'+id+'/resolucao')).json();assert.equal(resp.alternativa,letra);assert.equal(resp.validade,prova==='Unesp' && ano===2020 && fase===1 && dia===1 && caderno==='Conhecimentos Gerais 001 — imprensa V1'?'GABARITO_APOS_RECURSOS':'DEFINITIVIDADE_NAO_CONFIRMADA');assert.ok(resp.explicacao&&resp.erro);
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
 assert.equal(imgs.size,7);
});
