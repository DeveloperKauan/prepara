import test from 'node:test';
import assert from 'node:assert/strict';
import {once} from 'node:events';
import {criarWeb} from '../servidor/web.mjs';

test('Fuvest: 45 objetivas e 1 apoio, mantendo identidade e figuras',async t=>{
  const s=await criarWeb();
  t.after(()=>s.close());
  s.listen(0,'127.0.0.1');
  await once(s,'listening');
  const base='http://127.0.0.1:'+s.address().port+'/v1/questoes';
  const registros=[[2022,"V",24,"6e9c73aa887b1fcc2c","Objetivas","A",[],[]],[2022,"V",48,"caf700de8839710142","Objetivas","C",[],[]],[2022,"V",67,"b3c5cc6ed81671e928","Apoio de estudo",null,[],[]],[2022,"V",74,"81c032f216ac490491","Objetivas","C",[],[]],[2025,"V1",21,"da3b7e64381b503124","Objetivas","B",[],[]],[2025,"V1",31,"0b1544e89aeff94bdc","Objetivas","B",[],[]],[2025,"V1",46,"913805561fbbdbca5f","Objetivas","D",[],[]],[2025,"V1",55,"8f9ba2042ed8aa4247","Objetivas","C",[],[]],[2025,"V1",56,"d0ac96a01d5400066c","Objetivas","E",[],[]],[2025,"V1",58,"db6f21524076a4e62c","Objetivas","A",[],[]],[2022,"V",6,"f1664573c874e31d80","Objetivas","A",["140e55c34104eddb884bcdea"],[null]],[2022,"V",11,"54d21e3013e2036d37","Objetivas","A",["8982c6c907405fd62af3d9f7"],[null]],[2022,"V",66,"de78032549dcddf590","Objetivas","D",["6ac7495a16eef90a1e3580d3"],[null]],[2025,"V1",18,"00d7a183ae6cfd4104","Objetivas","E",["1c006c27c2ef10c6d4f3d890"],[null]],[2025,"V1",19,"f50660577863137ffa","Objetivas","B",["0f5208c4109692081475afa4"],[null]],[2025,"V1",30,"0317d1194e8f910470","Objetivas","B",["a9bbce8e62eb69374a9d313d"],[null]],[2025,"V1",47,"65ef1270bcbbb3640f","Objetivas","C",["794e38fb113ddcb8d5d770eb"],[null]],[2025,"V1",57,"b3dc48a0788d5abad0","Objetivas","A",["f601a31e902adcc895336019"],[null]],[2025,"V1",60,"4333b23a346945ef88","Objetivas","D",["40230e22cecd539e894697d9"],[null]],[2025,"V1",67,"804b11e5a238bb178a","Objetivas","A",["d1654ab06e407e229cfbd242"],[null]],[2025,"V1",79,"0337739c1af1d503a2","Objetivas","D",["50e67e7f4d47b7ce795ccb2e"],[null]],[2025,"V1",8,"f9db78f65fec7c0bc3","Objetivas","E",[],[]],[2025,"V1",12,"f959f44dae6854c3fe","Objetivas","D",[],[]],[2025,"V1",82,"e51904f54bd0899c80","Objetivas","D",[],[]],[2022,"V",31,"e954dcdbd504f6ad8a","Objetivas","A",["2103c6bdb2118065a18a8e25","6288953c80c37aaf5434e8c6","cef3634742c9d213ad468b62","6c3b6105d101601163b2d234","bb8a9e5c37279d6da87b1c7f","8722a5b2ddb6951644042247"],[null,"A","B","C","D","E"]],[2022,"V",33,"92b32a8ba66dd4be81","Objetivas","C",["b8e5b768479c317e4f33d946","721e53dc3fb7612ff055477a","386cf56c94c84c5d87449d25","68c023ea71e9cb31ea1b9584","66fba50a0da25412a460afca","e435e687b9b4a3448f8fb438"],[null,"A","B","C","D","E"]],[2022,"V",61,"004963b06ccda02289","Objetivas","B",["4dcc08f51f63c7f2ed8afaad","72a0769f91d38e3ca0197b24","831d979c0ffae0dd3a655545","45b63e5fe5ce36fa84b18414","948444d460cd2d0aa2fd98af","48cc2e45b331d18d10efc756"],[null,"A","B","C","D","E"]],[2022,"V",69,"c9754c252d06d6f5c9","Objetivas","B",["dbe24ea5ca770a5eddba88d7","d0c94f089abbd694aff7cdbf","ffeaad43f106926caa0b3b3a","27fb73a72f90193ef0e4c26c","b3de9cc5c1434d51e0160559","c0c0db631507330e485daa59"],[null,"A","B","C","D","E"]],[2022,"V",73,"eceef668fadbe520e9","Objetivas","A",["75b536aeaf0f45a2de55d058","d5bbde0c876599655c0bd787","c7588380ee3cb5f8b9736da2","b9dea58cc37df224c7b0df7f","018d0c386050f4807fffabd1","8462c2b515cf00896e01c5f2"],[null,"A","B","C","D","E"]],[2022,"V",76,"a69d6eeb83efb16fc1","Objetivas","E",["99777eec94019bcd2a418f52","a21769f8c1b2ccb054642d88","99872b935875b3182a9430f9","f57e713c6d7fedf2cb1c144d","8d06c40a9a618e4dceae838c","136e8cbee5ffb900cd47efc6"],[null,"A","B","C","D","E"]],[2023,"V",1,"d8514c2eb3bbcfda13","Objetivas","D",["33b383c7d8595b108a9b2c26"],[null]],[2023,"V",7,"edc049c9e74b382356","Objetivas","E",["e8284db5b02dae89fecfec9d"],[null]],[2023,"V",8,"eb048376358ad07ed9","Objetivas","D",["e8284db5b02dae89fecfec9d"],[null]],[2023,"V",18,"583e7ca9060b8f1c3b","Objetivas","A",["00e2cef7296386d53ade7ca3"],[null]],[2023,"V",35,"504cc202b3c8db1b95","Objetivas","A",["3a6ce33b582d8b72f05861de"],[null]],[2023,"V",51,"16c94d9949f0a5f425","Objetivas","E",["cc496f11a5ea589c22a74efd"],[null]],[2023,"V",60,"d3012acebb365867c2","Objetivas","A",["f80a2be230944ca812193a04"],[null]],[2023,"V",75,"3c71887fbd1f896447","Objetivas","B",["24c0058a72e201f47d46ae20"],[null]],[2023,"V",76,"cb8ccddf751780a9e8","Objetivas","A",["484b6120c837aaee70ba8a89"],[null]],[2023,"V",81,"d78f96d8a75c99e78e","Objetivas","A",["c1da3a3922739f66e6a012f8"],[null]],[2023,"V",82,"58c0d22fbb490db2a1","Objetivas","B",["8121fb5c7b155120edcf5def","48b2c7db5bd0d1f094070c8e","a7ef48767aa423f0d533fc3b","8fb23eb91470d875e647f882","ee9799583137357a8cf0e6e2","69ff053318a947468e1b4637"],[null,"A","B","C","D","E"]],[2025,"V1",2,"efc608774ea46f214a","Objetivas","B",["59beaee090e4b6c3d5861241"],[null]],[2025,"V1",3,"185f8069a2d7a995a5","Objetivas","B",["4960b4a4f6c2c38fd0d62f4e"],[null]],[2025,"V1",5,"5c0ba33f4c70e43600","Objetivas","A",["1807171b7d717a8254064e85"],[null]],[2025,"V1",7,"9c0142367396336faa","Objetivas","C",["42deb853db1f8bb2bc7175ed"],[null]],[2025,"V1",39,"e47c674fff4379cc62","Objetivas","D",["dfc6a149b6a688ae0b4416f8"],[null]]];
  for(const [ano,caderno,numero,id,tipo,letra,imagens,opcao] of registros){
    const filtro={prova:'Fuvest',ano:String(ano),caderno,fase:'1',q:String(numero),origem:'Prova',tipo};
    const r=await fetch(base+'?'+new URLSearchParams(filtro));
    assert.equal(r.status,200);
    const {total,questao:q}=await r.json();
    assert.equal(total,1);
    assert.equal(q.meta.id,id);
    assert.equal(q.meta.tipo,tipo);
    assert.equal(q.meta.origem,'Prova');
    assert.ok(q.meta.materia&&q.meta.tema&&q.meta.fonte);
    assert.equal(q.meta.condicao,undefined);
    assert.ok(q.texto&&q.inicio&&q.dica1&&q.dica2&&q.temResolucao);
    assert.equal(q.opcoes.length,5);
    assert.ok(q.opcoes.every(x=>x.trim()));
    assert.doesNotMatch(JSON.stringify(q),/"(resolucao|alternativa|explicacao|validade)":/);
    assert.deepEqual((q.figuras||[]).map(i=>i.id),imagens);
    assert.deepEqual((q.figuras||[]).map(i=>i.opcao??null),opcao);
    for(const figura of q.figuras||[]){
      assert.ok(figura.alt);
      const img=await fetch(base+'/imagem/'+figura.id);
      assert.equal(img.status,200);
      assert.equal(img.headers.get('content-type'),'image/webp');
      assert.equal(Buffer.from(await img.arrayBuffer()).toString('ascii',8,12),'WEBP');
    }
    const sol=await fetch(base+'/'+id+'/resolucao');
    assert.equal(sol.status,200);
    const resp=await sol.json();
    assert.ok(resp.explicacao&&resp.erro);
    if(tipo==='Objetivas'){
      assert.equal(resp.alternativa,letra);
      assert.equal(resp.validade,'DEFINITIVIDADE_NAO_CONFIRMADA');
    }else{
      assert.equal(ano,2022);assert.equal(numero,67);
      assert.equal(resp.alternativa,undefined);
      assert.match(resp.explicacao,/ressalva|imprecis/i);
    }
    for(const antiga of ['Objetivas','Apoio de estudo','Catálogo','Outros enunciados'].filter(x=>x!==tipo)){
      const r=await fetch(base+'?'+new URLSearchParams({...filtro,tipo:antiga}));
      assert.equal((await r.json()).total,0);
    }
  }
});
