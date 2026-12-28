import test from 'node:test';
import assert from 'node:assert/strict';
import {once} from 'node:events';
import {criarWeb} from '../servidor/web.mjs';
test('Unicamp e Enem: nova leva com Questões, imagens, resolução e discursivas sem nota',async t=>{
 const server=await criarWeb();t.after(()=>server.close());server.listen(0,'127.0.0.1');await once(server,'listening');
 const base='http://127.0.0.1:'+server.address().port+'/v1/questoes';
 const get=async(p)=>{const r=await fetch(base+'?'+new URLSearchParams(p));assert.equal(r.status,200);return await r.json();};
 const imgs=new Set();
 for(const [id,tipo,prova,ano,fase,dia,caderno,numero,letra,figs,raster,formato,idioma] of [["abbc71dfb6ba361791","Objetivas","Unicamp",2021,1,2,"QZ",57,"A",[],null,null,null],["c7ec1b23d69dbf809c","Objetivas","Unicamp",2021,1,2,"QZ",58,"C",[],null,null,null],["087e71a95639dfebd7","Objetivas","Unicamp",2021,1,2,"QZ",59,"B",[],null,null,null],["01386851644a078db7","Objetivas","Unicamp",2021,1,2,"QZ",60,"D",[],null,null,null],["0213128bf72bd41fa8","Objetivas","Unicamp",2021,1,2,"QZ",61,"B",[],null,null,null],["360cdb2e7b04455ae3","Objetivas","Unicamp",2021,1,2,"QZ",63,"C",[],null,null,null],["43f1ea5be90fc0538d","Objetivas","Unicamp",2021,1,2,"QZ",64,"B",[],null,null,null],["ca8618cd83e216e5ac","Objetivas","Unicamp",2021,1,2,"QZ",62,"A",["d1d776f338b2c988a3738852"],null,null,null],["7cbe736cbfe0ccd7e7","Objetivas","Unicamp",2027,1,1,"Q/Y",49,"D",[],null,null,null],["c0faa397069cf5c1fe","Objetivas","Unicamp",2027,1,1,"Q/Y",52,"A",["dcc5eb0bde5729db3773e668"],null,null,null],["deef5dbc9824537050","Objetivas","Unicamp",2027,1,1,"Q/Y",53,"A",["de2e45d4f5936b1f075ccc25"],null,null,null],["dfb92b65540b786662","Objetivas","Unicamp",2027,1,1,"Q/Y",54,"C",["fc4a207cfa208fbfa22277b1","a8ce7860e84bab75ad0f8480"],null,null,null],["e98e6822f8b332f569","Objetivas","Unicamp",2027,1,1,"Q/Y",55,"A",["e299470cdbbaeeb3137bc580"],null,null,null],["44dea5094dd34a54fd","Objetivas","Unicamp",2021,1,1,"EG",58,"C",[],null,null,null],["0d101b885fc1a25afa","Objetivas","Unicamp",2021,1,1,"EG",59,"A",[],null,null,null],["7643a7064f279b2daf","Objetivas","Unicamp",2021,1,1,"EG",60,"C",[],null,null,null],["6b61bf866a31073a10","Objetivas","Unicamp",2021,1,1,"EG",62,"A",[],null,null,null],["3e7d55bb1dcfa90cc2","Objetivas","Unicamp",2021,1,1,"EG",63,"A",[],null,null,null],["198396bb8a0b5fe161","Objetivas","Unicamp",2025,1,1,"QZ",41,"D",[],null,null,null],["89475e50e413aad31e","Objetivas","Unicamp",2025,1,1,"QZ",42,"C",[],null,null,null],["c66dd40587fe468411","Objetivas","Unicamp",2025,1,1,"QZ",43,"D",[],null,null,null],["f776ef19ff328a6761","Objetivas","Unicamp",2025,1,1,"QZ",44,"A",[],null,null,null],["ef582e443371f59221","Objetivas","Unicamp",2025,1,1,"QZ",45,"C",[],null,null,null],["b4d229ba9dff5ff53f","Objetivas","Unicamp",2021,1,1,"EG",61,"D",["5f04389628b112389c0112ae"],null,null,null],["4561868c8241ed7a56","Objetivas","Unicamp",2021,1,1,"EG",64,"B",["d304631cc64436f820ae26fa"],null,null,null]]){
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
 assert.equal(imgs.size,8);
});
