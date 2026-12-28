import test from 'node:test';
import assert from 'node:assert/strict';
import {once} from 'node:events';
import {criarWeb} from '../servidor/web.mjs';
test('Unicamp matemática e CET, mais Provão Q30: conteúdo completo e correção separada',async t=>{
 const s=await criarWeb();t.after(()=>s.close());s.listen(0,'127.0.0.1');await once(s,'listening');
 const base='http://127.0.0.1:'+s.address().port+'/v1/questoes';
 const get=async (params)=>{const r=await fetch(base+'?'+new URLSearchParams(params));assert.equal(r.status,200);return await r.json();};
 const imgs=new Set();
 for(const [id,tipo,prova,ano,fase,dia,caderno,grupo,numero,letra,figs] of [["3bf841ee78e7b04a2a","Objetivas","Unicamp",2027,1,1,"Q/Y",null,18,"C",[]],["874e4eb78482974249","Objetivas","Unicamp",2024,1,1,"QY",null,57,"C",["7ff271cee37698d6a6dc0ebd"]],["5035ab0dc0ca8c15ca","Objetivas","Unicamp",2024,1,1,"QY",null,63,"D",["b9707f9a4a15204e84d0a0bd"]],["bdee100b3142169bce","Objetivas","Unicamp",2024,1,1,"QY",null,65,"C",["ff31934ea534a36d9c6d1ec2"]],["11a4a4ea32bb043043","Objetivas","Unicamp",2027,1,1,"Q/Y",null,20,"C",["543fe3f2e12b4d6c8df5fe8a"]],["351552cc986028dee2","Objetivas","Unicamp",2027,1,1,"Q/Y",null,22,"B",["16d77fc52aa032bf0aa32e7b"]],["4c5a95a244d38649bd","Objetivas","Unicamp",2027,1,1,"Q/Y",null,26,"A",["fa0f17e79ba006ba20b23b13"]],["fac62f17c6e1a00e2a","Objetivas","Provão Paulista",2026,null,1,"V1","Série 1; aplicação principal",30,"D",["4d2028025b029e9c0402bca7"]],["aa925dbf853ec23ae4","Discursivas","Unicamp",2021,2,2,"CET",null,11,null,[]],["3da1e2ea524636c8a9","Discursivas","Unicamp",2021,2,2,"CET",null,12,null,[]],["f8e760364a769e6bd5","Discursivas","Unicamp",2021,2,2,"CET",null,14,null,[]],["2911c2c4fc329a0dab","Discursivas","Unicamp",2021,2,2,"CET",null,15,null,[]],["8bb64518efb4acd174","Discursivas","Unicamp",2022,2,2,"CET",null,5,null,[]],["02ab224355d9c70cef","Discursivas","Unicamp",2022,2,2,"CET",null,7,null,[]],["abeb19f3703e726b75","Discursivas","Unicamp",2022,2,2,"CET",null,9,null,[]],["a519b794074e525e11","Discursivas","Unicamp",2020,2,2,"CET",null,11,null,["ab88c7e456d4e09c9e59d9ed"]],["549c83488d995dac32","Discursivas","Unicamp",2020,2,2,"CET",null,13,null,["e8406dc45c62bc7115db4c58","d73b7041b943393795098a14","f86a4f007343ea4da11013e5"]],["19b6c7a73373432183","Discursivas","Unicamp",2020,2,2,"CET",null,14,null,["9e6503415dc0d2be95953158"]],["f0139189f3012c6e6c","Discursivas","Unicamp",2020,2,2,"CET",null,16,null,["5a03181f04ab3e2758e8a2ee"]],["f83ad9c8a1e4a2d925","Discursivas","Unicamp",2021,2,2,"CET",null,16,null,["b4e106f313f808cc250fdec2","7b1a0c4cd18d072be6ea676b"]],["4d211a44652b2bbd4c","Discursivas","Unicamp",2022,2,2,"CET",null,6,null,["503d627a7e5df28f92dc91f6"]],["da61e124fb8c5e8930","Discursivas","Unicamp",2022,2,2,"CET",null,8,null,["47a5f5ce9ab933cea5f9fd48"]],["7981c08032a8e1dc41","Discursivas","Unicamp",2022,2,2,"CET",null,10,null,["f66649df41982759222eed53"]],["f0560ea152c2f34f46","Discursivas","Unicamp",2021,2,2,"CET",null,10,null,[]],["d425bd4199afa7fbb8","Discursivas","Unicamp",2020,2,2,"CET",null,6,null,["767f6f2cbfc535a421f0877a"]],["9563d8f6459e389dff","Discursivas","Unicamp",2020,2,2,"CET",null,8,null,["cefecb8883dd0fc2b875a226"]],["b520168399114a8d86","Discursivas","Unicamp",2020,2,2,"CET",null,9,null,["1d9de63f6cdc41141a783063"]],["7a0887f00e4e1c00b2","Discursivas","Unicamp",2020,2,2,"CET",null,10,null,["029eeca4200fc79dfb978d68"]],["434a917747baec058f","Discursivas","Unicamp",2021,2,2,"CET",null,6,null,["465d3449996be2dc4e9a07fc"]],["bece674337fad39006","Discursivas","Unicamp",2021,2,2,"CET",null,7,null,["d2ec51ed4b23501eaa80be4d"]],["27a3914883805c0edb","Discursivas","Unicamp",2021,2,2,"CET",null,8,null,["f872dcb13e3845bdf45b9be6"]]]){
  const f={tipo,prova,ano,dia,caderno,q:numero,origem:'Prova',...(fase?{fase}:{}),...(grupo?{grupo}:{})};
  const {total,questao:q}=await get(f);assert.equal(total,1,JSON.stringify(f));assert.equal(q.meta.id,id);
  assert.ok(q.texto&&q.meta.fonte&&q.meta.tema&&q.meta.materia);assert.doesNotMatch(JSON.stringify(q),/"(alternativa|resolucao|validade|explicacao)":/);
  if(tipo==='Objetivas'){
   assert.equal(q.opcoes.length,prova==='Unicamp'?4:5);assert.ok(q.inicio&&q.dica1&&q.dica2&&q.temResolucao);
   const resp=await(await fetch(base+'/'+id+'/resolucao')).json();
   assert.equal(resp.alternativa,letra);assert.equal(resp.validade,'DEFINITIVIDADE_NAO_CONFIRMADA');assert.ok(resp.explicacao&&resp.erro);
   assert.equal((await get({...f,origem:'',tipo:'Catálogo'})).total,0);
   if(figs.length)assert.match(q.meta.fonte,/representação geométrica autoral/);
  }else{
   assert.equal(q.opcoes,undefined);assert.equal(q.temResolucao,false);assert.equal((await fetch(base+'/'+id+'/resolucao')).status,404);
   assert.deepEqual(q.partes.map(p=>p.rotulo),['a','b']);
   for(const [i,p] of q.partes.entries()){
    assert.ok(p.texto&&p.inicio&&p.dica1&&p.dica2&&p.temResolucao);
    const resp=await(await fetch(base+'/'+id+'/resolucao/'+i)).json();assert.deepEqual(Object.keys(resp).sort(),['erro','explicacao']);assert.ok(resp.explicacao&&resp.erro);
   }
  }
  assert.deepEqual((q.figuras||[]).map(i=>i.id),figs);
  for(const im of q.figuras||[]){
   assert.ok(im.alt);const r=await fetch(base+'/imagem/'+im.id);assert.equal(r.status,200);assert.equal(r.headers.get('content-type'),'image/webp');assert.equal(Buffer.from(await r.arrayBuffer()).toString('ascii',8,12),'WEBP');imgs.add(im.id);
  }
 }
 assert.equal(imgs.size,25);
});
