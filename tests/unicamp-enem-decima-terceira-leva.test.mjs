import test from 'node:test';
import assert from 'node:assert/strict';
import {once} from 'node:events';
import {criarWeb} from '../servidor/web.mjs';
test('Unicamp e Enem: nova leva com Questões, imagens, resolução e discursivas sem nota',async t=>{
 const server=await criarWeb();t.after(()=>server.close());server.listen(0,'127.0.0.1');await once(server,'listening');
 const base='http://127.0.0.1:'+server.address().port+'/v1/questoes';
 const get=async(p)=>{const r=await fetch(base+'?'+new URLSearchParams(p));assert.equal(r.status,200);return await r.json();};
 const imgs=new Set();
 for(const [id,tipo,prova,ano,fase,dia,caderno,numero,letra,figs,raster,formato,idioma] of [["490ba264b66b27bd34","Apoio de estudo","Unicamp",2020,1,1,"QX",53,null,[],null,null,null],["6e68b4e5dab055f556","Objetivas","Unicamp",2020,1,1,"QX",55,"B",[],null,null,null],["e4cf2878e248450763","Objetivas","Unicamp",2020,1,1,"QX",56,"D",[],null,null,null],["1c00c7e9f354db6186","Objetivas","Unicamp",2020,1,1,"QX",46,"B",["2b2678f3d12db253ddf3f6ab"],null,null,null],["a220986e8c06e04f41","Objetivas","Unicamp",2020,1,1,"QX",47,"D",["49d416f6e7b896c18f869dee"],null,null,null],["d96726498e412066c6","Objetivas","Unicamp",2020,1,1,"QX",48,"C",["f09108b3c5e21fd515125529"],null,null,null],["7351612b8ba0725ee4","Objetivas","Unicamp",2020,1,1,"QX",51,"C",["d3834ba51b2f5c90b23b5cac","8856b44666115da3d23077e3","138bcee4df4c381808875a7d","6e1ac8a44c6f4c1b15a89940"],null,null,null],["e066eb6d1fe4e4eec4","Objetivas","Unicamp",2020,1,1,"QX",54,"A",["20ad800be0794db2b989133f"],null,null,null],["d0a5dfa28f681b02ab","Objetivas","Enem",2022,null,1,"C1-Azul",14,"D",[],null,null,null],["baa1425868666c6c26","Objetivas","Enem",2022,null,1,"C1-Azul",21,"B",[],null,null,null],["a9eb37bf6678f0a89a","Objetivas","Enem",2022,null,1,"C1-Azul",23,"E",[],null,null,null],["d0ed792466a8280448","Objetivas","Enem",2022,null,1,"C1-Azul",32,"A",[],null,null,null],["20e9068a0cfd68c186","Objetivas","Enem",2022,null,1,"C1-Azul",33,"A",[],null,null,null],["f901988dd6e502b9d3","Objetivas","Enem",2022,null,1,"C1-Azul",34,"D",[],null,null,null],["cc50b27717981ac3ee","Objetivas","Enem",2022,null,1,"C1-Azul",37,"A",[],null,null,null],["fc55bed88725d7afbd","Objetivas","Enem",2022,null,1,"C1-Azul",40,"D",[],null,null,null],["8e50acc0a3cf508cd8","Objetivas","Enem",2022,null,1,"C1-Azul",42,"D",[],null,null,null],["8d366bf15132f6652a","Objetivas","Enem",2022,null,1,"C1-Azul",45,"E",[],null,null,null],["013b485743e27beec6","Objetivas","Enem",2022,null,1,"C1-Azul",6,"E",[],null,null,null],["801dd5f84843d9cbee","Objetivas","Enem",2022,null,1,"C1-Azul",3,"C",[],null,null,"Espanhol"],["7d8e625b5e9fbd77d2","Objetivas","Enem",2022,null,1,"C1-Azul",27,"B",["332a93747dd6419a6ec39cd1"],null,null,null],["19a9a6a6b4ef203153","Objetivas","Enem",2022,null,1,"C1-Azul",44,"C",["742e8766ce0b6075204de52e"],null,null,null],["cba351f951f79489b3","Objetivas","Enem",2022,null,1,"C1-Azul",9,"A",["4391bd54ddfa7d5c1e740b8b"],null,null,null],["f2e5fb2c50a7fa30f0","Objetivas","Unicamp",2020,1,1,"QX",49,"B",[],null,null,null],["86160969080019f126","Discursivas","Unicamp",2023,2,2,"CBS",11,null,[],null,"texto",null],["9adab2bcbd5a8dc457","Discursivas","Unicamp",2023,2,2,"CBS",9,null,["26066b24e5ef97aee0fad883"],null,"texto_com_figura",null]]){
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
 for(const [id,model] of [["f2e5fb2c50a7fa30f0", "fb954b35dc4173225e"]]){
  const f={tipo:'Objetivas',prova:'Unicamp',ano:2020,fase:1,caderno:'QX',q:49};
  const a=await get({...f,origem:'Prova'}),b=await get({...f,origem:'Modelo autoral'});
  assert.equal(a.total,1);assert.equal(b.total,1);assert.equal(a.questao.meta.id,id);assert.equal(b.questao.meta.id,model);assert.notEqual(id,model);
 }
 assert.equal(imgs.size,12);
});
