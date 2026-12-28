import test from 'node:test';
import assert from 'node:assert/strict';
import {once} from 'node:events';
import {criarWeb} from '../servidor/web.mjs';
test('Unicamp e Enem: nova leva com Questões, imagens, resolução e discursivas sem nota',async t=>{
 const server=await criarWeb();t.after(()=>server.close());server.listen(0,'127.0.0.1');await once(server,'listening');
 const base='http://127.0.0.1:'+server.address().port+'/v1/questoes';
 const get=async(p)=>{const r=await fetch(base+'?'+new URLSearchParams(p));assert.equal(r.status,200);return await r.json();};
 const imgs=new Set();
 for(const [id,tipo,prova,ano,fase,dia,caderno,numero,letra,figs,raster,formato] of [["1479ee838efa0e75f0","Objetivas","Unicamp",2027,1,1,"Q/Y",43,"C",[],null,null],["99a5cdbd8dd3c4f9f1","Objetivas","Unicamp",2027,1,1,"Q/Y",11,"C",["cbef61a9b470516aa1e17b4c"],null,null],["3557176d897d9c67f4","Objetivas","Unicamp",2027,1,1,"Q/Y",42,"A",["e5191b6b94c8dbaa73e5c5b8"],null,null],["97d7c16ea4bbf58fcf","Objetivas","Unicamp",2027,1,1,"Q/Y",45,"C",["3fe31a77bb0cd01d55b1dea3"],null,null],["19236cadbf09ec9891","Objetivas","Unicamp",2027,1,1,"Q/Y",46,"B",["3feba5b7ae19488e7d485562"],null,null],["45c5569d8f329b7457","Objetivas","Enem",2024,null,1,"C1-Azul",46,"C",[],null,null],["c89b691b330bb6c4fb","Objetivas","Enem",2024,null,1,"C1-Azul",48,"C",[],null,null],["53d276385c47cc4de7","Objetivas","Enem",2024,null,1,"C1-Azul",49,"E",[],null,null],["10b5ff35b83d9c224d","Objetivas","Enem",2024,null,1,"C1-Azul",54,"D",[],null,null],["b9dee385e5c981738b","Objetivas","Enem",2024,null,1,"C1-Azul",55,"B",[],null,null],["810a0ba3b46f92eb31","Objetivas","Enem",2024,null,1,"C1-Azul",58,"D",[],null,null],["9b17441b270beb3d01","Objetivas","Enem",2024,null,1,"C1-Azul",59,"E",[],null,null],["e4d1c6bea2c8e9963b","Objetivas","Enem",2024,null,1,"C1-Azul",61,"B",[],null,null],["0bf3bff9bd36dd937f","Objetivas","Enem",2024,null,1,"C1-Azul",62,"A",[],null,null],["6c3f1bbdcb1ec12050","Objetivas","Enem",2024,null,1,"C1-Azul",67,"A",[],null,null],["6a17537e523a4a808f","Objetivas","Enem",2024,null,1,"C1-Azul",68,"E",[],null,null],["174a5ac00c022a2432","Objetivas","Enem",2024,null,1,"C1-Azul",75,"A",[],null,null],["9c262e3bbcaef52750","Objetivas","Enem",2024,null,1,"C1-Azul",78,"B",[],null,null],["b23da05c80de92c8f5","Objetivas","Enem",2024,null,1,"C1-Azul",82,"C",[],null,null],["2089c7371f24c72668","Objetivas","Enem",2024,null,1,"C1-Azul",83,"E",[],null,null],["5f61f753d2a85825f7","Objetivas","Enem",2024,null,1,"C1-Azul",87,"A",[],null,null],["825f9a0cb1fdec100a","Objetivas","Enem",2024,null,1,"C1-Azul",88,"C",[],null,null],["e82485d87009791e27","Objetivas","Enem",2024,null,1,"C1-Azul",89,"B",[],null,null],["5d360a22d71607d889","Objetivas","Enem",2024,null,1,"C1-Azul",90,"C",[],null,null],["57e492f6371363401e","Objetivas","Enem",2024,null,1,"C1-Azul",53,"C",["e36019b5c8ed8604ad455963"],null,null],["065ebb7e38596dbdf8","Objetivas","Enem",2024,null,1,"C1-Azul",86,"D",["a77f3ae67461a712a0980b05"],"ABCDE",null],["2f3a5aa776171b1280","Objetivas","Unicamp",2027,1,1,"Q/Y",8,"A",["2b665f0b4b436ae353bf6a8e","4088aed7567ddd3c96affe69","eff339244a052991cf0a002e","fa41fec412468b060586927a","6b8dab809df5d4e93f65c960"],null,null],["dde85cdfcb6d9c3337","Objetivas","Unicamp",2027,1,1,"Q/Y",9,"B",["a94e1101f645ca1c1f867e3d","97755ff49ed12520c7f14602","73fd14f726f0edf0d08d865b","ea4c6dfc9179ad7507ed567c","a8023f46f444791b7093012a"],null,null],["0311ba5c281ff567cc","Discursivas","Unicamp",2024,2,2,"CET",10,null,["bcd907894b2828feb537f7b8","7f643e603392338203a01ba8"],null,"texto_com_figura"],["912cedf39fc8083f22","Discursivas","Unicamp",2024,2,2,"CET",12,null,["a69eb82b177ea3640a591698"],null,"texto_com_figura"],["c38fef58e90ee5e763","Discursivas","Unicamp",2024,2,2,"CET",13,null,["cbdabd6a07c1d9206ae2ac52","27adf6df7c9535868ebb0c0b","643d08d7c52c6547090253bb"],null,"texto_com_figura"],["543ceefa03fe30feb3","Discursivas","Unicamp",2024,2,2,"CET",14,null,["6864bff42b9368cdc83e0979"],null,"texto_com_figura"]]){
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
 assert.equal(imgs.size,23);
});
