import test from 'node:test';
import assert from 'node:assert/strict';
import {once} from 'node:events';
import {criarWeb} from '../servidor/web.mjs';
test('Unicamp e Enem: nova leva com Questões, imagens, resolução e discursivas sem nota',async t=>{
 const server=await criarWeb();t.after(()=>server.close());server.listen(0,'127.0.0.1');await once(server,'listening');
 const base='http://127.0.0.1:'+server.address().port+'/v1/questoes';
 const get=async(p)=>{const r=await fetch(base+'?'+new URLSearchParams(p));assert.equal(r.status,200);return await r.json();};
 const imgs=new Set();
 for(const [id,tipo,prova,ano,fase,dia,caderno,numero,letra,figs,raster,formato] of [["f6b389b7cf80923216","Objetivas","Enem",2023,null,1,"C1-Azul",48,"A",[],null,null],["9bb123c214c7328d0f","Objetivas","Enem",2023,null,1,"C1-Azul",66,"A",[],null,null],["395e9ce5941332acc6","Objetivas","Enem",2023,null,1,"C1-Azul",68,"C",[],null,null],["48a494389c0b394476","Objetivas","Enem",2023,null,1,"C1-Azul",71,"A",[],null,null],["2b86816315099f39d8","Objetivas","Enem",2023,null,1,"C1-Azul",77,"E",[],null,null],["2b92db467c10b82c6c","Objetivas","Enem",2023,null,1,"C1-Azul",79,"B",[],null,null],["e3654bf1d6ca88ee93","Objetivas","Enem",2023,null,1,"C1-Azul",82,"B",[],null,null],["21e002106383480996","Objetivas","Enem",2023,null,1,"C1-Azul",87,"B",[],null,null],["3fc6fe3749622a35cb","Objetivas","Enem",2023,null,1,"C1-Azul",56,"C",["1653992daeefd322a24d7ed3"],null,null],["7c80bd3da7055a6ce7","Objetivas","Enem",2023,null,1,"C1-Azul",72,"B",["26aecc8b138ad07f0eb1bbcb"],"ABCDE",null],["2238573077a19f580f","Objetivas","Enem",2023,null,1,"C1-Azul",89,"D",["a9bfb170460cf79d3e46bfd6"],null,null],["a71fc239f6741b2541","Objetivas","Enem",2022,null,1,"C1-Azul",50,"E",[],null,null],["72aa1e93ab84fcddf7","Objetivas","Enem",2022,null,1,"C1-Azul",57,"A",[],null,null],["2134ab778c0bf5f141","Objetivas","Enem",2022,null,1,"C1-Azul",60,"B",[],null,null],["b11e89494646d4dcfc","Objetivas","Enem",2022,null,1,"C1-Azul",63,"B",[],null,null],["d5f89d6248579027ee","Objetivas","Enem",2022,null,1,"C1-Azul",66,"C",[],null,null],["acbb7774ceff979ccb","Objetivas","Enem",2022,null,1,"C1-Azul",69,"A",[],null,null],["db8e2218faf439a6e9","Objetivas","Enem",2022,null,1,"C1-Azul",76,"D",[],null,null],["d0e9c711cfb2b71b01","Objetivas","Enem",2022,null,1,"C1-Azul",83,"B",[],null,null],["6564e940d3f4e98d41","Objetivas","Enem",2022,null,1,"C1-Azul",88,"E",[],null,null],["607549983cb1bc27fa","Objetivas","Enem",2022,null,1,"C1-Azul",89,"C",[],null,null],["c4d1adb97b16791a26","Objetivas","Enem",2022,null,1,"C1-Azul",68,"D",["51a61668b905f80341a69166"],null,null],["1803431ec5c9da4794","Objetivas","Enem",2022,null,1,"C1-Azul",70,"A",["2d142356074e19d6ca62f7c3"],null,null],["8c1cef5c8a6289f979","Objetivas","Enem",2022,null,1,"C1-Azul",78,"E",["48c582d6354a94085c01264f"],null,null],["89016cd61f32900aa1","Objetivas","Unicamp",2025,1,1,"QZ",61,"D",[],null,null],["13709cf7fa890b0569","Objetivas","Unicamp",2025,1,1,"QZ",8,"D",["e4c85b85e4109fafbaf7c369"],null,null],["0e99ad1577fdc4f830","Objetivas","Unicamp",2025,1,1,"QZ",10,"A",["df70df462dc91fcee819184d","4e654c151018c1e8aee51231"],null,null],["b61ef5cb760b30a910","Objetivas","Unicamp",2025,1,1,"QZ",66,"A",["22dd05cbe7e22e5c37827092"],null,null],["d304df3ce0274312ba","Objetivas","Unicamp",2025,1,1,"QZ",69,"A",["b96e5a7b4544f60cb84ea8a4"],null,null],["04b7117c67e1d1cf67","Apoio de estudo","Unicamp",2025,1,1,"QZ",72,null,["4f3a4bd2d3aa4a32fcbbc907"],null,null],["d1b670ba41e7bf3d01","Discursivas","Unicamp",2022,2,2,"CET",15,null,[],null,"texto"],["83fe573cfe6d786a31","Discursivas","Unicamp",2022,2,2,"CET",11,null,["757c4cd09770577908cfb11b","7248284afdfe451440b0d159"],null,"texto_com_figura"],["00952966cb1ff2975f","Discursivas","Unicamp",2022,2,2,"CET",13,null,["a21f188809a3e6595322988f"],null,"texto_com_figura"],["b38f577f60d479fb8c","Discursivas","Unicamp",2022,2,2,"CET",14,null,["c5da08db35bfaae9b136e02e"],null,"texto_com_figura"],["6a9d2821c8ee6685ef","Discursivas","Unicamp",2022,2,2,"CET",16,null,["110ede1a71fd39173f099393","8242464449e364d67d1fa3f2"],null,"texto_com_figura"]]){
  const f={tipo,prova,ano,dia,caderno,q:numero,origem:'Prova',...(fase?{fase}:{})};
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
 for(const [numero,id] of [[5,'ed28d041e33f2d5fd9'],[18,'8df3842e9c5bc3ecfc']]){
  const {total,questao:q}=await get({tipo:'Discursivas',prova:'Unicamp',ano:2025,fase:2,dia:2,caderno:'CET',q:numero,origem:'Prova'});
  assert.equal(total,1);assert.equal(q.meta.id,id);assert.ok(q.texto&&q.figuras[0].inteira&&q.partes.every(p=>p.texto&&p.temResolucao));assert.equal(q.temResolucao,false);
 }
 assert.equal(imgs.size,18);
});
