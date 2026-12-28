import test from 'node:test';
import assert from 'node:assert/strict';
import {once} from 'node:events';
import {criarWeb} from '../servidor/web.mjs';
test('Unicamp e Enem: nova leva com Questões, imagens, resolução e discursivas sem nota',async t=>{
 const server=await criarWeb();t.after(()=>server.close());server.listen(0,'127.0.0.1');await once(server,'listening');
 const base='http://127.0.0.1:'+server.address().port+'/v1/questoes';
 const get=async(p)=>{const r=await fetch(base+'?'+new URLSearchParams(p));assert.equal(r.status,200);return await r.json();};
 const imgs=new Set();
 for(const [id,tipo,prova,ano,fase,dia,caderno,numero,letra,figs,raster,formato,idioma] of [["677fe50ce45bf39a8b","Objetivas","Enem",2024,null,1,"C1-Azul",4,"A",[],null,null,"Inglês"],["5f49ab420b55edec09","Objetivas","Enem",2024,null,1,"C1-Azul",5,"E",[],null,null,"Inglês"],["274d97b681c430779f","Objetivas","Enem",2024,null,1,"C1-Azul",1,"C",[],null,null,"Espanhol"],["f0c713c251798b46ca","Objetivas","Enem",2024,null,1,"C1-Azul",2,"D",[],null,null,"Espanhol"],["66d438c0b38e17bd90","Objetivas","Enem",2024,null,1,"C1-Azul",3,"D",[],null,null,"Espanhol"],["60fee2a2b9cec67934","Objetivas","Enem",2024,null,1,"C1-Azul",4,"D",[],null,null,"Espanhol"],["3ddfcea194e52bdb2a","Objetivas","Enem",2024,null,1,"C1-Azul",1,"C",["96985262600e5b0ae2b7d5d2"],null,null,"Inglês"],["c916cd701c964e0656","Objetivas","Enem",2024,null,1,"C1-Azul",3,"A",["a4248ed08dc67b356e65dda4"],null,null,"Inglês"],["d78ba65c2dac60479f","Discursivas","Unicamp",2022,2,2,"CBS",14,null,["71289812eac43d0b48869e44"],null,"texto_com_figura",null],["6cf4586c1f742d11e4","Discursivas","Unicamp",2022,2,2,"CBS",15,null,["f46f4b082b8d4633a408e543"],null,"texto_com_figura",null],["eb5ccc81405619383c","Discursivas","Unicamp",2018,2,3,"COMUM",9,null,["da9c9259823014a38da74936","30ffa67ea6f9baf448c6a736","9382f40259240a0b6401e566"],null,"texto_com_figura",null],["1867593bc16e62330c","Discursivas","Unicamp",2019,2,3,"COMUM",9,null,["9110e2639c41c94644f7aef2"],null,"texto_com_figura",null],["7731738facb140ef39","Discursivas","Unicamp",2019,2,3,"COMUM",10,null,["197911097cb07ffbaec475ee"],null,"texto_com_figura",null],["b154f55f7023402a49","Discursivas","Unicamp",2019,2,3,"COMUM",11,null,["b4e0a02a98f3f249c63c6dab","715f41441f8cb4a66f77de8c"],null,"texto_com_figura",null],["6f17abbe58690c5151","Discursivas","Unicamp",2019,2,3,"COMUM",12,null,["3beac927e4a7fc25e555a291","22ca71fd689b832a019a0a67"],null,"texto_com_figura",null]]){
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
 assert.equal(imgs.size,13);
});
