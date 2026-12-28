import test from 'node:test';
import assert from 'node:assert/strict';
import {once} from 'node:events';
import {criarWeb} from '../servidor/web.mjs';
test('Unicamp e Unesp: nova leva com Questões, imagens, resolução e discursivas sem nota',async t=>{
 const server=await criarWeb();t.after(()=>server.close());server.listen(0,'127.0.0.1');await once(server,'listening');
 const base='http://127.0.0.1:'+server.address().port+'/v1/questoes';
 const get=async(p)=>{const r=await fetch(base+'?'+new URLSearchParams(p));assert.equal(r.status,200);return await r.json();};
 const imgs=new Set();
 for(const [id,tipo,prova,ano,fase,dia,caderno,numero,letra,figs,raster,formato,idioma] of [["d1211bf1d4f51c40ab","Objetivas","Unesp",2027,1,1,"Conhecimentos Gerais 001 — imprensa V1",83,"B",[],null,null,null],["f5c6cb7c81d966923f","Objetivas","Unesp",2027,1,1,"Conhecimentos Gerais 001 — imprensa V1",85,"A",[],null,null,null],["67fedfe68128cf895a","Objetivas","Unesp",2027,1,1,"Conhecimentos Gerais 001 — imprensa V1",86,"E",[],null,null,null],["802ab67fc669fcc572","Objetivas","Unesp",2027,1,1,"Conhecimentos Gerais 001 — imprensa V1",87,"D",[],null,null,null],["907963c2c99c0506dd","Objetivas","Unesp",2027,1,1,"Conhecimentos Gerais 001 — imprensa V1",80,"B",["e3d6a60f7e61a5c828700517"],null,null,null],["153d7d1cc1cdc2159a","Objetivas","Unesp",2027,1,1,"Conhecimentos Gerais 001 — imprensa V1",84,"C",["ce7c3c388cb47ced2a8bcb60"],null,null,null],["dffb958c4f67feb13a","Objetivas","Unesp",2027,1,1,"Conhecimentos Gerais 001 — imprensa V1",88,"D",["6eef794405876850e9e686cc"],null,null,null],["dc0feef03c0fe3f03e","Objetivas","Unesp",2027,1,1,"Conhecimentos Gerais 001 — imprensa V1",90,"C",["4c59fd47ce616c3caf2299de","d6593c442180352a58872b2f"],null,null,null],["81582e13ef27294040","Discursivas","Unicamp",2022,2,2,"CHA",21,null,[],null,"texto",null],["70f5219a8fa29011a9","Discursivas","Unicamp",2022,2,2,"CHA",22,null,[],null,"texto",null],["f0ffd2de77ab1b01a2","Discursivas","Unicamp",2022,2,2,"CHA",17,null,["f219f1f12c6debcfb7288bab"],null,"texto_com_figura",null],["a4804c12a351c164fb","Discursivas","Unicamp",2022,2,2,"CHA",18,null,["f2f6572ce7111073961a413a"],null,"texto_com_figura",null],["6b68316164dccc772a","Discursivas","Unicamp",2021,2,1,"COMUM",2,null,[],null,"texto",null],["4ee2a207538b6008a8","Discursivas","Unicamp",2021,2,1,"COMUM",3,null,[],null,"texto",null],["d2b56de3f78bd47536","Discursivas","Unicamp",2021,2,1,"COMUM",6,null,[],null,"texto",null],["dca4db25b83cf1758a","Discursivas","Unicamp",2021,2,1,"COMUM",7,null,[],null,"texto",null],["8622d463b54fc0c769","Discursivas","Unicamp",2021,2,1,"COMUM",4,null,["995f4d0653d2f6350e282142"],null,"texto_com_figura",null],["ddf45302bd1ecc534e","Discursivas","Unicamp",2021,2,1,"COMUM",5,null,["5c8146d13fe9ece2b5109096"],null,"texto_com_figura",null]]){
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
 assert.equal(imgs.size,9);
});
