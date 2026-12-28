import test from 'node:test';
import assert from 'node:assert/strict';
import {once} from 'node:events';
import {criarWeb} from '../servidor/web.mjs';

test('Provão Paulista: 32 objetivas e dois apoios de Linguagens e STEM',async t=>{
 const s=await criarWeb(); t.after(()=>s.close());s.listen(0,'127.0.0.1');await once(s,'listening');
 const base='http://127.0.0.1:'+s.address().port+'/v1/questoes', imagens=new Set();
 for(const [ano,grupo,dia,numero,id,tipo,idioma,letra,figs,opcao,integral] of [[2024,"Série 1; aplicação extra",1,22,"9b12ce6d5f3d055903","Objetivas","Inglês","A",[],[],null],[2024,"Série 2; aplicação extra",1,4,"b888913238f0e8f526","Objetivas",null,"E",[],[],null],[2025,"Série 2; aplicação extra",1,16,"605afe9e9719cb3232","Objetivas",null,"D",[],[],null],[2025,"Série 3; aplicação extra",1,9,"57f01d91e2c7937d3a","Objetivas",null,"B",[],[],null],[2025,"Série 3; aplicação extra",1,10,"bd9c47f1320e0c454a","Objetivas",null,"D",[],[],null],[2025,"Série 3; aplicação extra",1,11,"26a52c4bae3847eee4","Objetivas",null,"E",[],[],null],[2024,"Série 1; aplicação principal",1,1,"555780307c9bd5a6e3","Objetivas",null,"B",["b2828166be46a40c6a563fa4"],[null],null],[2024,"Série 1; aplicação principal",1,19,"d5cef43ae9876a3ae7","Objetivas","Inglês","A",["511fe1911daae10f30dc3581","55a7f50bed5364554a283f4a"],[null,null],null],[2024,"Série 1; aplicação principal",1,21,"e1a5284925ea91a040","Objetivas","Inglês","D",["b278b03a4867c5bb9c3ba222"],[null],null],[2025,"Série 2; aplicação principal",1,1,"f5435ff615740de2f2","Objetivas",null,"C",["b6963aa6c61f97939d93fa09"],[null],null],[2025,"Série 2; aplicação principal",1,2,"ec7cad80649395c6d3","Objetivas",null,"E",["b6963aa6c61f97939d93fa09"],[null],null],[2025,"Série 3; aplicação principal",1,12,"dec7b95a0312c809b0","Objetivas",null,"C",["eed04b26f123e22f6d36885f","fc8e08d498ac13db11c7832f"],[null,null],null],[2025,"Série 3; aplicação principal",1,22,"ec6b56409c28491d5e","Objetivas","Inglês","A",["5aac2f7d75dcfe79d40134ac"],[null],null],[2025,"Série 3; aplicação principal",1,23,"eb0781678f450822a8","Objetivas","Inglês","C",["16a728e97983607e3a7bd296"],[null],null],[2025,"Série 3; aplicação principal",1,24,"30157306056874f710","Objetivas","Inglês","B",["0f92067edbcbaabf296617e2"],[null],null],[2023,"Série 3; aplicação reaplicacao",1,27,"8fa8ee90603725787a","Apoio de estudo",null,null,[],[],null],[2023,"Série 3; aplicação reaplicacao",1,28,"7b602b06f6342b1106","Objetivas",null,"E",[],[],null],[2023,"Série 3; aplicação reaplicacao",1,31,"ae1ffcc860bcbcf5b9","Objetivas",null,"C",[],[],null],[2023,"Série 3; aplicação reaplicacao",1,44,"0d95ed392d8244cc20","Objetivas",null,"C",[],[],null],[2023,"Série 2; aplicação principal",1,34,"337c72c923feadad02","Objetivas",null,"E",[],[],null],[2023,"Série 2; aplicação principal",1,41,"2267fa861f2a021a16","Objetivas",null,"C",[],[],null],[2023,"Série 2; aplicação reaplicacao",1,26,"4bda0ac2447d8d4b72","Objetivas",null,"A",[],[],null],[2023,"Série 2; aplicação reaplicacao",1,31,"86ecdc192d0838c025","Objetivas",null,"C",[],[],null],[2023,"Série 2; aplicação reaplicacao",1,42,"f204c3a3789ca40cfb","Objetivas",null,"B",[],[],null],[2023,"Série 2; aplicação reaplicacao",1,45,"038a6a1d46cb935d83","Objetivas",null,"D",[],[],null],[2023,"Série 2; aplicação reaplicacao",1,46,"088d7480a6cde88e1c","Objetivas",null,"A",[],[],null],[2023,"Série 3; aplicação reaplicacao",1,41,"650f610b8de020e867","Objetivas",null,"E",["e39aa7924f4fc5439d0f36dc"],[null],null],[2023,"Série 3; aplicação reaplicacao",1,46,"c2b46877647a5baec1","Objetivas",null,"C",["7d9825c12452a5bfc1d54206"],[null],null],[2023,"Série 2; aplicação principal",1,25,"e29e98ac70b9ec0c9e","Objetivas",null,"E",["672a42c6f5581e921d97254f"],[null],null],[2023,"Série 2; aplicação principal",1,35,"3525d2f9c044b10f20","Objetivas",null,"C",["aebf6d780727ea01dcc77f77"],[null],null],[2023,"Série 2; aplicação principal",1,43,"d194ae9f322b3f6659","Objetivas",null,"E",["14b59a2bb9dd2fc19dd9e0f2","018ae47cd7ed405ff90f49a9","8e24d0cedb12733b960d1fe0","4bdfcdbacc44d1079f0bd870","04dff9dce036abd949359b23","03d63d5e047f9c1cc7ea0458"],[null,"A","B","C","D","E"],null],[2023,"Série 2; aplicação principal",1,48,"5ee74143d3e329eb31","Apoio de estudo",null,null,["58ea22785aff39299f0efa0a"],[null],null],[2023,"Série 2; aplicação reaplicacao",1,44,"f089b6f86a50e81b11","Objetivas",null,"E",["a5b24b1a9c828a7909283e3d"],[null],"ABCDE"],[2023,"Série 2; aplicação reaplicacao",1,47,"0fb08b753e092e001c","Objetivas",null,"B",["dac1cdbf13f056bc91247cfd"],[null],"ABCDE"]]){
  const filtro={prova:'Provão Paulista',ano:String(ano),dia:String(dia),grupo,caderno:'V1',q:String(numero),origem:'Prova',tipo,...(idioma?{idioma}:{})};
  const r=await fetch(base+'?'+new URLSearchParams(filtro));assert.equal(r.status,200);const {total,questao:q}=await r.json();
  assert.equal(total,1);assert.equal(q.meta.id,id);assert.equal(q.meta.tipo,tipo);assert.equal(q.meta.condicao,undefined);
  assert.equal(q.meta.idioma??null,idioma);
  assert.ok(q.meta.materia&&q.meta.tema&&q.meta.fonte&&q.texto&&q.inicio&&q.dica1&&q.dica2&&q.temResolucao);
  if(integral){assert.equal(q.opcoes,undefined);assert.equal(q.opcoesNaImagem,'ABCDE');assert.ok(q.figuras[0].inteira);assert.match(q.texto,/A\)[\s\S]+E\)/);}
  else{assert.equal(q.opcoes.length,5);assert.ok(q.opcoes.every(x=>x.trim()));}
  assert.doesNotMatch(JSON.stringify(q),/"(resolucao|alternativa|explicacao|validade)":/);
  assert.deepEqual((q.figuras||[]).map(f=>f.id),figs);assert.deepEqual((q.figuras||[]).map(f=>f.opcao??null),opcao);
  for(const f of q.figuras||[]){
   assert.ok(f.alt);if(!integral)assert.ok(!f.inteira);
   const img=await fetch(base+'/imagem/'+f.id);assert.equal(img.status,200);assert.equal(img.headers.get('content-type'),'image/webp');
   assert.equal(Buffer.from(await img.arrayBuffer()).toString('ascii',8,12),'WEBP');imagens.add(f.id);
  }
  if(id==='d194ae9f322b3f6659')assert.deepEqual(q.figuras.slice(1).map(f=>f.opcao),['A','B','C','D','E']);
  if(id==='dec7b95a0312c809b0')assert.ok(q.figuras.length===2&&q.figuras.every(f=>f.antes));
  const resp=await (await fetch(base+'/'+id+'/resolucao')).json();assert.ok(resp.explicacao&&resp.erro);
  if(tipo==='Objetivas'){assert.equal(resp.alternativa,letra);assert.equal(resp.validade,'DEFINITIVIDADE_NAO_CONFIRMADA');}
  else{assert.ok(['8fa8ee90603725787a','5ee74143d3e329eb31'].includes(id));assert.equal(resp.alternativa,undefined);assert.equal(resp.validade,undefined);}
  for(const antiga of ['Objetivas','Apoio de estudo','Catálogo','Outros enunciados'].filter(x=>x!==tipo)){
   const d=await(await fetch(base+'?'+new URLSearchParams({...filtro,tipo:antiga,origem:''}))).json();assert.equal(d.total,0);
  }
 }
 assert.equal(imagens.size,23);
});
