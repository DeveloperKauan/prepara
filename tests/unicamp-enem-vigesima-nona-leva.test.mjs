import test from 'node:test';
import assert from 'node:assert/strict';
import {once} from 'node:events';
import {criarWeb} from '../servidor/web.mjs';
test('Unicamp e Enem: nova leva com Questões, imagens, resolução e discursivas sem nota',async t=>{
 const server=await criarWeb();t.after(()=>server.close());server.listen(0,'127.0.0.1');await once(server,'listening');
 const base='http://127.0.0.1:'+server.address().port+'/v1/questoes';
 const get=async(p)=>{const r=await fetch(base+'?'+new URLSearchParams(p));assert.equal(r.status,200);return await r.json();};
 const imgs=new Set();
 for(const [id,tipo,prova,ano,fase,dia,caderno,numero,letra,figs,raster,formato,idioma] of [["fa7c1a8150ccf6ca23","Discursivas","Unicamp",2024,2,2,"CHA",9,null,[],null,"texto",null],["aed35f44390b30ae7c","Discursivas","Unicamp",2024,2,2,"CHA",10,null,[],null,"texto",null],["2211819929657df318","Discursivas","Unicamp",2024,2,2,"CHA",12,null,[],null,"texto",null],["152e4fe5c444d521ec","Discursivas","Unicamp",2024,2,2,"CHA",14,null,[],null,"texto",null],["1b6573b67c8a375c20","Discursivas","Unicamp",2022,2,2,"COMUM",4,null,[],null,"texto",null],["1f06e61d1219728bc4","Discursivas","Unicamp",2024,2,2,"CHA",11,null,["2eb582dc553b7636c5190041"],null,"texto_com_figura",null],["7b26abdbe3710ac714","Discursivas","Unicamp",2024,2,2,"CHA",13,null,["5982c4f7daeb57d72ab38cab"],null,"texto_com_figura",null],["dc512e71360e8a7eda","Discursivas","Unicamp",2022,2,2,"COMUM",3,null,["647ee22458829e04bbf0e11d"],null,"texto_com_figura",null],["9203e6d9c48faee874","Discursivas","Unicamp",2025,2,1,"COMUM",3,null,[],null,"texto",null],["93e24ad5e6b8c71cf7","Discursivas","Unicamp",2025,2,1,"COMUM",6,null,[],null,"texto",null],["8df0bc6edb092715f1","Discursivas","Unicamp",2025,2,1,"COMUM",2,null,["a4e18d063c681be0a8bd3e3f"],null,"texto_com_figura",null],["259e90e9ca98632f75","Discursivas","Unicamp",2025,2,1,"COMUM",5,null,["289ba8133e32571658c6cbb5"],null,"texto_com_figura",null]]){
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
 assert.equal(imgs.size,5);
});
