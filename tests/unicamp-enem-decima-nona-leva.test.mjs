import test from 'node:test';
import assert from 'node:assert/strict';
import {once} from 'node:events';
import {criarWeb} from '../servidor/web.mjs';
test('Unicamp e Enem: nova leva com Questões, imagens, resolução e discursivas sem nota',async t=>{
 const server=await criarWeb();t.after(()=>server.close());server.listen(0,'127.0.0.1');await once(server,'listening');
 const base='http://127.0.0.1:'+server.address().port+'/v1/questoes';
 const get=async(p)=>{const r=await fetch(base+'?'+new URLSearchParams(p));assert.equal(r.status,200);return await r.json();};
 const imgs=new Set();
 for(const [id,tipo,prova,ano,fase,dia,caderno,numero,letra,figs,raster,formato,idioma] of [["72988504df5db69d2d","Objetivas","Unicamp",2022,1,1,"QX",53,"C",[],null,null,null],["7f0e44254d5cdb0f56","Objetivas","Unicamp",2022,1,1,"QX",55,"C",[],null,null,null],["b96a4c0a3e8528add8","Objetivas","Unicamp",2022,1,1,"QX",56,"B",[],null,null,null],["f0172667113de607fd","Objetivas","Unicamp",2025,1,1,"QZ",40,"B",["cb48a34a75b1de09da45ce6d"],null,null,null],["6ea3b06ed6574239bd","Objetivas","Unicamp",2022,1,1,"QX",49,"D",["ecad0aba3ea673116fd6d109"],null,null,null],["fb702b9721517b3dd3","Objetivas","Unicamp",2019,1,1,"QX",34,"B",[],null,null,null],["06dace90e1151f28f2","Objetivas","Unicamp",2019,1,1,"QX",35,"B",[],null,null,null],["352e2d0d5fe5603fdd","Objetivas","Unicamp",2018,1,1,"QX",70,"D",["3b119492d54df22fa62d66e7"],null,null,null],["ec79c8d305798a4c60","Objetivas","Unicamp",2018,1,1,"QX",74,"C",["3c0ed56cb3c70c26f0356ba0"],null,null,null],["78dd96f3653e7f394f","Objetivas","Unicamp",2018,1,1,"QX",75,"B",["f909b1b33c833682944a303d"],null,null,null],["8d77f70c8c42e527d3","Objetivas","Unicamp",2018,1,1,"QX",76,"C",["3a18705328bec1f98a2dee22"],null,null,null],["9d09eb243a3f11fed4","Objetivas","Unicamp",2018,1,1,"QX",80,"A",["498bf295038ef6e3b7c25d73"],null,null,null],["4f7557bc79a530a649","Objetivas","Unicamp",2019,1,1,"QX",26,"C",["b4eead868336173ddb3a5c6d"],null,null,null],["59019e1c94e452d954","Objetivas","Unicamp",2019,1,1,"QX",28,"C",["f64a212fd775f417ab53502f"],null,null,null],["f9070c2a4aae325e32","Objetivas","Unicamp",2019,1,1,"QX",29,"D",["624ae442e649aeb1c0c29143"],null,null,null],["6817651ebdd9985fae","Objetivas","Unicamp",2019,1,1,"QX",30,"D",["4c096e95c809e909d4f31045"],null,null,null],["db0b8016b25a4fcfbc","Objetivas","Unicamp",2019,1,1,"QX",33,"C",["cf1b1b34884b90c88ff721fb"],null,null,null],["b46b6173e8e807bc14","Objetivas","Unicamp",2019,1,1,"QX",36,"A",["2c709763f147c4aa9ff84fb1"],null,null,null],["21dc98cef403f14024","Objetivas","Unicamp",2024,1,1,"QY",27,"A",[],null,null,null],["7969c99528ef5655d7","Objetivas","Unicamp",2024,1,1,"QY",28,"C",[],null,null,null],["4994fbbde0dd972a32","Objetivas","Unicamp",2024,1,1,"QY",31,"B",[],null,null,null],["d37cfa1a67b3cd6c43","Objetivas","Unicamp",2024,1,1,"QY",1,"B",[],null,null,null],["120f182c0d674a8e50","Objetivas","Unicamp",2024,1,1,"QY",2,"A",[],null,null,null],["8f4b541922fa4abd2b","Objetivas","Unicamp",2024,1,1,"QY",7,"C",[],null,null,null],["1cf8fc36c79c8be559","Objetivas","Unicamp",2024,1,1,"QY",9,"D",[],null,null,null],["e2ff137b2384e25ab2","Objetivas","Unicamp",2024,1,1,"QY",10,"B",[],null,null,null],["166b1fcd9af870c156","Objetivas","Unicamp",2024,1,1,"QY",11,"C",[],null,null,null],["587cfe1858b175abf8","Objetivas","Unicamp",2024,1,1,"QY",12,"C",[],null,null,null],["9ca86bb3f524e2a3be","Objetivas","Unicamp",2022,1,1,"QX",43,"D",[],null,null,null],["e33fd50d6306d80034","Objetivas","Unicamp",2022,1,1,"QX",46,"B",[],null,null,null],["e240d3b293f3f5a4aa","Objetivas","Unicamp",2022,1,1,"QX",48,"C",[],null,null,null],["969ba25cf9a9712efa","Objetivas","Unicamp",2024,1,1,"QY",29,"D",["657f6218185e9a263e1e77d3"],null,null,null],["384abfd6f98dd4a7ef","Objetivas","Unicamp",2024,1,1,"QY",30,"C",["37425cbcfaef0243252cac85"],null,null,null],["af9b634dd82ea51ef5","Objetivas","Unicamp",2024,1,1,"QY",32,"A",["0c0518fbd96431507baa3710"],null,null,null],["b2f6eaad29fc47b823","Objetivas","Unicamp",2024,1,1,"QY",33,"C",["a6b6fc29531303580dc08bfc"],null,null,null],["f598ef6c5783b57ab3","Objetivas","Unicamp",2024,1,1,"QY",3,"C",["b1926e81f868c19f794da74a"],null,null,null],["8a32d71c3461653102","Objetivas","Unicamp",2024,1,1,"QY",4,"A",["9ba7869cf293da5c04ffcd4a","c21c476e7b6763e5842ba1ac"],null,null,null],["2d0e4b67712cf42150","Objetivas","Unicamp",2022,1,1,"QX",41,"B",["feec50b3c5f2c36f31480bbc"],null,null,null],["2548cfda403c323fc0","Objetivas","Unicamp",2022,1,1,"QX",44,"C",["dc9e5580980a1aa40a47b7d6"],null,null,null],["d3c97ca1f4083ff4dd","Objetivas","Unicamp",2022,1,1,"QX",45,"A",["cf7527a83a7be39ffc9a6aef"],null,null,null],["cc92818d9ee19992b5","Objetivas","Unicamp",2022,1,1,"QX",47,"C",["f542afe5bdc16cc53ac5a291"],null,null,null]]){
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
 for(const [numero,id,model] of [[43, "9ca86bb3f524e2a3be", "648f4cd516db3ee806"], [46, "e33fd50d6306d80034", "862fbbc767c447c863"]]){
  const f={tipo:'Objetivas',prova:'Unicamp',ano:2022,fase:1,caderno:'QX',q:numero};
  const a=await get({...f,origem:'Prova'}),b=await get({...f,origem:'Modelo autoral'});
  assert.equal(a.total,1);assert.equal(b.total,1);assert.equal(a.questao.meta.id,id);assert.equal(b.questao.meta.id,model);assert.notEqual(id,model);
 }
 assert.equal(imgs.size,24);
});
