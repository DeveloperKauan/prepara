import test from 'node:test';
import assert from 'node:assert/strict';
import {once} from 'node:events';
import {criarWeb} from '../servidor/web.mjs';
test('Unicamp e Enem: nova leva com Questões, imagens, resolução e discursivas sem nota',async t=>{
 const server=await criarWeb();t.after(()=>server.close());server.listen(0,'127.0.0.1');await once(server,'listening');
 const base='http://127.0.0.1:'+server.address().port+'/v1/questoes';
 const get=async(p)=>{const r=await fetch(base+'?'+new URLSearchParams(p));assert.equal(r.status,200);return await r.json();};
 const imgs=new Set();
 for(const [id,tipo,prova,ano,fase,dia,caderno,numero,letra,figs,raster,formato] of [["a78f2c9d56acfe5e68","Objetivas","Enem",2025,null,1,"C1-Azul",19,"E",[],null,null],["a87fd9f917f76a2ca9","Objetivas","Enem",2025,null,1,"C1-Azul",35,"E",[],null,null],["ea1a0b60af69ed175a","Objetivas","Enem",2025,null,1,"C1-Azul",36,"D",[],null,null],["540c2e9d2f4930e4d7","Objetivas","Enem",2025,null,1,"C1-Azul",39,"C",[],null,null],["e7950b6808d1b9424d","Objetivas","Enem",2025,null,1,"C1-Azul",43,"D",[],null,null],["e75556eef6ffe0de7e","Objetivas","Enem",2025,null,1,"C1-Azul",24,"B",["5aa0feb3c520cd000600441b"],"ABCDE",null],["96ed9bc0a2a81a01bf","Objetivas","Enem",2025,null,1,"C1-Azul",31,"D",["b1e399530f70557be7568c6b"],null,null],["c297dfd88a2001be7d","Objetivas","Enem",2025,null,1,"C1-Azul",33,"B",["874b0fe64999776c4a9883e6"],null,null],["13f5645e4e8984da5f","Objetivas","Enem",2024,null,1,"C1-Azul",8,"B",[],null,null],["9c2fd7e5dc3080d66e","Objetivas","Enem",2024,null,1,"C1-Azul",19,"D",[],null,null],["98ca4cd48bf3e2ed7d","Objetivas","Enem",2024,null,1,"C1-Azul",24,"D",[],null,null],["8b35f9d2aa904d6337","Objetivas","Enem",2024,null,1,"C1-Azul",27,"C",[],null,null],["cff38a75b6dd867ca4","Objetivas","Enem",2024,null,1,"C1-Azul",29,"A",[],null,null],["a2722ecd8c4d3e9667","Objetivas","Enem",2024,null,1,"C1-Azul",31,"B",[],null,null],["cc335e32d305a1542f","Objetivas","Enem",2024,null,1,"C1-Azul",32,"B",[],null,null],["5ed6c08b51a07f7b0e","Objetivas","Enem",2024,null,1,"C1-Azul",35,"D",[],null,null],["101819fffd530ee8fe","Objetivas","Enem",2024,null,1,"C1-Azul",38,"B",[],null,null],["f3f4ddd7d60f612a80","Objetivas","Enem",2024,null,1,"C1-Azul",21,"E",["dc6e6b942971d263cbc9c081"],null,null],["3ae60eca5c4eaf3d7e","Objetivas","Unicamp",2021,1,2,"QZ",22,"B",[],null,null],["890a58021256bc094f","Objetivas","Unicamp",2021,1,2,"QZ",24,"D",[],null,null],["4d4a18f5214c1e9c18","Objetivas","Unicamp",2021,1,2,"QZ",27,"B",[],null,null],["7ed4a3c1085ba87bfd","Objetivas","Unicamp",2021,1,2,"QZ",36,"C",[],null,null],["ed9673da8a5ea788cf","Objetivas","Unicamp",2021,1,2,"QZ",53,"B",[],null,null],["7ca36d80e1f7ff093d","Objetivas","Unicamp",2021,1,2,"QZ",21,"C",["f11a5c08108072a7029aeb9d"],null,null],["6f7096402d7c5fef0f","Objetivas","Unicamp",2021,1,2,"QZ",23,"A",["31bb97a652cd911e63abce87"],null,null],["ce47ea45e52f18f1be","Objetivas","Unicamp",2021,1,2,"QZ",25,"B",["34357f65fc1663d79a6e5948"],null,null],["18ffc19a5936d84362","Objetivas","Unicamp",2021,1,2,"QZ",29,"B",["8dde930eafa23a3251608e89"],null,null],["418f3b79f287bdc46b","Objetivas","Unicamp",2021,1,2,"QZ",35,"B",["39823bb39ec42c9e34b3f2f8"],null,null],["4ac6ad0fccd27d67db","Discursivas","Unicamp",2018,2,3,"COMUM",1,null,[],null,"texto"],["4630f0160e3ec26146","Discursivas","Unicamp",2019,2,3,"COMUM",13,null,[],null,"texto"],["2320ff433335f8b638","Discursivas","Unicamp",2018,2,3,"COMUM",2,null,["07a5873e1f558d0613342454","918fd5cefc29d6bc703bff1a","0e488607eddefdeb38761c1a"],null,"texto_com_figura"],["1a84ce7110b8509490","Discursivas","Unicamp",2019,2,3,"COMUM",16,null,["2b8be1286282f6c66c143fb1"],null,"texto_com_figura"]]){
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
 assert.equal(imgs.size,13);
});
