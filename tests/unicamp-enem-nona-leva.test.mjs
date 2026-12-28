import test from 'node:test';
import assert from 'node:assert/strict';
import {once} from 'node:events';
import {criarWeb} from '../servidor/web.mjs';
test('Unicamp e Enem: nova leva com Questões, imagens, resolução e discursivas sem nota',async t=>{
 const server=await criarWeb();t.after(()=>server.close());server.listen(0,'127.0.0.1');await once(server,'listening');
 const base='http://127.0.0.1:'+server.address().port+'/v1/questoes';
 const get=async(p)=>{const r=await fetch(base+'?'+new URLSearchParams(p));assert.equal(r.status,200);return await r.json();};
 const imgs=new Set();
 for(const [id,tipo,prova,ano,fase,dia,caderno,numero,letra,figs,raster,formato] of [["d0d8b755b4d8a8f4f7","Objetivas","Unicamp",2023,1,1,"QZ",18,"A",[],null,null],["5787085625e121918c","Objetivas","Unicamp",2023,1,1,"QZ",37,"C",[],null,null],["be7d2c2e57c4f04b20","Apoio de estudo","Unicamp",2023,1,1,"QZ",38,null,[],null,null],["ddf41f543791abc8b8","Objetivas","Unicamp",2023,1,1,"QZ",39,"A",[],null,null],["84036180c8a00ab029","Objetivas","Unicamp",2023,1,1,"QZ",41,"A",[],null,null],["19e628f841ff79953b","Objetivas","Unicamp",2023,1,1,"QZ",43,"A",[],null,null],["a92ba51235e4a94a78","Objetivas","Unicamp",2023,1,1,"QZ",14,"D",["b069dd8d441c7e401b62bdc7"],null,null],["da6ffb0acf72545785","Objetivas","Unicamp",2023,1,1,"QZ",15,"A",["47c84b4eb693edd8b2e76e66"],null,null],["6b60f02e50b527632d","Objetivas","Unicamp",2023,1,1,"QZ",20,"D",["adfd411c8fc7da8591a77bf6"],null,null],["621796d4d7a9a26685","Objetivas","Unicamp",2023,1,1,"QZ",40,"D",["e62d848b7f06dedf3f165a82"],null,null],["d53414151a1150cb3e","Objetivas","Unicamp",2023,1,1,"QZ",42,"B",["4fb8b54469e9d3493079dbe9"],null,null],["f72a4bb67ecb2577ed","Objetivas","Unicamp",2023,1,1,"QZ",44,"B",["ea186a18d3db5d00e81222d6"],null,null],["fbba7fa20279df1f23","Objetivas","Enem",2024,null,1,"C1-Azul",6,"E",[],null,null],["40cc98b410b9d41994","Objetivas","Enem",2024,null,1,"C1-Azul",7,"C",[],null,null],["5e5c2c6c61e3d69401","Objetivas","Enem",2024,null,1,"C1-Azul",9,"E",[],null,null],["71afffd971b0360896","Objetivas","Enem",2024,null,1,"C1-Azul",10,"C",[],null,null],["597ff9570e883d87aa","Objetivas","Enem",2024,null,1,"C1-Azul",11,"E",[],null,null],["d4f4a30442dbfdea59","Objetivas","Enem",2024,null,1,"C1-Azul",12,"D",[],null,null],["19d928ee5ade1aa2cb","Objetivas","Enem",2024,null,1,"C1-Azul",13,"D",[],null,null],["6eb45b001f7451c56a","Objetivas","Enem",2024,null,1,"C1-Azul",14,"C",[],null,null],["567d4565c432ea7a3b","Objetivas","Enem",2024,null,1,"C1-Azul",15,"B",[],null,null],["46aa1abfeb68ced0ab","Objetivas","Enem",2024,null,1,"C1-Azul",16,"D",[],null,null],["0b7e964f495296e8fe","Objetivas","Enem",2024,null,1,"C1-Azul",17,"E",[],null,null],["39d3b8f7c0743768e6","Objetivas","Enem",2024,null,1,"C1-Azul",18,"D",[],null,null],["cdb6996ac595d951e3","Objetivas","Enem",2024,null,1,"C1-Azul",23,"B",[],null,null],["df2b12ed2803acaa7c","Objetivas","Enem",2024,null,1,"C1-Azul",26,"B",[],null,null],["baa177a2c005a1aa5e","Objetivas","Enem",2024,null,1,"C1-Azul",34,"B",[],null,null],["c179942430bcd8f43b","Objetivas","Enem",2024,null,1,"C1-Azul",44,"E",[],null,null],["87a7160991584d9fdd","Objetivas","Enem",2024,null,1,"C1-Azul",45,"B",[],null,null],["06477afae9dc713c47","Objetivas","Enem",2024,null,1,"C1-Azul",25,"C",["f61599624a7e7fb8b2382330"],"ABCDE",null],["df7f4ad734c849af8d","Objetivas","Enem",2024,null,1,"C1-Azul",33,"D",["87ed9dc21a78bf83aa52f124"],null,null],["5517e64811746c53bf","Objetivas","Enem",2024,null,1,"C1-Azul",36,"D",["ed318710a5995a21683a21c7","6238f75df5ad5bf5956eec11"],null,null],["fa9b6b94dee687a872","Objetivas","Enem",2024,null,1,"C1-Azul",43,"E",["b0446ad399ca5e1490a65ee0"],null,null]]){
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
 assert.equal(imgs.size,11);
});
