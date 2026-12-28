import test from 'node:test';
import assert from 'node:assert/strict';
import {once} from 'node:events';
import {criarWeb} from '../servidor/web.mjs';
test('Unicamp e Enem: nova leva com Questões, imagens, resolução e discursivas sem nota',async t=>{
 const server=await criarWeb();t.after(()=>server.close());server.listen(0,'127.0.0.1');await once(server,'listening');
 const base='http://127.0.0.1:'+server.address().port+'/v1/questoes';
 const get=async(p)=>{const r=await fetch(base+'?'+new URLSearchParams(p));assert.equal(r.status,200);return await r.json();};
 const imgs=new Set();
 for(const [id,tipo,prova,ano,fase,dia,caderno,numero,letra,figs,raster,formato] of [["b8780d3737f2fa5af8","Objetivas","Enem",2021,null,1,"C1-Azul",59,"B",[],null,null],["477f8e28b99e31a1c0","Objetivas","Enem",2021,null,1,"C1-Azul",75,"E",[],null,null],["3be87bb8f6ba643137","Objetivas","Enem",2021,null,1,"C1-Azul",84,"B",[],null,null],["4a440c74a73eea9c57","Objetivas","Enem",2021,null,1,"C1-Azul",85,"A",[],null,null],["0526a9c519b2fb5ebf","Objetivas","Enem",2020,null,1,"C1-Azul",60,"E",[],null,null],["3bac4a85a5c59ddbff","Objetivas","Enem",2020,null,1,"C1-Azul",70,"E",[],null,null],["e686c68f87418caffa","Objetivas","Enem",2020,null,1,"C1-Azul",80,"C",[],null,null],["a7052b18b824c33c18","Objetivas","Enem",2020,null,1,"C1-Azul",89,"D",[],null,null],["06446277c4656c042b","Objetivas","Enem",2020,null,1,"C1-Azul",90,"D",[],null,null],["a4a9109ffc2485a4a4","Objetivas","Unicamp",2024,1,1,"QY",56,"B",[],null,null],["e1047ae7aa8c342ee1","Objetivas","Unicamp",2024,1,1,"QY",64,"C",[],null,null],["51619ced7e38c01c03","Objetivas","Unicamp",2024,1,1,"QY",54,"C",[],null,null],["6acfeb1670b4809eeb","Objetivas","Unicamp",2024,1,1,"QY",59,"C",[],null,null],["946b86b409db3a781d","Objetivas","Unicamp",2024,1,1,"QY",55,"D",[],null,null],["94708879ee6960b3bf","Objetivas","Unicamp",2024,1,1,"QY",61,"B",[],null,null],["ef663207cbfb28603e","Objetivas","Unicamp",2024,1,1,"QY",62,"B",[],null,null],["a7745ecdcd71f6a67e","Objetivas","Unicamp",2024,1,1,"QY",58,"C",[],null,null],["9b795aab7796e1ce39","Objetivas","Unicamp",2024,1,1,"QY",60,"B",[],null,null],["00983f6c39993dd8d5","Discursivas","Unicamp",2026,2,2,"CET",10,null,["3c9d984552ae0e3dcd8362db"],null,"texto_com_figura"],["65ac84f39da074d2e9","Discursivas","Unicamp",2026,2,2,"CET",11,null,["225eb9b3a85f9ef66afa095a"],null,"texto_com_figura"],["a0b48b3e56d9db14bf","Discursivas","Unicamp",2026,2,2,"CET",13,null,["f88431f1724a44b9e5a4eee9"],null,"texto_com_figura"],["a3c56621e35d28b535","Discursivas","Unicamp",2026,2,2,"CBS",3,null,[],null,"texto"],["24dc26161efc391689","Discursivas","Unicamp",2026,2,2,"CET",7,null,[],null,"texto"]]){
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
 for(const [numero,id,model] of [[56, "a4a9109ffc2485a4a4", "c85f2720e78420f478"], [64, "e1047ae7aa8c342ee1", "b65cf3a6843cca7782"], [54, "51619ced7e38c01c03", "61ab37a8f6663d6dac"], [59, "6acfeb1670b4809eeb", "1ffdc009b2067ec887"], [55, "946b86b409db3a781d", "e416beee94ce5779aa"], [61, "94708879ee6960b3bf", "65a2c5bc9a51fd7b7c"], [62, "ef663207cbfb28603e", "ef122d5ab33aedc456"], [58, "a7745ecdcd71f6a67e", "74410c0ed55083ba3f"], [60, "9b795aab7796e1ce39", "7169e8632ea9b77f4b"]]){
  const f={tipo:'Objetivas',prova:'Unicamp',ano:2024,fase:1,caderno:'QY',q:numero};
  const a=await get({...f,origem:'Prova'}),b=await get({...f,origem:'Modelo autoral'});
  assert.equal(a.total,1);assert.equal(a.questao.meta.id,id);assert.equal(b.total,1);assert.equal(b.questao.meta.id,model);
  assert.notEqual(a.questao.meta.id,b.questao.meta.id);assert.ok(a.questao.texto&&b.questao.texto);
 }
 assert.equal(imgs.size,3);
});
