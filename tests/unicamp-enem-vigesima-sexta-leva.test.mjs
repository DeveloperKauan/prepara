import test from 'node:test';
import assert from 'node:assert/strict';
import {once} from 'node:events';
import {criarWeb} from '../servidor/web.mjs';
test('Unicamp e Enem: nova leva com Questões, imagens, resolução e discursivas sem nota',async t=>{
 const server=await criarWeb();t.after(()=>server.close());server.listen(0,'127.0.0.1');await once(server,'listening');
 const base='http://127.0.0.1:'+server.address().port+'/v1/questoes';
 const get=async(p)=>{const r=await fetch(base+'?'+new URLSearchParams(p));assert.equal(r.status,200);return await r.json();};
 const imgs=new Set();
 for(const [id,tipo,prova,ano,fase,dia,caderno,numero,letra,figs,raster,formato,idioma] of [["727ca2c9c039d599fe","Discursivas","Unicamp",2017,2,2,"COMUM",7,null,[],null,"texto",null],["495b2d7e42dfc89937","Discursivas","Unicamp",2017,2,2,"COMUM",11,null,[],null,"texto",null],["e70fe85bbdc231460e","Discursivas","Unicamp",2017,2,2,"COMUM",12,null,[],null,"texto",null],["5c387c2004a1c65dd2","Discursivas","Unicamp",2018,2,2,"COMUM",1,null,[],null,"texto",null],["335fe413e53451c86f","Discursivas","Unicamp",2018,2,2,"COMUM",2,null,[],null,"texto",null],["681c149762554b1d8a","Discursivas","Unicamp",2018,2,2,"COMUM",4,null,[],null,"texto",null],["8256d4cfd7359de343","Discursivas","Unicamp",2018,2,2,"COMUM",5,null,[],null,"texto",null],["4077853308bb76b8d2","Discursivas","Unicamp",2019,2,2,"COMUM",13,null,[],null,"texto",null],["e18f9120519fd652d6","Discursivas","Unicamp",2019,2,2,"COMUM",15,null,[],null,"texto",null],["9ba6b2bb5b1886e8ba","Discursivas","Unicamp",2019,2,2,"COMUM",16,null,[],null,"texto",null],["1d7a807d9fd6160572","Discursivas","Unicamp",2019,2,2,"COMUM",17,null,[],null,"texto",null],["8dccc6a837df2393f7","Discursivas","Unicamp",2019,2,2,"COMUM",18,null,[],null,"texto",null],["a7537326d76b2020a2","Discursivas","Unicamp",2017,2,2,"COMUM",9,null,["35e3401cfde6b5e1bd8d525b"],null,"texto_com_figura",null],["77621817d9cb70eff2","Discursivas","Unicamp",2017,2,2,"COMUM",10,null,["8a5712b750c9f7e710c7a32c"],null,"texto_com_figura",null],["c1a2fdd9bb7e6217bb","Discursivas","Unicamp",2024,2,2,"CHA",7,null,[],null,"texto",null],["265e5d0342401722dd","Discursivas","Unicamp",2025,2,2,"CHA",8,null,[],null,"texto",null],["d047bbaeadca485d7f","Discursivas","Unicamp",2027,2,2,"CHA",8,null,[],null,"texto",null],["ca507ca627fef6caa4","Discursivas","Unicamp",2026,2,2,"CHA",7,null,["40863cd6035cbe049742dcf1"],null,"texto_com_figura",null],["d665e7c8780d0b9338","Discursivas","Unicamp",2026,2,2,"CHA",8,null,["a33f9327fb37f5f951a3b49a"],null,"texto_com_figura",null],["6b3acc10f92eae0bfc","Discursivas","Unicamp",2027,2,2,"CHA",7,null,["ed991b0e555f4e3ebe00b80c","917c9810b34538bc62e1e593"],null,"texto_com_figura",null],["fa038821983b9e09d0","Discursivas","Unicamp",2025,2,2,"CHA",6,null,[],null,"texto",null],["46d50c6e341789f51e","Discursivas","Unicamp",2025,2,2,"CHA",5,null,["d7aae41a7be4da8953991488"],null,"texto_com_figura",null]]){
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
